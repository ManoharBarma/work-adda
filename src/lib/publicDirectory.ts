import { prisma } from "@/lib/prisma";
import {
  ALL_SIRCILLA_NAME_EN,
  isAllSircillaLocality,
  sortLocalitiesWithAllSircillaFirst,
} from "@/lib/locality";
import { expandSearchTerms } from "@/lib/searchSynonyms";
import {
  PublicCategorySummary,
  PublicLocalitySummary,
  PublicWorkerItem,
  sortPublicWorkers,
} from "@/lib/workerQueries";

export const PUBLIC_WORKER_SELECT = {
  id: true,
  slug: true,
  fullName: true,
  fullNameTelugu: true,
  phone: true,
  whatsappPhone: true,
  profilePhotoUrl: true,
  bio: true,
  languages: true,
  mobileVerified: true,
  communityVerified: true,
  experienceYears: true,
  profileViews: true,
  callClicks: true,
  whatsappClicks: true,
  localityId: true,
  locality: {
    select: {
      id: true,
      nameEnglish: true,
      nameTelugu: true,
    },
  },
  categories: {
    select: {
      id: true,
      slug: true,
      nameEnglish: true,
      nameTelugu: true,
      icon: true,
    },
  },
  skills: {
    select: {
      skill: {
        select: {
          id: true,
          nameEnglish: true,
          nameTelugu: true,
        },
      },
    },
  },
  workPhotos: {
    select: {
      id: true,
    },
  },
} as const;

export async function getHomeDirectoryData(localityId?: string): Promise<{
  categories: PublicCategorySummary[];
  localities: PublicLocalitySummary[];
  featuredWorkers: PublicWorkerItem[];
  totalApprovedWorkers: number;
}> {
  const localityFilter = localityId
    ? {
        OR: [
          { localityId },
          { locality: { nameEnglish: { equals: ALL_SIRCILLA_NAME_EN, mode: "insensitive" as const } } },
        ],
      }
    : {};

  const [rawCategories, rawLocalities, rawWorkers, totalApprovedWorkers] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: {
            workers: {
              where: {
                status: "APPROVED",
                ...localityFilter,
              },
            },
          },
        },
      },
    }),
    prisma.locality.findMany({
      where: {
        workers: {
          some: { status: "APPROVED" },
        },
      },
      select: {
        id: true,
        nameEnglish: true,
        nameTelugu: true,
      },
      orderBy: { nameEnglish: "asc" },
    }),
    prisma.worker.findMany({
      where: {
        status: "APPROVED",
        ...localityFilter,
      },
      select: PUBLIC_WORKER_SELECT,
      take: 36,
      orderBy: [
        { mobileVerified: "desc" },
        { communityVerified: "desc" },
        { callClicks: "desc" },
        { whatsappClicks: "desc" },
        { profileViews: "desc" },
      ],
    }),
    prisma.worker.count({
      where: {
        status: "APPROVED",
        ...localityFilter,
      },
    }),
  ]);

  const categories: PublicCategorySummary[] = rawCategories.map((c) => ({
    id: c.id,
    slug: c.slug,
    nameEnglish: c.nameEnglish,
    nameTelugu: c.nameTelugu,
    icon: c.icon,
    workerCount: c._count.workers,
  }));

  const localities = sortLocalitiesWithAllSircillaFirst(rawLocalities);
  const featuredWorkers = sortPublicWorkers(
    rawWorkers as unknown as PublicWorkerItem[],
    "recommended",
    localityId
  ).slice(0, 10);

  return {
    categories,
    localities,
    featuredWorkers,
    totalApprovedWorkers,
  };
}

export async function searchApprovedWorkers(
  rawQuery: string,
  localityId?: string
): Promise<PublicWorkerItem[]> {
  const terms = expandSearchTerms(rawQuery);
  if (terms.length === 0 && !localityId) return [];

  const localityFilter = localityId
    ? {
        OR: [
          { localityId },
          { locality: { nameEnglish: { equals: ALL_SIRCILLA_NAME_EN, mode: "insensitive" as const } } },
        ],
      }
    : {};

  const orConditions = terms.flatMap((term) => [
    { fullName: { contains: term, mode: "insensitive" as const } },
    { fullNameTelugu: { contains: term, mode: "insensitive" as const } },
    { bio: { contains: term, mode: "insensitive" as const } },
    { categories: { some: { nameEnglish: { contains: term, mode: "insensitive" as const } } } },
    { categories: { some: { nameTelugu: { contains: term, mode: "insensitive" as const } } } },
    { locality: { nameEnglish: { contains: term, mode: "insensitive" as const } } },
    { locality: { nameTelugu: { contains: term, mode: "insensitive" as const } } },
    {
      skills: {
        some: {
          skill: {
            OR: [
              { nameEnglish: { contains: term, mode: "insensitive" as const } },
              { nameTelugu: { contains: term, mode: "insensitive" as const } },
            ],
          },
        },
      },
    },
  ]);

  const workers = await prisma.worker.findMany({
    where: {
      status: "APPROVED",
      ...(orConditions.length > 0 ? { OR: orConditions } : {}),
      ...(terms.length === 0 && localityId ? localityFilter : {}),
    },
    select: PUBLIC_WORKER_SELECT,
    take: 60,
  });

  return sortPublicWorkers(
    workers as unknown as PublicWorkerItem[],
    "recommended",
    localityId
  );
}

export async function getCategoryExplorerData(categorySlug: string): Promise<{
  category: {
    id: string;
    slug: string;
    nameEnglish: string;
    nameTelugu: string;
    icon: string;
  } | null;
  workers: PublicWorkerItem[];
  localities: PublicLocalitySummary[];
}> {
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
    select: {
      id: true,
      slug: true,
      nameEnglish: true,
      nameTelugu: true,
      icon: true,
    },
  });

  if (!category) {
    return { category: null, workers: [], localities: [] };
  }

  const workers = await prisma.worker.findMany({
    where: {
      status: "APPROVED",
      categories: { some: { id: category.id } },
    },
    select: PUBLIC_WORKER_SELECT,
  });

  const localityMap = new Map<string, PublicLocalitySummary>();
  for (const w of workers) {
    if (w.locality && !localityMap.has(w.locality.id)) {
      localityMap.set(w.locality.id, w.locality);
    }
  }

  // Ensure All Sircilla stays prominent when present
  const localities = sortLocalitiesWithAllSircillaFirst(Array.from(localityMap.values()));

  return {
    category,
    workers: sortPublicWorkers(workers as unknown as PublicWorkerItem[], "recommended"),
    localities,
  };
}

export async function getSimilarWorkersForProfile(
  workerId: string,
  categoryIds: string[],
  localityId: string
): Promise<PublicWorkerItem[]> {
  if (categoryIds.length === 0) return [];

  const candidates = await prisma.worker.findMany({
    where: {
      id: { not: workerId },
      status: "APPROVED",
      categories: { some: { id: { in: categoryIds } } },
    },
    select: PUBLIC_WORKER_SELECT,
    take: 12,
  });

  const sorted = sortPublicWorkers(
    candidates as unknown as PublicWorkerItem[],
    "recommended",
    localityId
  );

  // Prefer same area or All Sircilla first, then fill up to 3
  return sorted
    .sort((a, b) => {
      const aLocal = a.localityId === localityId || isAllSircillaLocality(a.locality) ? 0 : 1;
      const bLocal = b.localityId === localityId || isAllSircillaLocality(b.locality) ? 0 : 1;
      return aLocal - bLocal;
    })
    .slice(0, 3);
}

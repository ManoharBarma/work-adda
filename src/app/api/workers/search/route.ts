import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ALL_SIRCILLA_NAME_EN } from "@/lib/locality";
import { expandSearchTerms } from "@/lib/searchSynonyms";
import {
  getHomeDirectoryData,
  PUBLIC_WORKER_SELECT,
  searchApprovedWorkers,
} from "@/lib/publicDirectory";
import { PublicWorkerItem, sortPublicWorkers } from "@/lib/workerQueries";

export const dynamic = "force-dynamic";

function stripInlineAvatar<T extends { profilePhotoUrl?: string | null }>(worker: T): T {
  return {
    ...worker,
    profilePhotoUrl: worker.profilePhotoUrl?.startsWith("data:")
      ? null
      : worker.profilePhotoUrl,
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode") || "suggest";
    const query = (searchParams.get("q") || "").trim();
    const localityId = (searchParams.get("localityId") || "").trim() || undefined;
    const categorySlug = (searchParams.get("categorySlug") || "").trim() || undefined;

    if (mode === "home") {
      const data = await getHomeDirectoryData(localityId);
      return NextResponse.json({
        success: true,
        categories: data.categories,
        featuredWorkers: data.featuredWorkers,
        totalApprovedWorkers: data.totalApprovedWorkers,
      });
    }

    if (mode === "quick_match" && categorySlug) {
      const localityFilter = localityId
        ? {
            OR: [
              { localityId },
              {
                locality: {
                  nameEnglish: { equals: ALL_SIRCILLA_NAME_EN, mode: "insensitive" as const },
                },
              },
            ],
          }
        : {};

      const candidates = await prisma.worker.findMany({
        where: {
          status: "APPROVED",
          categories: { some: { slug: categorySlug } },
          ...localityFilter,
        },
        select: PUBLIC_WORKER_SELECT,
        take: 15,
      });

      const ranked = sortPublicWorkers(
        candidates as unknown as PublicWorkerItem[],
        "recommended",
        localityId
      )
        .slice(0, 5)
        .map(stripInlineAvatar);

      return NextResponse.json({
        success: true,
        workers: ranked,
      });
    }

    if (!query) {
      return NextResponse.json({
        success: true,
        categories: [],
        localities: [],
        workers: [],
      });
    }

    const terms = expandSearchTerms(query);
    const categoryOr = terms.flatMap((term) => [
      { nameEnglish: { contains: term, mode: "insensitive" as const } },
      { nameTelugu: { contains: term, mode: "insensitive" as const } },
    ]);

    const [categories, localities, workers] = await Promise.all([
      prisma.category.findMany({
        where: {
          isActive: true,
          OR: categoryOr,
        },
        orderBy: { displayOrder: "asc" },
        take: 4,
        include: {
          _count: {
            select: { workers: { where: { status: "APPROVED" } } },
          },
        },
      }),
      prisma.locality.findMany({
        where: {
          workers: { some: { status: "APPROVED" } },
          OR: [
            { nameEnglish: { contains: query, mode: "insensitive" } },
            { nameTelugu: { contains: query, mode: "insensitive" } },
          ],
        },
        select: { id: true, nameEnglish: true, nameTelugu: true },
        take: 3,
      }),
      searchApprovedWorkers(query, localityId),
    ]);

    return NextResponse.json({
      success: true,
      categories: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        nameEnglish: c.nameEnglish,
        nameTelugu: c.nameTelugu,
        icon: c.icon,
        workerCount: c._count.workers,
      })),
      localities,
      workers: workers.slice(0, 5).map(stripInlineAvatar),
    });
  } catch (error) {
    console.error("Worker Search API error:", error);
    return NextResponse.json(
      { success: false, categories: [], localities: [], workers: [] },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ALL_SIRCILLA_NAME_EN } from "@/lib/locality";
import { expandSearchTerms } from "@/lib/searchSynonyms";
import {
  getHomeDirectoryData,
  PUBLIC_WORKER_SELECT,
  searchApprovedWorkers,
} from "@/lib/publicDirectory";
import { parseWorkerBio } from "@/lib/workerBio";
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
        featuredWorkers: data.featuredWorkers.map(stripInlineAvatar),
        totalApprovedWorkers: data.totalApprovedWorkers,
      });
    }

    if (mode === "poster") {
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
          ...localityFilter,
        },
        select: {
          id: true,
          slug: true,
          fullName: true,
          phone: true,
          bio: true,
          mobileVerified: true,
          communityVerified: true,
          experienceYears: true,
          profileViews: true,
          callClicks: true,
          whatsappClicks: true,
          localityId: true,
          locality: { select: { id: true, nameEnglish: true, nameTelugu: true } },
          categories: {
            select: {
              id: true,
              slug: true,
              nameEnglish: true,
              nameTelugu: true,
              icon: true,
            },
          },
          workPhotos: { select: { id: true } },
        },
        take: 100,
      });

      const ranked = sortPublicWorkers(
        candidates as unknown as PublicWorkerItem[],
        "recommended",
        localityId
      );

      // Prefer 1 top available worker per trade, up to 10 essential trades
      const prioritySlugs = [
        "electrician",
        "plumber",
        "powerloom-mechanic",
        "ac-technician",
        "bike-mechanic",
        "motor-mechanic",
        "carpenter",
        "painter",
        "mason",
        "welder",
        "appliance-repair",
        "driver",
        "cleaning",
      ];

      const picked: {
        categorySlug: string;
        categoryName: string;
        categoryTelugu: string;
        icon: string;
        workerName: string;
        phone: string;
        localityName: string;
        verified: boolean;
      }[] = [];
      const seenCategories = new Set<string>();

      for (const slug of prioritySlugs) {
        if (picked.length >= 10) break;
        const match = ranked.find(
          (w) =>
            w.categories?.some((c) => c.slug === slug) &&
            parseWorkerBio(w.bio).availability !== "busy"
        ) || ranked.find((w) => w.categories?.some((c) => c.slug === slug));
        if (!match) continue;
        const cat = match.categories?.find((c) => c.slug === slug);
        if (!cat || seenCategories.has(cat.slug)) continue;
        seenCategories.add(cat.slug);
        picked.push({
          categorySlug: cat.slug,
          categoryName: cat.nameEnglish,
          categoryTelugu: cat.nameTelugu,
          icon: cat.icon,
          workerName: match.fullName,
          phone: match.phone,
          localityName: match.locality?.nameEnglish || "Sircilla",
          verified: Boolean(match.mobileVerified),
        });
      }

      // Fill any remaining slots with other trades if fewer than 10 matched
      if (picked.length < 10) {
        for (const w of ranked) {
          if (picked.length >= 10) break;
          const cat = w.categories?.[0];
          if (!cat || seenCategories.has(cat.slug)) continue;
          seenCategories.add(cat.slug);
          picked.push({
            categorySlug: cat.slug,
            categoryName: cat.nameEnglish,
            categoryTelugu: cat.nameTelugu,
            icon: cat.icon,
            workerName: w.fullName,
            phone: w.phone,
            localityName: w.locality?.nameEnglish || "Sircilla",
            verified: Boolean(w.mobileVerified),
          });
        }
      }

      return NextResponse.json({
        success: true,
        entries: picked,
        totalWorkers: candidates.length,
      });
    }

    if (mode === "quick_match" && categorySlug) {
      const excludeId = (searchParams.get("excludeId") || "").trim() || undefined;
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
          ...(excludeId ? { id: { not: excludeId } } : {}),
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

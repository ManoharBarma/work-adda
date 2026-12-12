"use server";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/adminAuth";
import { sortLocalitiesWithAllSircillaFirst } from "@/lib/locality";

export type AdminModuleTab = "categories" | "localities" | "reports";

export async function getAdminModuleCounts() {
  requireAdmin();
  const [categoriesCount, localitiesCount, openReportsCount] = await Promise.all([
    prisma.category.count(),
    prisma.locality.count(),
    prisma.report.count({ where: { resolved: false } }),
  ]);
  return { categoriesCount, localitiesCount, openReportsCount };
}

export async function fetchAdminModuleTab(tab: AdminModuleTab) {
  requireAdmin();

  if (tab === "categories") {
    const categories = await prisma.category.findMany({
      orderBy: { displayOrder: "asc" },
      include: {
        _count: {
          select: { workers: true },
        },
      },
    });
    return JSON.parse(JSON.stringify(categories));
  }

  if (tab === "localities") {
    const localities = await prisma.locality.findMany({
      orderBy: { nameEnglish: "asc" },
    });
    return JSON.parse(JSON.stringify(sortLocalitiesWithAllSircillaFirst(localities)));
  }

  const reports = await prisma.report.findMany({
    include: {
      worker: {
        select: {
          id: true,
          fullName: true,
          phone: true,
          slug: true,
          status: true,
        },
      },
    },
    orderBy: [{ resolved: "asc" }, { createdAt: "desc" }],
  });
  return JSON.parse(JSON.stringify(reports));
}

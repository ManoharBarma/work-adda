import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  getHomeDirectoryData,
  searchApprovedWorkers,
} from "@/lib/publicDirectory";
import SearchExplorer from "./SearchExplorer";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: { q?: string };
}): Promise<Metadata> {
  const query = searchParams.q?.trim();
  const title = query
    ? `Search "${query}" in Sircilla | Work Adda`
    : "Search Local Workers in Sircilla | Work Adda";
  return {
    title,
    description: query
      ? `Browse local workers matching "${query}" in Sircilla on Work Adda.`
      : "Search electricians, plumbers, painters, and skilled workers in Sircilla.",
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string; locality?: string };
}) {
  const query = (searchParams.q || "").trim();
  const localityId = (searchParams.locality || "").trim();
  const hasSearchFilter = Boolean(query || localityId);

  const [workers, homeData, localityRecord] = await Promise.all([
    hasSearchFilter ? searchApprovedWorkers(query, localityId || undefined) : Promise.resolve([]),
    hasSearchFilter ? Promise.resolve(null) : getHomeDirectoryData(),
    localityId
      ? prisma.locality.findUnique({
          where: { id: localityId },
          select: { nameEnglish: true, nameTelugu: true },
        })
      : Promise.resolve(null),
  ]);

  return (
    <SearchExplorer
      initialQuery={query}
      initialLocalityId={localityId}
      initialLocalityName={localityRecord?.nameEnglish || ""}
      initialWorkers={workers}
      categories={homeData?.categories || []}
    />
  );
}

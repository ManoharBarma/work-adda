import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryExplorerData } from "@/lib/publicDirectory";
import { WorkerSortOption } from "@/lib/workerQueries";
import CategoryExplorer from "./CategoryExplorer";

export const dynamic = "force-dynamic";

const VALID_SORTS = new Set<WorkerSortOption>([
  "recommended",
  "experienced",
  "contacted",
  "area",
]);

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const { category } = await getCategoryExplorerData(params.slug);
  const nameEn = category?.nameEnglish || params.slug.replace(/-/g, " ");
  const title = `${nameEn} in Sircilla | Work Adda`;
  const description = `Find verified ${nameEn.toLowerCase()} workers in Sircilla (${category?.nameTelugu || "సిరిసిల్ల"}). Browse experience, locality, and call or WhatsApp directly with zero commission.`;

  return {
    title,
    description,
    openGraph: { title, description },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: {
    locality?: string;
    sort?: string;
    available?: string;
    verified?: string;
    photos?: string;
    skill?: string;
  };
}) {
  const { category, workers, localities } = await getCategoryExplorerData(params.slug);

  if (!category) {
    notFound();
  }

  const initialSort =
    searchParams.sort && VALID_SORTS.has(searchParams.sort as WorkerSortOption)
      ? (searchParams.sort as WorkerSortOption)
      : undefined;

  return (
    <CategoryExplorer
      category={category}
      workers={workers}
      localities={localities}
      initialLocalityId={searchParams.locality || ""}
      initialSort={initialSort}
      initialAvailable={searchParams.available === "1"}
      initialVerified={searchParams.verified === "1"}
      initialPhotos={searchParams.photos === "1"}
      initialSkill={searchParams.skill || ""}
    />
  );
}

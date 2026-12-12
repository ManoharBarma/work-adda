import { getHomeDirectoryData } from "@/lib/publicDirectory";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function Home() {
  const {
    categories,
    localities,
    featuredWorkers,
    totalApprovedWorkers,
  } = await getHomeDirectoryData();

  return (
    <HomeClient
      initialCategories={categories}
      localities={localities}
      initialFeaturedWorkers={featuredWorkers}
      initialTotalWorkers={totalApprovedWorkers}
    />
  );
}

import { getAllWorkersForAdmin, getAnalyticsMetrics } from "@/app/actions/worker";
import { getPendingEditLinkRequestsForAdmin } from "@/app/actions/workerPortal";
import { getAdminModuleCounts } from "@/app/actions/adminModules";
import AdminClient from "./AdminClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [allWorkers, metrics, editLinkRequests, moduleCounts] = await Promise.all([
    getAllWorkersForAdmin(),
    getAnalyticsMetrics(),
    getPendingEditLinkRequestsForAdmin(),
    getAdminModuleCounts(),
  ]);

  const safeWorkers = JSON.parse(JSON.stringify(allWorkers));
  const safeEditRequests = JSON.parse(JSON.stringify(editLinkRequests));

  return (
    <AdminClient
      initialWorkers={safeWorkers}
      metrics={metrics}
      initialEditRequests={safeEditRequests}
      moduleCounts={moduleCounts}
    />
  );
}

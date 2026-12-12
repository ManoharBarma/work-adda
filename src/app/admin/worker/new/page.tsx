import { getCategories, getLocalities } from "@/app/actions/worker";
import AdminAddWorkerForm from "./AdminAddWorkerForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminAddWorkerPage() {
  const categories = await getCategories();
  const localities = await getLocalities();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">➕ Add New Worker</h2>
          <p className="text-xs sm:text-sm text-[#64748B] mt-0.5">Admin fast-track registration with automatic verification</p>
        </div>
        <Link
          href="/admin"
          className="text-xs font-semibold text-[#334155] bg-white border border-[#E8E3DA] px-3.5 py-2 rounded-full hover:bg-[#FBF9F5] transition"
        >
          ← Back to List
        </Link>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <AdminAddWorkerForm categories={categories} localities={localities} />
      </div>
    </div>
  );
}

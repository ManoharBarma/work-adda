import Link from "next/link";
import { IconSearch } from "@/components/Icons";

export default function WorkerNotFound() {
  return (
    <main className="min-h-screen bg-[#FBF9F5] flex flex-col items-center justify-center p-4 pb-24 text-center">
      <div className="bg-white border border-[#E8E3DA] rounded-3xl p-8 max-w-sm w-full shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
        <div className="w-14 h-14 bg-[#FFF7ED] text-[#EA580C] rounded-2xl flex items-center justify-center mb-4 mx-auto border border-[#FED7AA]">
          <IconSearch className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-extrabold text-[#0F172A] mb-1">
          Worker Profile Not Found
        </h1>
        <p className="text-xs text-[#64748B] mb-4">
          కార్మికుడి ప్రొఫైల్ కనుగొనబడలేదు
        </p>
        <p className="text-xs text-[#334155] mb-6 leading-relaxed">
          This profile may have been paused or removed. Browse active workers in Sircilla instead.
        </p>
        <Link
          href="/"
          className="inline-block w-full bg-[#0F172A] hover:bg-[#1E293B] text-white py-3 rounded-xl font-bold text-xs shadow-xs tap-spring"
        >
          Back to Home (హోమ్‌కి వెళ్ళండి)
        </Link>
      </div>
    </main>
  );
}

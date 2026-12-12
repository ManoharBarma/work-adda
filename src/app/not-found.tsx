import Link from "next/link";
import { IconHome, IconSearch } from "@/components/Icons";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#FBF9F5] flex items-center justify-center p-4 pb-24">
      <div className="bg-white border border-[#E8E3DA] rounded-3xl p-8 max-w-md w-full text-center shadow-[0_8px_30px_rgba(15,23,42,0.06)] space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center mx-auto font-extrabold text-xl">
          404
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
            Page Not Found
          </h1>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            పేజీ కనుగొనబడలేదు — ఈ కార్మికుడు లేదా వర్గం అందుబాటులో లేదు.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <Link
            href="/"
            className="flex-1 h-11 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring"
          >
            <IconHome className="w-4 h-4" />
            <span>Back Home</span>
          </Link>
          <Link
            href="/search"
            className="flex-1 h-11 bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA] rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring"
          >
            <IconSearch className="w-4 h-4" />
            <span>Search Workers</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

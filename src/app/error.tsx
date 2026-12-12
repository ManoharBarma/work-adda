"use client";

import Link from "next/link";
import { IconHome } from "@/components/Icons";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-[#FBF9F5] flex items-center justify-center p-4 pb-24">
      <div className="bg-white border border-[#E8E3DA] rounded-3xl p-8 max-w-md w-full text-center shadow-[0_8px_30px_rgba(15,23,42,0.06)] space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center mx-auto font-extrabold text-xl">
          !
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
            Something went wrong
          </h1>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Could not load this screen right now. Please try again.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={reset}
            className="flex-1 h-11 bg-[#EA580C] hover:bg-[#C2410C] text-white rounded-xl text-xs font-bold tap-spring"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="flex-1 h-11 bg-[#F3EFE8] hover:bg-[#E8E3DA] text-[#0F172A] rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring"
          >
            <IconHome className="w-4 h-4" />
            <span>Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

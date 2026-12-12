"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getSavedWorkerIds, subscribeSavedWorkers } from "@/lib/savedWorkers";
import { useLanguageMode } from "@/lib/i18n";

export default function BottomNav() {
  const pathname = usePathname();
  const [savedCount, setSavedCount] = useState(0);
  const [lang] = useLanguageMode();

  useEffect(() => {
    setSavedCount(getSavedWorkerIds().length);
    return subscribeSavedWorkers(() => setSavedCount(getSavedWorkerIds().length));
  }, []);

  // Hide on worker detail (which owns the Call/WhatsApp dock) and admin routes
  if (
    pathname.startsWith("/worker/") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  const labels = {
    home: lang === "te" ? "హోమ్" : "Home",
    search: lang === "te" ? "వెతకండి" : "Search",
    saved: lang === "te" ? "సేవ్" : "Saved",
    join: lang === "te" ? "చేరండి" : "Worker",
  };

  const isHome = pathname === "/";
  const isSearch = pathname.startsWith("/search") || pathname.startsWith("/category");
  const isSaved = pathname.startsWith("/saved");
  const isWorkerPortal = pathname.startsWith("/register") || pathname.startsWith("/manage");

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBEBEB] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="max-w-lg mx-auto grid grid-cols-4 h-16 px-2">
        <Link
          href="/"
          className={`flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all ${
            isHome ? "text-[#FF385C]" : "text-[#717171] hover:text-[#222222]"
          }`}
        >
          <svg className="w-5 h-5" fill={isHome ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className="text-[11px] font-bold leading-none">{labels.home}</span>
        </Link>

        <Link
          href="/search"
          className={`flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all ${
            isSearch ? "text-[#FF385C]" : "text-[#717171] hover:text-[#222222]"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <span className="text-[11px] font-bold leading-none">{labels.search}</span>
        </Link>

        <Link
          href="/saved"
          className={`relative flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all ${
            isSaved ? "text-[#FF385C]" : "text-[#717171] hover:text-[#222222]"
          }`}
        >
          <div className="relative">
            <svg className="w-5 h-5" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            {savedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF385C] text-white text-[9px] font-extrabold flex items-center justify-center shadow-xs">
                {savedCount > 99 ? "99+" : savedCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-bold leading-none">{labels.saved}</span>
        </Link>

        <Link
          href="/register"
          className={`flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all ${
            isWorkerPortal ? "text-[#FF385C]" : "text-[#717171] hover:text-[#222222]"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="text-[11px] font-bold leading-none">{labels.join}</span>
        </Link>
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getSavedWorkerIds, subscribeSavedWorkers } from "@/lib/savedWorkers";
import { useLanguageMode } from "@/lib/i18n";
import { IconHeart, IconHome, IconSearch, IconUser } from "@/components/Icons";

export default function BottomNav() {
  const pathname = usePathname();
  const [savedCount, setSavedCount] = useState(0);
  const [lang] = useLanguageMode();

  useEffect(() => {
    setSavedCount(getSavedWorkerIds().length);
    return subscribeSavedWorkers(() => setSavedCount(getSavedWorkerIds().length));
  }, []);

  if (pathname.startsWith("/worker/") || pathname.startsWith("/admin")) {
    return null;
  }

  const labels = {
    home: lang === "te" ? "హోమ్" : "Home",
    search: lang === "te" ? "వెతుకు" : "Explore",
    saved: lang === "te" ? "సేవ్" : "Saved",
    join: lang === "te" ? "పోర్టల్" : "Portal",
  };

  const isHome = pathname === "/";
  const isSearch = pathname.startsWith("/search") || pathname.startsWith("/category");
  const isSaved = pathname.startsWith("/saved");
  const isWorkerPortal = pathname.startsWith("/register") || pathname.startsWith("/manage");

  return (
    <nav
      aria-label="Primary mobile navigation"
      className="md:hidden fixed bottom-3 inset-x-3 z-40 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-md mx-auto bg-[#0F172A]/95 backdrop-blur-xl text-white border border-white/10 rounded-2xl shadow-[0_12px_32px_rgba(15,23,42,0.28)] grid grid-cols-4 h-16 px-1.5">
        <Link
          href="/"
          className={`relative flex flex-col items-center justify-center gap-1 rounded-xl tap-spring ${
            isHome ? "text-[#FB923C]" : "text-slate-300 hover:text-white"
          }`}
        >
          {isHome && <span className="w-6 h-0.5 rounded-full bg-[#EA580C] absolute top-1.5" />}
          <IconHome className="w-5 h-5 -translate-y-[0.5px]" filled={isHome} />
          <span className="text-[10px] font-bold leading-none">{labels.home}</span>
        </Link>

        <Link
          href="/search"
          className={`relative flex flex-col items-center justify-center gap-1 rounded-xl tap-spring ${
            isSearch ? "text-[#FB923C]" : "text-slate-300 hover:text-white"
          }`}
        >
          {isSearch && <span className="w-6 h-0.5 rounded-full bg-[#EA580C] absolute top-1.5" />}
          <IconSearch className="w-5 h-5 -translate-y-[0.5px]" />
          <span className="text-[10px] font-bold leading-none">{labels.search}</span>
        </Link>

        <Link
          href="/saved"
          className={`relative flex flex-col items-center justify-center gap-1 rounded-xl tap-spring ${
            isSaved ? "text-[#FB923C]" : "text-slate-300 hover:text-white"
          }`}
        >
          {isSaved && <span className="w-6 h-0.5 rounded-full bg-[#EA580C] absolute top-1.5" />}
          <div className="relative -translate-y-[0.5px]">
            <IconHeart className="w-5 h-5" filled={isSaved} />
            {savedCount > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#EA580C] text-white text-[9px] font-extrabold flex items-center justify-center">
                {savedCount > 99 ? "99+" : savedCount}
              </span>
            )}
          </div>
          <span className="text-[10px] font-bold leading-none">{labels.saved}</span>
        </Link>

        <Link
          href="/manage"
          className={`relative flex flex-col items-center justify-center gap-1 rounded-xl tap-spring ${
            isWorkerPortal ? "text-[#FB923C]" : "text-slate-300 hover:text-white"
          }`}
        >
          {isWorkerPortal && (
            <span className="w-6 h-0.5 rounded-full bg-[#EA580C] absolute top-1.5" />
          )}
          <IconUser className="w-5 h-5 -translate-y-[0.5px]" />
          <span className="text-[10px] font-bold leading-none">{labels.join}</span>
        </Link>
      </div>
    </nav>
  );
}

"use client";

import Link from "next/link";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { PublicCategorySummary } from "@/lib/workerQueries";

export default function QuickSearchChips({
  categories,
  localityId = "",
}: {
  categories: PublicCategorySummary[];
  localityId?: string;
}) {
  const [lang] = useLanguageMode();
  if (categories.length === 0) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
      <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-2.5">
        {lang === "te" ? "త్వరిత శోధన" : "Popular Trades"}
      </p>
      <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
        {categories.map((cat) => {
          const text = pickBilingualText(lang, cat.nameEnglish, cat.nameTelugu);
          const href = localityId
            ? `/category/${cat.slug}?locality=${encodeURIComponent(localityId)}`
            : `/category/${cat.slug}`;

          return (
            <Link
              key={cat.slug}
              href={href}
              className="shrink-0 inline-flex items-center gap-2 bg-white border border-[#E8E3DA] hover:border-[#EA580C] hover:bg-[#FFF7ED]/50 tap-spring px-3.5 py-2 rounded-xl shadow-xs group"
            >
              <span className="text-base group-hover:scale-110 transition-transform duration-200">
                {cat.icon}
              </span>
              <span className="text-xs font-bold text-[#0F172A] group-hover:text-[#EA580C] transition-colors whitespace-nowrap">
                {text.primary}
              </span>
              {cat.workerCount > 0 && (
                <span className="text-[10px] font-extrabold text-[#64748B] bg-[#F3EFE8] group-hover:bg-[#FED7AA]/60 group-hover:text-[#C2410C] px-1.5 py-0.5 rounded-md transition-colors">
                  {cat.workerCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

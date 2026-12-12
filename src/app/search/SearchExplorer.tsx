"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import {
  PublicCategorySummary,
  PublicWorkerItem,
  WorkerSortOption,
  sortPublicWorkers,
} from "@/lib/workerQueries";
import { buildSuggestWorkerWhatsAppUrl } from "@/lib/whatsapp";
import FilterSortChips from "@/components/FilterSortChips";
import LanguageToggle from "@/components/LanguageToggle";
import OmniSearchBar from "@/components/OmniSearchBar";
import WorkerCard from "@/components/WorkerCard";

const POPULAR_TERMS = [
  { q: "Electrician", labelEn: "⚡ Current / Electrician", labelTe: "⚡ కరెంట్ / ఎలక్ట్రీషియన్" },
  { q: "Plumber", labelEn: "🚰 Tap / Plumber", labelTe: "🚰 నల్లా / ప్లంబర్" },
  { q: "Powerloom", labelEn: "🧵 Powerloom", labelTe: "🧵 పవర్లూమ్" },
  { q: "Kuli", labelEn: "💪 Kuli / Labour", labelTe: "💪 కూలి / పని" },
  { q: "Driver", labelEn: "🚗 Driver", labelTe: "🚗 డ్రైవర్" },
  { q: "AC", labelEn: "❄️ AC / Fridge", labelTe: "❄️ ఏసీ / ఫ్రిడ్జ్" },
];

interface SearchExplorerProps {
  initialQuery: string;
  initialLocalityId?: string;
  initialLocalityName?: string;
  initialWorkers: PublicWorkerItem[];
  categories: PublicCategorySummary[];
}

export default function SearchExplorer({
  initialQuery,
  initialLocalityId = "",
  initialLocalityName = "",
  initialWorkers,
  categories,
}: SearchExplorerProps) {
  const [lang] = useLanguageMode();
  const [selectedCategorySlug, setSelectedCategorySlug] = useState("");
  const [sortBy, setSortBy] = useState<WorkerSortOption>(
    initialLocalityId ? "area" : "recommended"
  );
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [photosOnly, setPhotosOnly] = useState(false);

  const matchingCategories = useMemo(() => {
    const map = new Map<string, { slug: string; nameEnglish: string; nameTelugu: string; icon: string }>();
    for (const w of initialWorkers) {
      for (const c of w.categories || []) {
        if (!map.has(c.slug)) {
          map.set(c.slug, c);
        }
      }
    }
    return Array.from(map.values());
  }, [initialWorkers]);

  const filteredWorkers = useMemo(() => {
    const filtered = initialWorkers.filter((w) => {
      if (
        selectedCategorySlug &&
        !(w.categories || []).some((c) => c.slug === selectedCategorySlug)
      ) {
        return false;
      }
      if (verifiedOnly && !w.mobileVerified) return false;
      if (photosOnly && (w.workPhotos?.length || 0) === 0) return false;
      return true;
    });

    return sortPublicWorkers(filtered, sortBy, initialLocalityId);
  }, [
    initialWorkers,
    selectedCategorySlug,
    verifiedOnly,
    photosOnly,
    sortBy,
    initialLocalityId,
  ]);

  const suggestUrl = buildSuggestWorkerWhatsAppUrl(initialQuery || undefined);

  return (
    <main className="min-h-screen bg-[#F7F7F7] pb-24">
      {/* Sticky Header */}
      <div className="bg-white border-b border-[#EBEBEB] sticky top-0 z-30 px-4 py-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="w-10 h-10 rounded-full border border-[#EBEBEB] flex items-center justify-center hover:bg-[#F7F7F7] active:scale-95 transition-all text-[#222222] shrink-0"
              aria-label="Back to home"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[#222222] tracking-tight truncate">
                {lang === "te" ? "కార్మికుల శోధన" : "Search Workers"}
              </h1>
              {(initialQuery || initialLocalityName) && (
                <p className="text-xs text-[#717171] truncate">
                  {initialQuery ? `"${initialQuery}"` : `📍 ${initialLocalityName}`}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle variant="light" />
            {(initialQuery || initialLocalityId) && (
              <span className="text-xs font-bold text-[#FF385C] bg-[#FFF1F3] px-2.5 py-1 rounded-full border border-[#FFCCD5]">
                {filteredWorkers.length}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-4">
        {/* Live Omnibar */}
        <div className="mb-3">
          <OmniSearchBar
            initialQuery={initialQuery}
            localityId={initialLocalityId}
            variant="inline"
          />
        </div>

        {/* Empty Query Discovery Screen (when opened directly from BottomNav Search) */}
        {!initialQuery && !initialLocalityId ? (
          <div className="space-y-6 mt-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#717171] mb-2.5 px-1">
                {lang === "te" ? "తరచుగా వెతికేవి" : "Popular Searches"}
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_TERMS.map((item) => (
                  <Link
                    key={item.q}
                    href={`/search?q=${encodeURIComponent(item.q)}`}
                    className="bg-white border border-[#EBEBEB] hover:border-[#FF385C]/50 hover:bg-[#FFF1F3]/40 px-3.5 py-2 rounded-full text-xs font-semibold text-[#222222] shadow-xs active:scale-95 transition-all"
                  >
                    {lang === "te" ? item.labelTe : item.labelEn}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#717171] mb-2.5 px-1">
                {lang === "te" ? "వర్గాల వారీగా చూడండి" : "Browse by Trade"}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {categories.map((cat) => {
                  const text = pickBilingualText(lang, cat.nameEnglish, cat.nameTelugu);
                  return (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      className="bg-white border border-[#EBEBEB] hover:border-[#FF385C]/40 p-3 rounded-2xl flex items-center gap-2.5 shadow-xs active:scale-95 transition-all"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#FFF1F3] flex items-center justify-center text-lg shrink-0">
                        {cat.icon}
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-[#222222] block truncate">
                          {text.primary}
                        </span>
                        {cat.workerCount > 0 && (
                          <span className="text-[10px] text-[#717171]">
                            {cat.workerCount} {lang === "te" ? "మంది" : "workers"}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Category Filter Pills within Search Results */}
            {matchingCategories.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategorySlug("")}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    selectedCategorySlug === ""
                      ? "bg-[#222222] text-white border-[#222222]"
                      : "bg-white text-[#484848] border-[#EBEBEB]"
                  }`}
                >
                  {lang === "te" ? "అన్నీ" : "All"} ({initialWorkers.length})
                </button>
                {matchingCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() =>
                      setSelectedCategorySlug(
                        selectedCategorySlug === cat.slug ? "" : cat.slug
                      )
                    }
                    className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap ${
                      selectedCategorySlug === cat.slug
                        ? "bg-[#FF385C] text-white border-[#FF385C]"
                        : "bg-white text-[#484848] border-[#EBEBEB]"
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>
                      {pickBilingualText(lang, cat.nameEnglish, cat.nameTelugu).primary}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Sort & Quick Filter Bar */}
            {initialWorkers.length > 0 && (
              <div className="mb-3">
                <FilterSortChips
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  verifiedOnly={verifiedOnly}
                  onToggleVerified={() => setVerifiedOnly((v) => !v)}
                  photosOnly={photosOnly}
                  onTogglePhotos={() => setPhotosOnly((p) => !p)}
                  showAreaSort={Boolean(initialLocalityId)}
                />
              </div>
            )}

            {/* Results List */}
            <div className="space-y-3">
              {filteredWorkers.length === 0 ? (
                <div className="bg-white border border-[#EBEBEB] rounded-2xl p-7 text-center shadow-sm mt-3">
                  <div className="w-12 h-12 bg-[#FFF1F3] text-[#FF385C] rounded-full flex items-center justify-center text-2xl mx-auto mb-3 border border-[#FFCCD5]">
                    🔍
                  </div>
                  <h2 className="font-bold text-[#222222] text-base mb-1">
                    {lang === "te"
                      ? initialQuery
                        ? `"${initialQuery}" కోసం కార్మికులు కనబడలేదు`
                        : "ఈ ప్రాంతంలో కార్మికులు కనబడలేదు"
                      : initialQuery
                      ? `No workers matched "${initialQuery}"`
                      : `No workers found${initialLocalityName ? ` in ${initialLocalityName}` : ""}`}
                  </h2>
                  <p className="text-xs text-[#717171] mb-5 max-w-xs mx-auto">
                    {lang === "te"
                      ? "వేరే పదంతో వెతకండి లేదా తెలిసిన కార్మికుడిని సూచించండి."
                      : 'Try simpler terms like "current", "tap", "plumber", or suggest a local worker.'}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                    <Link
                      href="/"
                      className="bg-[#222222] hover:bg-black text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs transition-all"
                    >
                      {lang === "te" ? "అన్ని సేవలు" : "Browse All Services"}
                    </Link>
                    <a
                      href={suggestUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-[#25D366] hover:bg-[#20BA5A] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs transition-all"
                    >
                      {lang === "te" ? "కార్మికుడిని సూచించండి" : "Suggest a Worker"}
                    </a>
                  </div>
                </div>
              ) : (
                filteredWorkers.map((worker, index) => (
                  <div
                    key={worker.id}
                    className="animate-slide-up"
                    style={{ animationDelay: `${Math.min(index * 45, 320)}ms` }}
                  >
                    <WorkerCard worker={worker} showCategories />
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

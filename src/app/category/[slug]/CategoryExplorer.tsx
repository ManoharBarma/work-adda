"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { isAllSircillaLocality } from "@/lib/locality";
import {
  PublicLocalitySummary,
  PublicWorkerItem,
  WorkerSortOption,
  matchesWorkerLocality,
  sortPublicWorkers,
} from "@/lib/workerQueries";
import { buildSuggestWorkerWhatsAppUrl } from "@/lib/whatsapp";
import FilterSortChips from "@/components/FilterSortChips";
import LanguageToggle from "@/components/LanguageToggle";
import WorkerCard from "@/components/WorkerCard";

interface CategoryExplorerProps {
  category: {
    slug: string;
    nameEnglish: string;
    nameTelugu: string;
    icon: string;
  };
  workers: PublicWorkerItem[];
  localities: PublicLocalitySummary[];
  initialLocalityId?: string;
  initialSort?: WorkerSortOption;
  initialVerified?: boolean;
  initialPhotos?: boolean;
  initialSkill?: string;
}

export default function CategoryExplorer({
  category,
  workers,
  localities,
  initialLocalityId = "",
  initialSort,
  initialVerified = false,
  initialPhotos = false,
  initialSkill = "",
}: CategoryExplorerProps) {
  const [lang] = useLanguageMode();
  const [selectedLocality, setSelectedLocality] = useState(initialLocalityId);
  const [selectedSkill, setSelectedSkill] = useState(initialSkill);
  const [sortBy, setSortBy] = useState<WorkerSortOption>(
    initialSort || (initialLocalityId ? "area" : "recommended")
  );
  const [verifiedOnly, setVerifiedOnly] = useState(initialVerified);
  const [photosOnly, setPhotosOnly] = useState(initialPhotos);

  // Sync URL query params cleanly without full page reloads
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (selectedLocality) params.set("locality", selectedLocality);
    if (sortBy !== "recommended") params.set("sort", sortBy);
    if (verifiedOnly) params.set("verified", "1");
    if (photosOnly) params.set("photos", "1");
    if (selectedSkill) params.set("skill", selectedSkill);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [selectedLocality, sortBy, verifiedOnly, photosOnly, selectedSkill]);

  const distinctSkills = useMemo(() => {
    const map = new Map<string, { id: string; nameEnglish: string; nameTelugu: string }>();
    for (const w of workers) {
      for (const ws of w.skills || []) {
        if (!map.has(ws.skill.id)) {
          map.set(ws.skill.id, ws.skill);
        }
      }
    }
    return Array.from(map.values());
  }, [workers]);

  // Count workers per locality for quick badges
  const localityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const loc of localities) {
      const count = workers.filter((w) => matchesWorkerLocality(w, loc.id)).length;
      counts.set(loc.id, count);
    }
    return counts;
  }, [workers, localities]);

  const { exactResults, fallbackResults, usedFallback } = useMemo(() => {
    const applyExtraFilters = (list: PublicWorkerItem[]) =>
      list.filter((w) => {
        if (verifiedOnly && !w.mobileVerified) return false;
        if (photosOnly && (w.workPhotos?.length || 0) === 0) return false;
        if (
          selectedSkill &&
          !(w.skills || []).some((ws) => ws.skill.id === selectedSkill)
        ) {
          return false;
        }
        return true;
      });

    const localityMatched = workers.filter((w) =>
      matchesWorkerLocality(w, selectedLocality)
    );
    const filteredExact = sortPublicWorkers(
      applyExtraFilters(localityMatched),
      sortBy,
      selectedLocality
    );

    if (filteredExact.length > 0 || !selectedLocality || localityMatched.length > 0) {
      return { exactResults: filteredExact, fallbackResults: [], usedFallback: false };
    }

    // Fallback: only when the selected area itself has 0 workers in this trade
    const nearby = sortPublicWorkers(
      applyExtraFilters(workers),
      "recommended"
    ).slice(0, 6);

    return {
      exactResults: [],
      fallbackResults: nearby,
      usedFallback: nearby.length > 0,
    };
  }, [workers, selectedLocality, verifiedOnly, photosOnly, selectedSkill, sortBy]);

  const activeLocality = localities.find((l) => l.id === selectedLocality) || null;
  const titleText = pickBilingualText(lang, category.nameEnglish, category.nameTelugu);
  const displayedWorkers = exactResults.length > 0 ? exactResults : fallbackResults;
  const suggestUrl = buildSuggestWorkerWhatsAppUrl(
    category.nameEnglish,
    activeLocality?.nameEnglish
  );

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
              <div className="flex items-center gap-1.5">
                <span className="text-xl shrink-0">{category.icon}</span>
                <h1 className="text-base font-bold text-[#222222] tracking-tight truncate">
                  {titleText.primary}
                </h1>
              </div>
              {titleText.secondary && (
                <p className="text-xs text-[#717171] truncate">{titleText.secondary}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle variant="light" />
            <span className="text-xs font-bold text-[#FF385C] bg-[#FFF1F3] px-2.5 py-1 rounded-full border border-[#FFCCD5]">
              {exactResults.length}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto">
        {/* Locality Filter Pills */}
        {localities.length > 0 && (
          <nav
            aria-label="Filter by locality"
            className="px-4 pt-3 pb-2 flex gap-2 overflow-x-auto hide-scrollbar"
          >
            <button
              type="button"
              onClick={() => setSelectedLocality("")}
              className={`shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95 ${
                selectedLocality === ""
                  ? "bg-[#222222] text-white border-[#222222] shadow-xs"
                  : "bg-white text-[#484848] border-[#EBEBEB] hover:border-[#222222]"
              }`}
            >
              <span>📍 {lang === "te" ? "అన్ని ప్రాంతాలు" : "All Areas"}</span>
              <span className="opacity-75 text-[10px]">({workers.length})</span>
            </button>

            {localities.map((loc) => {
              const locLabel = pickBilingualText(lang, loc.nameEnglish, loc.nameTelugu);
              const count = localityCounts.get(loc.id) || 0;
              const active = selectedLocality === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedLocality(loc.id)}
                  className={`shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all active:scale-95 whitespace-nowrap ${
                    active
                      ? "bg-[#FF385C] text-white border-[#FF385C] shadow-xs"
                      : "bg-white text-[#484848] border-[#EBEBEB] hover:border-[#FF385C]/50 hover:text-[#FF385C]"
                  }`}
                >
                  <span>
                    {isAllSircillaLocality(loc) ? `🌐 ${locLabel.primary}` : locLabel.primary}
                  </span>
                  <span className="opacity-80 text-[10px]">({count})</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Skills Filter Chips (if category has > 1 skill) */}
        {distinctSkills.length > 1 && (
          <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto hide-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedSkill("")}
              className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                selectedSkill === ""
                  ? "bg-[#FFF1F3] text-[#FF385C] border-[#FFCCD5]"
                  : "bg-white text-[#717171] border-[#EBEBEB]"
              }`}
            >
              {lang === "te" ? "అన్ని నైపుణ్యాలు" : "All Skills"}
            </button>
            {distinctSkills.map((sk) => (
              <button
                key={sk.id}
                type="button"
                onClick={() => setSelectedSkill(selectedSkill === sk.id ? "" : sk.id)}
                className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold border transition-all whitespace-nowrap ${
                  selectedSkill === sk.id
                    ? "bg-[#FF385C] text-white border-[#FF385C]"
                    : "bg-white text-[#484848] border-[#EBEBEB] hover:border-[#FF385C]/40"
                }`}
              >
                {pickBilingualText(lang, sk.nameEnglish, sk.nameTelugu).primary}
              </button>
            ))}
          </div>
        )}

        {/* Sort & Trust Filter Bar */}
        <div className="px-4 pb-3">
          <FilterSortChips
            sortBy={sortBy}
            onSortChange={setSortBy}
            verifiedOnly={verifiedOnly}
            onToggleVerified={() => setVerifiedOnly((v) => !v)}
            photosOnly={photosOnly}
            onTogglePhotos={() => setPhotosOnly((p) => !p)}
            showAreaSort={Boolean(selectedLocality)}
          />
        </div>

        {/* Fallback Notice when exact area/filter has 0 matches */}
        {usedFallback && (
          <div className="mx-4 mb-3 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-amber-900">
                {lang === "te"
                  ? "ఈ ప్రాంతంలో నేరుగా సరిపోలినవారు లేరు — దగ్గరలోని కార్మికులు:"
                  : `No exact matches${activeLocality ? ` in ${activeLocality.nameEnglish}` : ""} — showing nearby in Sircilla`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLocality("");
                  setSelectedSkill("");
                  setVerifiedOnly(false);
                  setPhotosOnly(false);
                }}
                className="text-[11px] font-bold text-[#FF385C] hover:underline mt-1"
              >
                {lang === "te" ? "ఫిల్టర్లు తొలగించండి" : "Clear filters"}
              </button>
            </div>
            <a
              href={suggestUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 bg-white border border-amber-300 text-amber-900 text-[11px] font-bold px-3 py-1.5 rounded-full hover:bg-amber-100 transition-colors"
            >
              + Suggest
            </a>
          </div>
        )}

        {/* Results or Complete Empty State */}
        <div className="px-4 space-y-3">
          {displayedWorkers.length === 0 ? (
            <div className="bg-white border border-[#EBEBEB] rounded-2xl p-7 text-center shadow-sm mt-2">
              <div className="w-12 h-12 bg-[#FFF1F3] text-[#FF385C] rounded-full flex items-center justify-center text-2xl mx-auto mb-3 border border-[#FFCCD5]">
                {category.icon}
              </div>
              <h2 className="font-bold text-[#222222] text-base mb-1">
                {lang === "te" ? "ఇంకా కార్మికులు నమోదు కాలేదు" : "No workers listed here yet"}
              </h2>
              <p className="text-xs text-[#717171] mb-5 max-w-xs mx-auto">
                {lang === "te"
                  ? "మీకు తెలిసిన స్థానిక కార్మికుడిని సూచించండి లేదా ఉచితంగా నమోదు చేసుకోండి."
                  : "Know a trusted worker here? Suggest them on WhatsApp or join free."}
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                <Link
                  href="/register"
                  className="bg-[#FF385C] hover:bg-[#E00B41] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs active:scale-95 transition-all"
                >
                  {lang === "te" ? "కార్మికుడిగా చేరండి" : `Register as ${category.nameEnglish}`}
                </Link>
                <a
                  href={suggestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#20BA5A] text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-xs active:scale-95 transition-all"
                >
                  {lang === "te" ? "కార్మికుడిని సూచించండి" : "Suggest a Worker"}
                </a>
              </div>
            </div>
          ) : (
            displayedWorkers.map((worker, index) => (
              <div
                key={worker.id}
                className="animate-slide-up"
                style={{ animationDelay: `${Math.min(index * 45, 320)}ms` }}
              >
                <WorkerCard worker={worker} />
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}

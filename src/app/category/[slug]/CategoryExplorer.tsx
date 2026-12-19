"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { isAllSircillaLocality } from "@/lib/locality";
import {
  PublicLocalitySummary,
  PublicWorkerItem,
  WorkerSortOption,
  matchesWorkerLocality,
  sortPublicWorkers,
} from "@/lib/workerQueries";
import { parseWorkerBio } from "@/lib/workerBio";
import { buildSuggestWorkerWhatsAppUrl } from "@/lib/whatsapp";
import FilterSortChips from "@/components/FilterSortChips";
import LanguageToggle from "@/components/LanguageToggle";
import WorkerCard, { WorkerCardData } from "@/components/WorkerCard";
import WorkerPreviewSheet from "@/components/WorkerPreviewSheet";
import TradeRatesSheet from "@/components/TradeRatesSheet";
import { IconArrowLeft, IconGlobe, IconInfo, IconPin } from "@/components/Icons";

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
  initialAvailable?: boolean;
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
  initialAvailable = false,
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
  const [availableOnly, setAvailableOnly] = useState(initialAvailable);
  const [verifiedOnly, setVerifiedOnly] = useState(initialVerified);
  const [photosOnly, setPhotosOnly] = useState(initialPhotos);
  const [previewWorker, setPreviewWorker] = useState<WorkerCardData | null>(null);
  const [ratesOpen, setRatesOpen] = useState(false);
  const didMountRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const params = new URLSearchParams();
    if (selectedLocality) params.set("locality", selectedLocality);
    if (sortBy !== "recommended") params.set("sort", sortBy);
    if (availableOnly) params.set("available", "1");
    if (verifiedOnly) params.set("verified", "1");
    if (photosOnly) params.set("photos", "1");
    if (selectedSkill) params.set("skill", selectedSkill);
    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [selectedLocality, sortBy, availableOnly, verifiedOnly, photosOnly, selectedSkill]);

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
        if (availableOnly && parseWorkerBio(w.bio).availability === "busy") return false;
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

    const nearby = sortPublicWorkers(applyExtraFilters(workers), "recommended").slice(0, 6);
    return {
      exactResults: [],
      fallbackResults: nearby,
      usedFallback: nearby.length > 0,
    };
  }, [workers, selectedLocality, availableOnly, verifiedOnly, photosOnly, selectedSkill, sortBy]);

  const activeLocality = localities.find((l) => l.id === selectedLocality) || null;
  const titleText = pickBilingualText(lang, category.nameEnglish, category.nameTelugu);
  const displayedWorkers = exactResults.length > 0 ? exactResults : fallbackResults;
  const suggestUrl = buildSuggestWorkerWhatsAppUrl(
    category.nameEnglish,
    activeLocality?.nameEnglish
  );

  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-28 md:pb-16">
      {/* Frosted Sticky Header */}
      <div className="bg-[#FBF9F5]/90 backdrop-blur-xl border-b border-[#E8E3DA] sticky top-0 z-30 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center hover:border-[#0F172A] tap-spring text-[#0F172A] shrink-0"
              aria-label="Back to home"
            >
              <IconArrowLeft className="w-5 h-5" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xl shrink-0">{category.icon}</span>
                <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight truncate">
                  {titleText.primary}
                </h1>
              </div>
              {titleText.secondary && (
                <p className="text-xs text-[#64748B] truncate leading-relaxed">
                  {titleText.secondary}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setRatesOpen(true)}
              className="h-8 px-2.5 inline-flex items-center gap-1 rounded-xl bg-white border border-[#E8E3DA] hover:border-[#0F172A] text-[11px] font-bold text-[#0F172A] tap-spring"
            >
              <IconInfo className="w-3.5 h-3.5 text-[#EA580C]" />
              <span>{lang === "te" ? "ధరలు" : "Rates"}</span>
            </button>
            <LanguageToggle variant="light" />
            <span className="text-xs font-extrabold text-[#EA580C] bg-[#FFF7ED] px-3 py-1 rounded-full border border-[#FED7AA]">
              {exactResults.length}
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {localities.length > 0 && (
          <nav
            aria-label="Filter by locality"
            className="px-4 sm:px-6 pt-3.5 pb-2 flex gap-2 overflow-x-auto hide-scrollbar"
          >
            <button
              type="button"
              onClick={() => setSelectedLocality("")}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border tap-spring ${
                selectedLocality === ""
                  ? "bg-[#0F172A] text-white border-[#0F172A]"
                  : "bg-white text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
              }`}
            >
              <IconPin className="w-3.5 h-3.5" />
              <span>{lang === "te" ? "అన్ని ప్రాంతాలు" : "All Areas"}</span>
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
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border tap-spring whitespace-nowrap ${
                    active
                      ? "bg-[#EA580C] text-white border-[#EA580C]"
                      : "bg-white text-[#334155] border-[#E8E3DA] hover:border-[#EA580C]"
                  }`}
                >
                  {isAllSircillaLocality(loc) && <IconGlobe className="w-3.5 h-3.5" />}
                  <span>{locLabel.primary}</span>
                  <span className="opacity-80 text-[10px]">({count})</span>
                </button>
              );
            })}
          </nav>
        )}

        {distinctSkills.length > 1 && (
          <div className="px-4 sm:px-6 pb-2 flex gap-1.5 overflow-x-auto hide-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedSkill("")}
              className={`shrink-0 px-3 py-1 rounded-xl text-[11px] font-bold border transition-all ${
                selectedSkill === ""
                  ? "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]"
                  : "bg-white text-[#64748B] border-[#E8E3DA]"
              }`}
            >
              {lang === "te" ? "అన్ని నైపుణ్యాలు" : "All Skills"}
            </button>
            {distinctSkills.map((sk) => (
              <button
                key={sk.id}
                type="button"
                onClick={() => setSelectedSkill(selectedSkill === sk.id ? "" : sk.id)}
                className={`shrink-0 px-3 py-1 rounded-xl text-[11px] font-bold border transition-all whitespace-nowrap ${
                  selectedSkill === sk.id
                    ? "bg-[#EA580C] text-white border-[#EA580C]"
                    : "bg-white text-[#334155] border-[#E8E3DA] hover:border-[#EA580C]/50"
                }`}
              >
                {pickBilingualText(lang, sk.nameEnglish, sk.nameTelugu).primary}
              </button>
            ))}
          </div>
        )}

        <div className="px-4 sm:px-6 pb-3.5">
          <FilterSortChips
            sortBy={sortBy}
            onSortChange={setSortBy}
            availableOnly={availableOnly}
            onToggleAvailable={() => setAvailableOnly((a) => !a)}
            verifiedOnly={verifiedOnly}
            onToggleVerified={() => setVerifiedOnly((v) => !v)}
            photosOnly={photosOnly}
            onTogglePhotos={() => setPhotosOnly((p) => !p)}
            showAreaSort={Boolean(selectedLocality)}
          />
        </div>

        {usedFallback && (
          <div className="mx-4 sm:mx-6 mb-4 bg-[#FFF7ED] border border-[#FED7AA] rounded-2xl p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                {lang === "te"
                  ? "ఈ ప్రాంతంలో సరిపోలినవారు లేరు — దగ్గరలోని కార్మికులు:"
                  : `No exact matches${activeLocality ? ` in ${activeLocality.nameEnglish}` : ""} — showing nearby in Sircilla`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedLocality("");
                  setSelectedSkill("");
                  setAvailableOnly(false);
                  setVerifiedOnly(false);
                  setPhotosOnly(false);
                }}
                className="text-[11px] font-bold text-[#EA580C] hover:underline mt-1"
              >
                Clear filters
              </button>
            </div>
            <a
              href={suggestUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 bg-white border border-[#FED7AA] text-[#EA580C] text-[11px] font-bold px-3.5 py-1.5 rounded-xl hover:bg-[#FFEDD5] transition-colors"
            >
              + Suggest
            </a>
          </div>
        )}

        <div className="px-4 sm:px-6">
          {displayedWorkers.length === 0 ? (
            <div className="bg-white border border-[#E8E3DA] rounded-3xl p-8 text-center shadow-xs mt-2 max-w-lg mx-auto">
              <div className="w-14 h-14 bg-[#FFF7ED] border border-[#FED7AA] rounded-2xl flex items-center justify-center text-3xl mx-auto mb-3">
                {category.icon}
              </div>
              <h2 className="font-extrabold text-[#0F172A] text-base mb-1">
                {lang === "te" ? "ఇంకా కార్మికులు నమోదు కాలేదు" : "No workers listed here yet"}
              </h2>
              <p className="text-xs text-[#64748B] mb-5 max-w-xs mx-auto leading-relaxed">
                Know a trusted local worker? Suggest them on WhatsApp or register free.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                <Link
                  href="/register"
                  className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold px-5 py-3 rounded-xl tap-spring"
                >
                  Register as {category.nameEnglish}
                </Link>
                <a
                  href={suggestUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#16A34A] text-white text-xs font-bold px-5 py-3 rounded-xl tap-spring"
                >
                  Suggest on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {displayedWorkers.map((worker, index) => (
                <div
                  key={worker.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${Math.min(index * 40, 280)}ms` }}
                >
                  <WorkerCard worker={worker} onQuickPreview={setPreviewWorker} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <WorkerPreviewSheet worker={previewWorker} onClose={() => setPreviewWorker(null)} />
      <TradeRatesSheet
        open={ratesOpen}
        onClose={() => setRatesOpen(false)}
        categorySlug={category.slug}
        categoryName={category.nameEnglish}
        categoryTelugu={category.nameTelugu}
        categoryIcon={category.icon}
      />
    </main>
  );
}

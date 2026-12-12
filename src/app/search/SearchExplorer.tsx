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
import { parseWorkerBio } from "@/lib/workerBio";
import { buildSuggestWorkerWhatsAppUrl } from "@/lib/whatsapp";
import FilterSortChips from "@/components/FilterSortChips";
import LanguageToggle from "@/components/LanguageToggle";
import OmniSearchBar from "@/components/OmniSearchBar";
import WorkerCard, { WorkerCardData } from "@/components/WorkerCard";
import WorkerPreviewSheet from "@/components/WorkerPreviewSheet";
import { IconArrowLeft, IconSearch } from "@/components/Icons";

const POPULAR_TERMS = [
  { q: "Electrician", labelEn: "Current / Electrician", labelTe: "కరెంట్ / ఎలక్ట్రీషియన్" },
  { q: "Plumber", labelEn: "Tap / Plumber", labelTe: "నల్లా / ప్లంబర్" },
  { q: "Powerloom", labelEn: "Powerloom Mechanic", labelTe: "పవర్లూమ్" },
  { q: "Kuli", labelEn: "Kuli / Labour", labelTe: "కూలి / పని" },
  { q: "Driver", labelEn: "Driver / Auto", labelTe: "డ్రైవర్" },
  { q: "AC", labelEn: "AC / Fridge", labelTe: "ఏసీ / ఫ్రిడ్జ్" },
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
  const [availableOnly, setAvailableOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [photosOnly, setPhotosOnly] = useState(false);
  const [previewWorker, setPreviewWorker] = useState<WorkerCardData | null>(null);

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
      if (availableOnly && parseWorkerBio(w.bio).availability === "busy") return false;
      if (verifiedOnly && !w.mobileVerified) return false;
      if (photosOnly && (w.workPhotos?.length || 0) === 0) return false;
      return true;
    });

    return sortPublicWorkers(filtered, sortBy, initialLocalityId);
  }, [
    initialWorkers,
    selectedCategorySlug,
    availableOnly,
    verifiedOnly,
    photosOnly,
    sortBy,
    initialLocalityId,
  ]);

  const suggestUrl = buildSuggestWorkerWhatsAppUrl(initialQuery || undefined);

  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-28 md:pb-16">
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
              <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight truncate">
                {lang === "te" ? "కార్మికుల శోధన" : "Search Directory"}
              </h1>
              {(initialQuery || initialLocalityName) && (
                <p className="text-xs text-[#64748B] truncate">
                  {initialQuery ? `"${initialQuery}"` : initialLocalityName}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle variant="light" />
            {(initialQuery || initialLocalityId) && (
              <span className="text-xs font-extrabold text-[#EA580C] bg-[#FFF7ED] px-3 py-1 rounded-full border border-[#FED7AA]">
                {filteredWorkers.length}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-4">
        <div className="mb-4 max-w-2xl">
          <OmniSearchBar
            initialQuery={initialQuery}
            localityId={initialLocalityId}
            variant="inline"
          />
        </div>

        {!initialQuery && !initialLocalityId ? (
          <div className="space-y-7 mt-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
                {lang === "te" ? "తరచుగా వెతికేవి" : "Popular Searches"}
              </p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_TERMS.map((item) => (
                  <Link
                    key={item.q}
                    href={`/search?q=${encodeURIComponent(item.q)}`}
                    className="bg-white border border-[#E8E3DA] hover:border-[#EA580C] hover:bg-[#FFF7ED]/50 px-3.5 py-2 rounded-xl text-xs font-bold text-[#0F172A] tap-spring"
                  >
                    {lang === "te" ? item.labelTe : item.labelEn}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2.5">
                {lang === "te" ? "వర్గాల వారీగా చూడండి" : "Browse by Trade"}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {categories.map((cat) => {
                  const text = pickBilingualText(lang, cat.nameEnglish, cat.nameTelugu);
                  return (
                    <Link
                      key={cat.slug}
                      href={`/category/${cat.slug}`}
                      className="bg-white border border-[#E8E3DA] hover:border-[#EA580C] p-3.5 rounded-2xl flex items-center gap-3 shadow-xs tap-spring"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#FED7AA]/70 flex items-center justify-center text-lg shrink-0">
                        {cat.icon}
                      </span>
                      <div className="min-w-0">
                        <span className="text-xs font-extrabold text-[#0F172A] block truncate">
                          {text.primary}
                        </span>
                        {cat.workerCount > 0 && (
                          <span className="text-[11px] text-[#64748B]">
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
            {matchingCategories.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-2.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategorySlug("")}
                  className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    selectedCategorySlug === ""
                      ? "bg-[#0F172A] text-white border-[#0F172A]"
                      : "bg-white text-[#334155] border-[#E8E3DA]"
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
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all whitespace-nowrap ${
                      selectedCategorySlug === cat.slug
                        ? "bg-[#EA580C] text-white border-[#EA580C]"
                        : "bg-white text-[#334155] border-[#E8E3DA]"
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

            {initialWorkers.length > 0 && (
              <div className="mb-4">
                <FilterSortChips
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  availableOnly={availableOnly}
                  onToggleAvailable={() => setAvailableOnly((a) => !a)}
                  verifiedOnly={verifiedOnly}
                  onToggleVerified={() => setVerifiedOnly((v) => !v)}
                  photosOnly={photosOnly}
                  onTogglePhotos={() => setPhotosOnly((p) => !p)}
                  showAreaSort={Boolean(initialLocalityId)}
                />
              </div>
            )}

            {filteredWorkers.length === 0 ? (
              <div className="bg-white border border-[#E8E3DA] rounded-3xl p-8 text-center shadow-xs mt-3 max-w-lg mx-auto">
                <div className="w-12 h-12 bg-[#FFF7ED] text-[#EA580C] rounded-2xl flex items-center justify-center mx-auto mb-3 border border-[#FED7AA]">
                  <IconSearch className="w-5 h-5" />
                </div>
                <h2 className="font-extrabold text-[#0F172A] text-base mb-1">
                  {lang === "te"
                    ? initialQuery
                      ? `"${initialQuery}" కోసం కార్మికులు కనబడలేదు`
                      : "ఈ ప్రాంతంలో కార్మికులు కనబడలేదు"
                    : initialQuery
                    ? `No workers matched "${initialQuery}"`
                    : `No workers found${initialLocalityName ? ` in ${initialLocalityName}` : ""}`}
                </h2>
                <p className="text-xs text-[#64748B] mb-5 max-w-xs mx-auto leading-relaxed">
                  Try simpler terms like &ldquo;current&rdquo;, &ldquo;tap&rdquo;, &ldquo;kuli&rdquo;, or suggest a worker.
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
                  <Link
                    href="/"
                    className="bg-[#0F172A] hover:bg-[#1E293B] text-white text-xs font-bold px-5 py-3 rounded-xl tap-spring"
                  >
                    Browse All Services
                  </Link>
                  <a
                    href={suggestUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#25D366] hover:bg-[#16A34A] text-white text-xs font-bold px-5 py-3 rounded-xl tap-spring"
                  >
                    Suggest a Worker
                  </a>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredWorkers.map((worker, index) => (
                  <div
                    key={worker.id}
                    className="animate-slide-up"
                    style={{ animationDelay: `${Math.min(index * 40, 280)}ms` }}
                  >
                    <WorkerCard
                      worker={worker}
                      showCategories
                      onQuickPreview={setPreviewWorker}
                    />
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <WorkerPreviewSheet worker={previewWorker} onClose={() => setPreviewWorker(null)} />
    </main>
  );
}

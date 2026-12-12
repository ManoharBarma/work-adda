"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { PublicCategorySummary, PublicLocalitySummary, PublicWorkerItem } from "@/lib/workerQueries";

interface OmniSearchBarProps {
  initialQuery?: string;
  localityId?: string;
  variant?: "hero" | "inline";
  onQueryChange?: (q: string) => void;
}

interface SuggestResult {
  categories: PublicCategorySummary[];
  localities: PublicLocalitySummary[];
  workers: PublicWorkerItem[];
}

const EMPTY_RESULTS: SuggestResult = {
  categories: [],
  localities: [],
  workers: [],
};

export default function OmniSearchBar({
  initialQuery = "",
  localityId = "",
  variant = "hero",
  onQueryChange,
}: OmniSearchBarProps) {
  const router = useRouter();
  const [lang] = useLanguageMode();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SuggestResult>(EMPTY_RESULTS);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  // Debounced type-ahead suggestions
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults(EMPTY_RESULTS);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ mode: "suggest", q: trimmed });
        if (localityId) params.set("localityId", localityId);

        const res = await fetch(`/api/workers/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setResults({
            categories: data.categories || [],
            localities: data.localities || [],
            workers: data.workers || [],
          });
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults(EMPTY_RESULTS);
        }
      } finally {
        setLoading(false);
      }
    }, 160);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, localityId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setOpen(false);
    if (!trimmed) return;
    const params = new URLSearchParams({ q: trimmed });
    if (localityId) params.set("locality", localityId);
    router.push(`/search?${params.toString()}`);
  };

  const hasMatches =
    results.categories.length > 0 ||
    results.localities.length > 0 ||
    results.workers.length > 0;
  const showDropdown = open && query.trim().length >= 2;

  const placeholder =
    lang === "te"
      ? "ఎలక్ట్రీషియన్, ప్లంబర్, పెయింటర్, ప్రాంతం..."
      : "Search electrician, current, tap, plumber...";

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div
          className={
            variant === "hero"
              ? "bg-white rounded-full p-2 pl-4 shadow-[0_6px_22px_rgba(0,0,0,0.18)] flex items-center gap-2 border border-white/60 transition-all focus-within:ring-2 focus-within:ring-black/20"
              : "bg-white rounded-full p-1.5 pl-4 shadow-xs border border-[#EBEBEB] flex items-center gap-2 focus-within:ring-2 focus-within:ring-[#FF385C]/20 focus-within:border-[#FF385C] transition-all"
          }
        >
          <svg
            className={`${variant === "hero" ? "w-5 h-5" : "w-4 h-4"} text-[#717171] shrink-0`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={query}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
            }}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              setOpen(true);
              onQueryChange?.(val);
            }}
            placeholder={placeholder}
            aria-label="Search workers, trades, or areas"
            className={`w-full bg-transparent text-[#222222] placeholder-[#717171] focus:outline-none ${
              variant === "hero" ? "text-sm" : "text-xs"
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                onQueryChange?.("");
                setResults(EMPTY_RESULTS);
              }}
              aria-label="Clear search"
              className="w-6 h-6 rounded-full bg-[#F2F2F2] hover:bg-[#EBEBEB] text-[#484848] flex items-center justify-center text-xs shrink-0 transition-colors"
            >
              ✕
            </button>
          )}
          <button
            type="submit"
            className={`${
              variant === "hero"
                ? "bg-[#FF385C] hover:bg-[#E00B41] px-4 py-2.5"
                : "bg-[#222222] hover:bg-black px-4 py-2"
            } active:scale-95 text-white font-semibold text-xs rounded-full transition-all shrink-0 shadow-sm`}
          >
            {lang === "te" ? "వెతుకు" : "Search"}
          </button>
        </div>
      </form>

      {/* Instant Bilingual + Tenglish Dropdown */}
      {showDropdown && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-[#EBEBEB] shadow-[0_12px_32px_rgba(0,0,0,0.16)] overflow-hidden z-50 text-left animate-modal-in">
          {loading && !hasMatches ? (
            <div className="p-4 space-y-2.5">
              <div className="skeleton h-4 w-1/3 rounded" />
              <div className="skeleton h-10 w-full rounded-xl" />
              <div className="skeleton h-10 w-full rounded-xl" />
            </div>
          ) : !hasMatches ? (
            <div className="p-4 text-center">
              <p className="text-xs font-semibold text-[#484848]">
                {lang === "te"
                  ? `"${query}" కోసం తక్షణ ఫలితాలు లేవు`
                  : `No instant matches for "${query}"`}
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#FF385C] hover:underline"
              >
                {lang === "te" ? "పూర్తి జాబితాలో వెతకండి →" : "Search full directory →"}
              </button>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto divide-y divide-[#F0F0F0]">
              {/* Matching Categories */}
              {results.categories.length > 0 && (
                <div className="p-2.5">
                  <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#717171]">
                    {lang === "te" ? "సేవలు" : "Services"}
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {results.categories.map((cat) => {
                      const catText = pickBilingualText(lang, cat.nameEnglish, cat.nameTelugu);
                      return (
                        <Link
                          key={cat.slug}
                          href={
                            localityId
                              ? `/category/${cat.slug}?locality=${localityId}`
                              : `/category/${cat.slug}`
                          }
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1.5 bg-[#FFF1F3] hover:bg-[#FFE4E8] text-[#222222] border border-[#FFCCD5] px-3 py-1.5 rounded-full text-xs font-semibold transition-colors"
                        >
                          <span>{cat.icon}</span>
                          <span>{catText.primary}</span>
                          {cat.workerCount > 0 && (
                            <span className="text-[10px] font-bold text-[#FF385C]">
                              {cat.workerCount}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Matching Localities */}
              {results.localities.length > 0 && (
                <div className="p-2.5">
                  <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#717171]">
                    {lang === "te" ? "ప్రాంతాలు" : "Areas"}
                  </p>
                  <div className="flex flex-wrap gap-1.5 px-1">
                    {results.localities.map((loc) => (
                      <Link
                        key={loc.id}
                        href={`/search?q=${encodeURIComponent(loc.nameEnglish)}`}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 bg-[#F7F7F7] hover:bg-[#EBEBEB] text-[#222222] border border-[#EBEBEB] px-3 py-1.5 rounded-full text-xs font-semibold transition-colors"
                      >
                        <span>📍</span>
                        <span>{pickBilingualText(lang, loc.nameEnglish, loc.nameTelugu).primary}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Matching Workers */}
              {results.workers.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#717171]">
                    {lang === "te" ? "కార్మికులు" : "Workers"}
                  </p>
                  {results.workers.map((w) => {
                    const name = pickBilingualText(lang, w.fullName, w.fullNameTelugu);
                    const trade = w.categories?.[0]
                      ? pickBilingualText(lang, w.categories[0].nameEnglish, w.categories[0].nameTelugu).primary
                      : "";
                    return (
                      <Link
                        key={w.id}
                        href={`/worker/${w.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F7F7F7] transition-colors"
                      >
                        {w.profilePhotoUrl ? (
                          <Image
                            src={w.profilePhotoUrl}
                            alt={w.fullName}
                            width={36}
                            height={36}
                            unoptimized
                            className="w-9 h-9 rounded-full object-cover border border-[#FFCCD5] shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-[#FFF1F3] text-[#FF385C] font-bold text-sm flex items-center justify-center border border-[#FFCCD5] shrink-0">
                            {w.fullName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#222222] truncate">
                              {name.primary}
                            </span>
                            {w.mobileVerified && (
                              <span className="text-[10px] font-bold text-[#008A05] bg-[#ECFDF5] px-1.5 py-0.5 rounded-full shrink-0">
                                ✓
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#717171] truncate">
                            {[trade, w.locality?.nameEnglish].filter(Boolean).join(" • ")}
                          </p>
                        </div>
                        <span className="text-xs text-[#B0B0B0]">→</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

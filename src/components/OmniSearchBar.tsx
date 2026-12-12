"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { recordRecentWorker } from "@/lib/recentWorkers";
import {
  PublicCategorySummary,
  PublicLocalitySummary,
  PublicWorkerItem,
} from "@/lib/workerQueries";
import { IconCheck, IconClose, IconMic, IconPin, IconSearch } from "@/components/Icons";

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
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [results, setResults] = useState<SuggestResult>(EMPTY_RESULTS);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: unknown;
      webkitSpeechRecognition?: unknown;
    };
    setVoiceSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
  }, []);

  const handleVoiceSearch = () => {
    if (typeof window === "undefined" || listening) return;
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };
    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Recognition) return;

    try {
      const rec = new Recognition();
      rec.lang = lang === "te" ? "te-IN" : "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      setListening(true);

      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript?.trim() || "";
        if (spoken) {
          setQuery(spoken);
          setOpen(true);
          onQueryChange?.(spoken);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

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
    }, 150);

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
      ? "ఎలక్ట్రీషియన్, కూలి, డ్రైవర్, ప్లంబర్, ప్రాంతం..."
      : "Try electrician, current, kuli, driver, tap...";

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div
          className={
            variant === "hero"
              ? "bg-white rounded-2xl p-1.5 pl-4 shadow-[0_14px_34px_rgba(15,23,42,0.22)] flex items-center gap-2.5 border border-white/80 focus-within:ring-2 focus-within:ring-[#EA580C] transition-all"
              : "bg-white rounded-2xl p-1.5 pl-3.5 shadow-xs border border-[#E8E3DA] flex items-center gap-2 focus-within:ring-2 focus-within:ring-[#EA580C]/20 focus-within:border-[#EA580C] transition-all"
          }
        >
          <IconSearch
            className={`${variant === "hero" ? "w-5 h-5" : "w-4 h-4"} text-[#64748B] shrink-0`}
          />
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
            className={`w-full bg-transparent text-[#0F172A] placeholder-[#64748B] focus:outline-none ${
              variant === "hero" ? "text-sm font-medium" : "text-xs font-medium"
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
              className="w-7 h-7 rounded-xl bg-[#F3EFE8] hover:bg-[#E8E3DA] text-[#334155] flex items-center justify-center shrink-0 transition-colors"
            >
              <IconClose className="w-3.5 h-3.5" />
            </button>
          )}
          {voiceSupported && (
            <button
              type="button"
              onClick={handleVoiceSearch}
              aria-label={lang === "te" ? "వాయిస్ సెర్చ్" : "Voice search"}
              title={lang === "te" ? "మాట్లాడి వెతకండి" : "Speak trade or area"}
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                listening
                  ? "bg-[#FFF7ED] text-[#EA580C] ring-2 ring-[#EA580C] animate-pulse"
                  : "bg-[#FBF9F5] hover:bg-[#F3EFE8] text-[#0F172A] border border-[#E8E3DA]"
              }`}
            >
              <IconMic className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            className={`${
              variant === "hero"
                ? "bg-[#EA580C] hover:bg-[#C2410C] px-5 py-3"
                : "bg-[#0F172A] hover:bg-[#1E293B] px-4 py-2"
            } tap-spring text-white font-bold text-xs rounded-xl shrink-0 shadow-xs`}
          >
            {lang === "te" ? "వెతుకు" : "Search"}
          </button>
        </div>
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-[#E8E3DA] shadow-[0_18px_40px_rgba(15,23,42,0.18)] overflow-hidden z-50 text-left animate-modal-in">
          {loading && !hasMatches ? (
            <div className="p-4 space-y-2.5">
              <div className="skeleton h-4 w-1/3 rounded" />
              <div className="skeleton h-10 w-full rounded-xl" />
              <div className="skeleton h-10 w-full rounded-xl" />
            </div>
          ) : !hasMatches ? (
            <div className="p-4 text-center">
              <p className="text-xs font-semibold text-[#334155]">
                {lang === "te"
                  ? `"${query}" కోసం తక్షణ ఫలితాలు లేవు`
                  : `No instant matches for "${query}"`}
              </p>
              <button
                type="button"
                onClick={handleSubmit}
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline"
              >
                {lang === "te" ? "పూర్తి జాబితాలో వెతకండి →" : "Search full directory →"}
              </button>
            </div>
          ) : (
            <div className="max-h-80 overflow-y-auto divide-y divide-[#F3EFE8]">
              {results.categories.length > 0 && (
                <div className="p-3">
                  <p className="px-1.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    {lang === "te" ? "సేవలు" : "Services"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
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
                          className="inline-flex items-center gap-1.5 bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#0F172A] border border-[#FED7AA] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                        >
                          <span>{cat.icon}</span>
                          <span>{catText.primary}</span>
                          {cat.workerCount > 0 && (
                            <span className="text-[10px] font-extrabold text-[#EA580C]">
                              {cat.workerCount}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.localities.length > 0 && (
                <div className="p-3">
                  <p className="px-1.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    {lang === "te" ? "ప్రాంతాలు" : "Areas"}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {results.localities.map((loc) => (
                      <Link
                        key={loc.id}
                        href={`/search?locality=${encodeURIComponent(loc.id)}`}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1.5 bg-[#FBF9F5] hover:bg-[#F3EFE8] text-[#0F172A] border border-[#E8E3DA] px-3 py-1.5 rounded-xl text-xs font-bold transition-colors"
                      >
                        <IconPin className="w-3.5 h-3.5 text-[#EA580C]" />
                        <span>{pickBilingualText(lang, loc.nameEnglish, loc.nameTelugu).primary}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.workers.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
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
                        onClick={() => {
                          recordRecentWorker({
                            id: w.id,
                            slug: w.slug,
                            fullName: w.fullName,
                            fullNameTelugu: w.fullNameTelugu,
                            category: w.categories?.[0]?.nameEnglish || "Skilled Worker",
                            locality: w.locality?.nameEnglish || "Sircilla",
                            profilePhotoUrl: w.profilePhotoUrl,
                          });
                          setOpen(false);
                        }}
                        className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FBF9F5] transition-colors"
                      >
                        {w.profilePhotoUrl ? (
                          <Image
                            src={w.profilePhotoUrl}
                            alt={w.fullName}
                            width={36}
                            height={36}
                            unoptimized
                            className="w-9 h-9 rounded-xl object-cover border border-[#E8E3DA] shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-white font-bold text-sm flex items-center justify-center shrink-0">
                            {w.fullName.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#0F172A] truncate">
                              {name.primary}
                            </span>
                            {w.mobileVerified && (
                              <span className="w-4 h-4 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                                <IconCheck className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[#64748B] truncate">
                            {[trade, w.locality?.nameEnglish].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#EA580C]">→</span>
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

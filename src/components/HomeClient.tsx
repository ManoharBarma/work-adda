"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  pickBilingualText,
  useLanguageMode,
  useSelectedArea,
} from "@/lib/i18n";
import { isAllSircillaLocality } from "@/lib/locality";
import {
  PublicCategorySummary,
  PublicLocalitySummary,
  PublicWorkerItem,
} from "@/lib/workerQueries";
import LanguageToggle from "@/components/LanguageToggle";
import OmniSearchBar from "@/components/OmniSearchBar";
import QuickSearchChips from "@/components/QuickSearchChips";
import WorkerCard from "@/components/WorkerCard";

interface HomeClientProps {
  initialCategories: PublicCategorySummary[];
  localities: PublicLocalitySummary[];
  initialFeaturedWorkers: PublicWorkerItem[];
  initialTotalWorkers: number;
}

export default function HomeClient({
  initialCategories,
  localities,
  initialFeaturedWorkers,
  initialTotalWorkers,
}: HomeClientProps) {
  const [lang] = useLanguageMode();
  const [selectedAreaId, setSelectedAreaId] = useSelectedArea();
  const [areaOpen, setAreaOpen] = useState(false);

  const [categories, setCategories] = useState(initialCategories);
  const [featuredWorkers, setFeaturedWorkers] = useState(initialFeaturedWorkers);
  const [totalWorkers, setTotalWorkers] = useState(initialTotalWorkers);
  const [loadingArea, setLoadingArea] = useState(false);

  const areaRef = useRef<HTMLDivElement>(null);
  const didHydrateArea = useRef(false);

  // Close area popover on outside click / Escape
  useEffect(() => {
    if (!areaOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (areaRef.current && !areaRef.current.contains(e.target as Node)) {
        setAreaOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAreaOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [areaOpen]);

  // Clear stale stored locality if it no longer exists in DB
  useEffect(() => {
    if (selectedAreaId && !localities.some((l) => l.id === selectedAreaId)) {
      setSelectedAreaId("");
    }
  }, [selectedAreaId, localities, setSelectedAreaId]);

  // Dynamically refresh counts + featured workers when selectedAreaId changes
  useEffect(() => {
    // Skip initial fetch if default "" matches initial SSR data
    if (!didHydrateArea.current) {
      didHydrateArea.current = true;
      if (!selectedAreaId) return;
    }

    const controller = new AbortController();
    const syncArea = async () => {
      setLoadingArea(true);
      try {
        const params = new URLSearchParams({ mode: "home" });
        if (selectedAreaId) params.set("localityId", selectedAreaId);
        const res = await fetch(`/api/workers/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setCategories(data.categories || []);
          setFeaturedWorkers(data.featuredWorkers || []);
          setTotalWorkers(
            typeof data.totalApprovedWorkers === "number"
              ? data.totalApprovedWorkers
              : initialTotalWorkers
          );
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          // Keep existing data silently
        }
      } finally {
        setLoadingArea(false);
      }
    };

    syncArea();
    return () => controller.abort();
  }, [selectedAreaId, initialTotalWorkers]);

  const activeLocality = useMemo(
    () => localities.find((l) => l.id === selectedAreaId) || null,
    [localities, selectedAreaId]
  );

  const topCategories = useMemo(
    () => [...categories].sort((a, b) => b.workerCount - a.workerCount).slice(0, 6),
    [categories]
  );

  const activeAreaLabel = activeLocality
    ? pickBilingualText(lang, activeLocality.nameEnglish, activeLocality.nameTelugu).primary
    : lang === "te"
    ? "సిరిసిల్ల అంతటా"
    : "All Sircilla";

  return (
    <main className="min-h-screen bg-[#F7F7F7] pb-24">
      {/* Hero Header */}
      <div className="bg-gradient-to-b from-[#FF385C] via-[#FF385C] to-[#E00B41] text-white px-4 pt-5 pb-12 rounded-b-[2rem] shadow-md relative">
        <div className="absolute inset-0 overflow-hidden rounded-b-[2rem] pointer-events-none">
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute top-1/2 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl" />
        </div>

        <div className="relative z-10 max-w-lg mx-auto">
          {/* Top Utility Bar: Area Picker + Language Toggle */}
          <div className="flex items-center justify-between gap-2 mb-5">
            <div ref={areaRef} className="relative">
              <button
                type="button"
                onClick={() => setAreaOpen((prev) => !prev)}
                aria-expanded={areaOpen}
                className="inline-flex items-center gap-1.5 bg-black/20 hover:bg-black/30 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full border border-white/25 transition-all active:scale-95"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <span className="max-w-[130px] truncate">{activeAreaLabel}</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform ${areaOpen ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {areaOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white text-[#222222] rounded-2xl border border-[#EBEBEB] shadow-[0_12px_32px_rgba(0,0,0,0.2)] overflow-hidden z-50 animate-modal-in">
                  <div className="px-3.5 py-2.5 border-b border-[#F0F0F0] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#222222]">
                      {lang === "te" ? "మీ ప్రాంతం ఎంచుకోండి" : "Select Area in Sircilla"}
                    </span>
                    {selectedAreaId && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAreaId("");
                          setAreaOpen(false);
                        }}
                        className="text-[11px] font-bold text-[#FF385C] hover:underline"
                      >
                        {lang === "te" ? "అన్నీ" : "Reset"}
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto p-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAreaId("");
                        setAreaOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                        selectedAreaId === ""
                          ? "bg-[#FFF1F3] text-[#FF385C]"
                          : "hover:bg-[#F7F7F7] text-[#222222]"
                      }`}
                    >
                      <span>🌐 {lang === "te" ? "సిరిసిల్ల అంతటా" : "All Sircilla"}</span>
                      {selectedAreaId === "" && <span>✓</span>}
                    </button>

                    {localities
                      .filter((l) => !isAllSircillaLocality(l))
                      .map((loc) => {
                        const label = pickBilingualText(lang, loc.nameEnglish, loc.nameTelugu);
                        const active = selectedAreaId === loc.id;
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => {
                              setSelectedAreaId(loc.id);
                              setAreaOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                              active
                                ? "bg-[#FFF1F3] text-[#FF385C]"
                                : "hover:bg-[#F7F7F7] text-[#222222]"
                            }`}
                          >
                            <span className="truncate">
                              📍 {label.primary}
                              {label.secondary ? ` • ${label.secondary}` : ""}
                            </span>
                            {active && <span>✓</span>}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>

            <LanguageToggle variant="hero" />
          </div>

          {/* Logo + Title */}
          <div className="flex items-center gap-3.5 text-left mb-5">
            <div className="p-1 bg-white/20 backdrop-blur-md rounded-full shadow-lg shrink-0">
              <Image
                src="/logo.jpg"
                alt="Work Adda Logo"
                width={64}
                height={64}
                className="w-16 h-16 rounded-full border-2 border-white object-cover"
                priority
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  Work Adda
                </h1>
                <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/25">
                  {totalWorkers} {lang === "te" ? "మంది" : "Active"}
                </span>
              </div>
              <p className="text-white/95 text-xs leading-relaxed mt-0.5">
                {lang === "te"
                  ? "సిరిసిల్లలో నైపుణ్యం కలిగిన కార్మికులకు నేరుగా కాల్ చేయండి."
                  : "Call or WhatsApp local Sircilla workers directly. 0% fee."}
              </p>
              {lang === "both" && (
                <p className="text-white/80 text-[11px] leading-relaxed">
                  సిరిసిల్ల కార్మికులను నేరుగా సంప్రదించండి.
                </p>
              )}
            </div>
          </div>

          {/* Instant Bilingual + Tenglish Search Omnibar */}
          <OmniSearchBar localityId={selectedAreaId} variant="hero" />
        </div>
      </div>

      {/* Zero-Commission Trust Strip */}
      <div className="max-w-lg mx-auto px-4 -mt-4 relative z-20">
        <div className="bg-white rounded-2xl p-3 border border-[#EBEBEB] shadow-sm grid grid-cols-3 text-center">
          <div className="px-1">
            <span className="text-xs font-extrabold text-[#222222] block">
              {lang === "te" ? "100% ఉచితం" : "100% Free"}
            </span>
            {lang === "both" && (
              <span className="text-[10px] text-[#717171] block">ఉచిత సేవ</span>
            )}
          </div>
          <div className="px-1 border-x border-[#EBEBEB]">
            <span className="text-xs font-extrabold text-[#222222] block">
              {lang === "te" ? "నేరుగా కాల్" : "Direct Call"}
            </span>
            {lang === "both" && (
              <span className="text-[10px] text-[#717171] block">కాల్ / వాట్సాప్</span>
            )}
          </div>
          <div className="px-1">
            <span className="text-xs font-extrabold text-[#222222] block">
              {lang === "te" ? "నమ్మకమైనవారు" : "Local Verified"}
            </span>
            {lang === "both" && (
              <span className="text-[10px] text-[#717171] block">స్థానిక కార్మికులు</span>
            )}
          </div>
        </div>
      </div>

      {/* Quick Search Chips */}
      <QuickSearchChips categories={topCategories} localityId={selectedAreaId} />

      {/* Live Featured / Most Trusted Workers Rail */}
      {featuredWorkers.length > 0 && (
        <section className="max-w-lg mx-auto mt-6">
          <div className="px-4 flex items-center justify-between mb-2.5">
            <div>
              <h2 className="text-base font-bold text-[#222222] tracking-tight">
                {lang === "te" ? "ప్రముఖ స్థానిక కార్మికులు" : "Top Local Workers"}
              </h2>
              {selectedAreaId && (
                <p className="text-[11px] text-[#FF385C] font-semibold">
                  {activeAreaLabel}
                </p>
              )}
            </div>
            <Link
              href={selectedAreaId ? `/search?locality=${encodeURIComponent(selectedAreaId)}` : "/search"}
              className="text-xs font-bold text-[#FF385C] hover:underline"
            >
              {lang === "te" ? "అన్నీ చూడండి →" : "Explore all →"}
            </Link>
          </div>

          <div
            className={`px-4 flex gap-3 overflow-x-auto hide-scrollbar snap-x snap-mandatory pb-2 transition-opacity ${
              loadingArea ? "opacity-60" : "opacity-100"
            }`}
          >
            {featuredWorkers.map((worker) => (
              <div key={worker.id} className="w-[290px] shrink-0 snap-start">
                <WorkerCard worker={worker} showCategories />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Visual-First Services Grid (PhonePe Tile Archetype) */}
      <section className="px-4 mt-6 max-w-lg mx-auto">
        <div className="flex items-baseline justify-between mb-3 px-1">
          <div>
            <h2 className="text-base font-bold text-[#222222]">
              {lang === "te" ? "సేవలు ఎంచుకోండి" : "Explore Services"}
            </h2>
            {lang === "both" && (
              <p className="text-xs text-[#717171]">వర్గాలను బ్రౌజ్ చేయండి</p>
            )}
          </div>
          <span className="text-xs font-bold text-[#FF385C] bg-[#FFF1F3] px-2.5 py-1 rounded-full border border-[#FFCCD5]">
            {categories.length} {lang === "te" ? "వర్గాలు" : "Services"}
          </span>
        </div>

        <div
          className={`grid grid-cols-2 gap-3 sm:grid-cols-3 transition-opacity ${
            loadingArea ? "opacity-60" : "opacity-100"
          }`}
        >
          {categories.map((cat, index) => {
            const catText = pickBilingualText(lang, cat.nameEnglish, cat.nameTelugu);
            const href = selectedAreaId
              ? `/category/${cat.slug}?locality=${encodeURIComponent(selectedAreaId)}`
              : `/category/${cat.slug}`;

            return (
              <Link
                href={href}
                key={cat.slug}
                style={{ animationDelay: `${Math.min(index * 25, 250)}ms` }}
                className="animate-slide-up relative bg-white border border-[#EBEBEB] hover:border-[#FF385C]/40 p-4 rounded-2xl flex flex-col items-center text-center shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 active:scale-95 transition-all group"
              >
                {cat.workerCount > 0 && (
                  <span
                    aria-label={`${cat.workerCount} workers`}
                    className="absolute top-2.5 right-2.5 text-[10px] font-bold text-[#717171] bg-[#F7F7F7] group-hover:bg-[#FFF1F3] group-hover:text-[#FF385C] px-1.5 py-0.5 rounded-full border border-[#EBEBEB] group-hover:border-[#FFCCD5] transition-colors"
                  >
                    {cat.workerCount}
                  </span>
                )}
                <div className="w-12 h-12 rounded-2xl bg-[#FFF1F3] border border-[#FFCCD5]/70 flex items-center justify-center text-2xl mb-2.5 group-hover:scale-110 transition-transform duration-200">
                  {cat.icon}
                </div>
                <div className="font-bold text-[#222222] group-hover:text-[#FF385C] text-sm leading-tight transition-colors">
                  {catText.primary}
                </div>
                {catText.secondary && (
                  <div className="text-xs text-[#717171] mt-1 line-clamp-1 leading-relaxed">
                    {catText.secondary}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interpretive Worker Onboarding CTA */}
      <section className="px-4 mt-8 max-w-lg mx-auto">
        <div className="bg-gradient-to-br from-[#FFF1F3] via-white to-[#FFF5F6] border border-[#FFCCD5] p-5 rounded-2xl text-center shadow-sm">
          <span className="inline-flex items-center gap-1 bg-[#FF385C]/10 text-[#FF385C] px-3 py-1 rounded-full text-[11px] font-bold mb-2.5">
            ✨ {lang === "te" ? "0% కమిషన్ • ఉచిత నమోదు" : "Free Listing • 0% Commission"}
          </span>
          <h3 className="text-base font-bold text-[#222222]">
            {lang === "te" ? "మీరు నైపుణ్యం కలిగిన కార్మికులా?" : "Are you a skilled worker?"}
          </h3>
          {lang === "both" && (
            <p className="text-xs font-medium text-[#717171] mt-0.5">
              మీరు నైపుణ్యం కలిగిన కార్మికులా?
            </p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Link
              href="/register"
              className="h-11 bg-[#222222] hover:bg-black text-white rounded-xl font-bold text-xs flex items-center justify-center shadow-sm active:scale-[0.98] transition-all"
            >
              {lang === "te" ? "ఉచితంగా చేరండి" : "Join Free"}
            </Link>
            <Link
              href="/manage"
              className="h-11 bg-white hover:bg-[#F7F7F7] text-[#222222] border border-[#EBEBEB] rounded-xl font-bold text-xs flex items-center justify-center active:scale-[0.98] transition-all"
            >
              {lang === "te" ? "ప్రొఫైల్ మార్చండి" : "Manage Profile"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

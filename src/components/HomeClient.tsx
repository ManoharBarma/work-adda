"use client";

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
import {
  RecentWorkerEntry,
  getRecentWorkersEventName,
  readRecentWorkers,
} from "@/lib/recentWorkers";
import BrandLogo from "@/components/BrandLogo";
import LanguageToggle from "@/components/LanguageToggle";
import OmniSearchBar from "@/components/OmniSearchBar";
import QuickSearchChips from "@/components/QuickSearchChips";
import WorkerCard, { WorkerCardData } from "@/components/WorkerCard";
import WorkerPreviewSheet from "@/components/WorkerPreviewSheet";
import JobBriefSheet from "@/components/JobBriefSheet";
import ColonyPosterSheet from "@/components/ColonyPosterSheet";
import { SavedNavBadge } from "@/components/SaveWorkerButton";
import {
  IconBriefcase,
  IconCheck,
  IconChevronDown,
  IconDownload,
  IconPhone,
  IconPin,
  IconShieldCheck,
  IconSparkles,
} from "@/components/Icons";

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
  const [scrolled, setScrolled] = useState(false);

  const [categories, setCategories] = useState(initialCategories);
  const [featuredWorkers, setFeaturedWorkers] = useState(initialFeaturedWorkers);
  const [totalWorkers, setTotalWorkers] = useState(initialTotalWorkers);
  const [loadingArea, setLoadingArea] = useState(false);

  const [previewWorker, setPreviewWorker] = useState<WorkerCardData | null>(null);
  const [jobBriefOpen, setJobBriefOpen] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [recentWorkers, setRecentWorkers] = useState<RecentWorkerEntry[]>([]);

  const areaRef = useRef<HTMLDivElement>(null);
  const didHydrateArea = useRef(false);

  useEffect(() => {
    const syncRecent = () => setRecentWorkers(readRecentWorkers());
    syncRecent();
    const evt = getRecentWorkersEventName();
    window.addEventListener(evt, syncRecent);
    window.addEventListener("storage", syncRecent);
    return () => {
      window.removeEventListener(evt, syncRecent);
      window.removeEventListener("storage", syncRecent);
    };
  }, []);

  // Scroll listener for morphing sticky header
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 140);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    () => [...categories].sort((a, b) => b.workerCount - a.workerCount).slice(0, 7),
    [categories]
  );

  const activeAreaLabel = activeLocality
    ? pickBilingualText(lang, activeLocality.nameEnglish, activeLocality.nameTelugu).primary
    : lang === "te"
    ? "సిరిసిల్ల అంతటా"
    : "All Sircilla";

  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-28 md:pb-16">
      {/* Scroll-Triggered Frosted Sticky Bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
          scrolled
            ? "translate-y-0 opacity-100 bg-[#FBF9F5]/90 backdrop-blur-xl border-b border-[#E8E3DA] shadow-[0_4px_20px_rgba(15,23,42,0.06)]"
            : "-translate-y-full opacity-0 pointer-events-none"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="w-8 h-8 rounded-lg shrink-0" />
            <span className="font-extrabold text-sm text-[#0F172A] tracking-tight">
              Work Adda
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-[#EA580C] bg-[#FFF7ED] border border-[#FED7AA] px-2.5 py-0.5 rounded-full">
              <IconPin className="w-3 h-3" />
              <span>{activeAreaLabel}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setJobBriefOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA] px-3 py-1.5 rounded-full text-xs font-bold tap-spring"
            >
              <IconSparkles className="w-3.5 h-3.5" />
              <span>Quick Job Brief</span>
            </button>
            <div className="hidden md:block">
              <SavedNavBadge />
            </div>
            <Link
              href="/manage"
              className="hidden md:inline-flex items-center bg-[#0F172A] text-white px-3.5 py-1.5 rounded-full text-xs font-bold tap-spring"
            >
              Worker Portal
            </Link>
            <LanguageToggle variant="light" />
          </div>
        </div>
      </header>

      {/* Editorial Midnight Indigo Hero */}
      <section className="bg-[#0F172A] text-white relative">
        {/* Ambient Saffron & Slate Radial Glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[#EA580C]/20 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12 sm:pb-14 relative z-10">
          {/* Top Navigation Bar */}
          <div className="flex items-center justify-between gap-3 mb-7">
            <div className="flex items-center gap-3">
              <BrandLogo className="w-10 h-10 shrink-0 shadow-sm" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base tracking-tight text-white">
                    Work Adda
                  </span>
                  <span className="inline-flex items-center gap-1 bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {totalWorkers} Active
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 block">
                  Sircilla Craft &amp; Services
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <nav className="hidden md:flex items-center gap-1.5 mr-1 text-xs font-semibold text-slate-300">
                <Link href="/search" className="px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition">
                  Explore
                </Link>
                <Link href="/saved" className="px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition">
                  Saved
                </Link>
                <Link href="/register" className="px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition">
                  Join Free
                </Link>
                <Link href="/manage" className="px-3 py-1.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition">
                  Worker Portal
                </Link>
              </nav>
              <LanguageToggle variant="hero" />
            </div>
          </div>

          {/* Editorial Split Hero */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              {/* Area Selector Pill */}
              <div ref={areaRef} className="relative inline-block">
                <button
                  type="button"
                  onClick={() => setAreaOpen((prev) => !prev)}
                  aria-expanded={areaOpen}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 backdrop-blur-md text-white text-xs font-bold px-3.5 py-2 rounded-full border border-white/15 tap-spring"
                >
                  <IconPin className="w-3.5 h-3.5 text-[#FB923C] shrink-0" />
                  <span className="max-w-[180px] truncate">{activeAreaLabel}</span>
                  <IconChevronDown
                    className={`w-3.5 h-3.5 text-slate-300 transition-transform ${
                      areaOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {areaOpen && (
                  <div className="absolute left-0 mt-2 w-72 bg-white text-[#0F172A] rounded-2xl border border-[#E8E3DA] shadow-[0_18px_40px_rgba(15,23,42,0.28)] overflow-hidden z-50 animate-modal-in">
                    <div className="px-4 py-3 border-b border-[#F3EFE8] flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#0F172A]">
                        {lang === "te" ? "ప్రాంతం ఎంచుకోండి" : "Select Area in Sircilla"}
                      </span>
                      {selectedAreaId && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAreaId("");
                            setAreaOpen(false);
                          }}
                          className="text-[11px] font-bold text-[#EA580C] hover:underline"
                        >
                          Reset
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
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                          selectedAreaId === ""
                            ? "bg-[#FFF7ED] text-[#EA580C]"
                            : "hover:bg-[#FBF9F5] text-[#0F172A]"
                        }`}
                      >
                        <span>{lang === "te" ? "సిరిసిల్ల అంతటా" : "All Sircilla"}</span>
                        {selectedAreaId === "" && <IconCheck className="w-3.5 h-3.5" />}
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
                                  ? "bg-[#FFF7ED] text-[#EA580C] font-bold"
                                  : "hover:bg-[#FBF9F5] text-[#0F172A]"
                              }`}
                            >
                              <span className="truncate">
                                {label.primary}
                                {label.secondary ? ` · ${label.secondary}` : ""}
                              </span>
                              {active && <IconCheck className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white leading-[1.15]">
                  {lang === "te"
                    ? "సిరిసిల్లలో నమ్మకమైన కార్మికులు, ఒక్క ట్యాప్‌తో."
                    : "Trusted hands in Sircilla, one tap away."}
                </h1>
                {lang === "both" && (
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    సిరిసిల్లలో నైపుణ్యం కలిగిన కార్మికులకు నేరుగా కాల్ లేదా వాట్సాప్ చేయండి.
                  </p>
                )}
              </div>

              {/* Search Omnibar */}
              <OmniSearchBar localityId={selectedAreaId} variant="hero" />

              {/* Quick Job Brief & Area Poster Triggers */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setJobBriefOpen(true)}
                  className="inline-flex items-center gap-2 bg-[#EA580C]/20 hover:bg-[#EA580C]/30 text-[#FED7AA] border border-[#EA580C]/40 px-3.5 py-2 rounded-xl text-xs font-bold tap-spring"
                >
                  <IconSparkles className="w-3.5 h-3.5 text-[#FB923C]" />
                  <span>{lang === "te" ? "జాబ్ నోట్ తయారు చేయండి" : "Quick Job Brief"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPosterOpen(true)}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/15 px-3.5 py-2 rounded-xl text-xs font-bold tap-spring"
                >
                  <IconDownload className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{lang === "te" ? "కాలనీ పోస్టర్" : "Area Poster"}</span>
                </button>

                <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                  <IconShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>0% Commission</span>
                </span>
              </div>
            </div>

            {/* Desktop Feature Highlight Panel */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FB923C]">
                    Zero-Middleman Directory
                  </span>
                  <IconBriefcase className="w-4 h-4 text-slate-300" />
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                    <span className="text-xl font-extrabold text-white block">₹0</span>
                    <span className="text-[11px] text-slate-300">Booking Fee</span>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                    <span className="text-xl font-extrabold text-emerald-400 block">{totalWorkers}</span>
                    <span className="text-[11px] text-slate-300">Listed Locals</span>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-3">
                    <span className="text-xl font-extrabold text-[#FB923C] block">1-Tap</span>
                    <span className="text-[11px] text-slate-300">Call / WA</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-white">Are you a skilled worker?</p>
                    <p className="text-[11px] text-slate-400">List free with a 4-digit PIN.</p>
                  </div>
                  <Link
                    href="/register"
                    className="bg-white text-[#0F172A] hover:bg-[#FFF7ED] px-4 py-2 rounded-xl text-xs font-extrabold shrink-0 tap-spring"
                  >
                    Join Free →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Compact Value Bar */}
      <div className="lg:hidden max-w-6xl mx-auto px-4 -mt-5 relative z-20">
        <div className="bg-white rounded-2xl p-3 border border-[#E8E3DA] shadow-[0_6px_20px_rgba(15,23,42,0.06)] grid grid-cols-3 text-center">
          <div className="px-1">
            <span className="text-xs font-extrabold text-[#0F172A] block">
              {lang === "te" ? "100% ఉచితం" : "100% Free"}
            </span>
            <span className="text-[10px] text-[#64748B]">0% Fee</span>
          </div>
          <div className="px-1 border-x border-[#E8E3DA]">
            <span className="text-xs font-extrabold text-[#0F172A] flex items-center justify-center gap-1">
              <IconPhone className="w-3 h-3 text-[#EA580C]" />
              <span>{lang === "te" ? "నేరుగా కాల్" : "Direct Call"}</span>
            </span>
            <span className="text-[10px] text-[#64748B]">No Middleman</span>
          </div>
          <div className="px-1">
            <span className="text-xs font-extrabold text-[#059669] block">
              {totalWorkers} {lang === "te" ? "కార్మికులు" : "Locals"}
            </span>
            <span className="text-[10px] text-[#64748B]">Sircilla 505301</span>
          </div>
        </div>
      </div>

      {/* Popular Trade Chips */}
      <QuickSearchChips categories={topCategories} localityId={selectedAreaId} />

      {/* Recently Viewed Workers Strip */}
      {recentWorkers.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-2">
            {lang === "te" ? "ఇటీవల చూసినవారు" : "Recently Viewed"}
          </p>
          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-1">
            {recentWorkers.map((rw) => (
              <Link
                key={rw.id}
                href={`/worker/${rw.slug}`}
                className="shrink-0 inline-flex items-center gap-2.5 bg-white border border-[#E8E3DA] hover:border-[#EA580C] rounded-xl px-3 py-2 tap-spring shadow-xs"
              >
                <span className="w-7 h-7 rounded-lg bg-[#0F172A] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                  {rw.fullName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <span className="text-xs font-bold text-[#0F172A] block truncate max-w-[130px]">
                    {rw.fullName}
                  </span>
                  <span className="text-[10px] text-[#64748B] block truncate max-w-[130px]">
                    {rw.category} · {rw.locality}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Top Local Craftspeople Snap Carousel */}
      {featuredWorkers.length > 0 && (
        <section className="max-w-6xl mx-auto mt-8">
          <div className="px-4 sm:px-6 flex items-end justify-between mb-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight">
                {lang === "te" ? "ప్రముఖ స్థానిక కార్మికులు" : "Top Local Craftspeople"}
              </h2>
              <p className="text-xs text-[#64748B]">
                {selectedAreaId
                  ? `Showing workers serving ${activeAreaLabel}`
                  : "Verified & most contacted across Sircilla"}
              </p>
            </div>
            <Link
              href={selectedAreaId ? `/search?locality=${encodeURIComponent(selectedAreaId)}` : "/search"}
              className="text-xs font-extrabold text-[#EA580C] hover:underline shrink-0"
            >
              {lang === "te" ? "అన్నీ చూడండి →" : "Explore all →"}
            </Link>
          </div>

          <div
            className={`px-4 sm:px-6 flex gap-3.5 overflow-x-auto hide-scrollbar snap-x snap-mandatory pb-3 transition-opacity ${
              loadingArea ? "opacity-60" : "opacity-100"
            }`}
          >
            {featuredWorkers.map((worker) => (
              <div key={worker.id} className="w-[300px] sm:w-[320px] shrink-0 snap-start">
                <WorkerCard
                  worker={worker}
                  showCategories
                  onQuickPreview={setPreviewWorker}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Adaptive Bento Service Directory */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
        <div className="flex items-baseline justify-between mb-3.5">
          <div>
            <h2 className="text-lg font-extrabold text-[#0F172A] tracking-tight">
              {lang === "te" ? "సేవల వర్గాలు" : "Browse All Services"}
            </h2>
            {lang === "both" && (
              <p className="text-xs text-[#64748B]">మీకు కావలసిన సేవను ఎంచుకోండి</p>
            )}
          </div>
          <span className="text-xs font-bold text-[#0F172A] bg-[#F3EFE8] px-3 py-1 rounded-full border border-[#E8E3DA]">
            {categories.length} {lang === "te" ? "వర్గాలు" : "Trades"}
          </span>
        </div>

        <div
          className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 transition-opacity ${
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
                className="animate-slide-up relative bg-white border border-[#E8E3DA] hover:border-[#EA580C] p-4 rounded-2xl flex flex-col items-start justify-between min-h-[124px] shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 tap-spring group"
              >
                <div className="w-full flex items-start justify-between gap-2">
                  <div className="w-11 h-11 rounded-xl bg-[#FFF7ED] border border-[#FED7AA]/70 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-200">
                    {cat.icon}
                  </div>
                  {cat.workerCount > 0 && (
                    <span className="text-[11px] font-extrabold text-[#64748B] group-hover:text-[#EA580C] bg-[#FBF9F5] group-hover:bg-[#FFF7ED] px-2 py-0.5 rounded-full border border-[#E8E3DA] group-hover:border-[#FED7AA] transition-colors">
                      {cat.workerCount}
                    </span>
                  )}
                </div>

                <div className="mt-3 w-full">
                  <div className="font-extrabold text-[#0F172A] group-hover:text-[#EA580C] text-sm leading-tight transition-colors line-clamp-1">
                    {catText.primary}
                  </div>
                  {catText.secondary && (
                    <div className="text-xs text-[#64748B] mt-0.5 line-clamp-1 leading-relaxed">
                      {catText.secondary}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Worker Onboarding Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-10">
        <div className="bg-[#0F172A] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-[0_12px_32px_rgba(15,23,42,0.14)]">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FB923C]">
              <IconSparkles className="w-3.5 h-3.5" />
              <span>{lang === "te" ? "0% కమిషన్ • ఉచిత నమోదు" : "For Local Craftspeople · 0% Fee"}</span>
            </span>
            <h3 className="text-xl font-extrabold tracking-tight">
              {lang === "te" ? "మీరు నైపుణ్యం కలిగిన కార్మికులా?" : "Offer a skill in Sircilla?"}
            </h3>
            <p className="text-xs text-slate-300 max-w-md leading-relaxed">
              {lang === "te"
                ? "మీ ప్రొఫైల్ ఉచితంగా నమోదు చేసుకోండి. కస్టమర్లు మీకు నేరుగా కాల్ చేస్తారు."
                : "Create your free profile in 60 seconds with a 4-digit PIN and receive direct customer calls."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <Link
              href="/register"
              className="h-11 px-6 bg-[#EA580C] hover:bg-[#C2410C] text-white rounded-xl font-bold text-xs flex items-center justify-center tap-spring shadow-sm"
            >
              {lang === "te" ? "ఉచితంగా చేరండి" : "Register Free"}
            </Link>
            <Link
              href="/manage"
              className="h-11 px-5 bg-white/10 hover:bg-white/20 text-white border border-white/15 rounded-xl font-bold text-xs flex items-center justify-center tap-spring"
            >
              {lang === "te" ? "ప్రొఫైల్ మార్చండి" : "Worker Portal"}
            </Link>
          </div>
        </div>
      </section>

      {/* Drawers */}
      <WorkerPreviewSheet
        worker={previewWorker}
        onClose={() => setPreviewWorker(null)}
      />
      <JobBriefSheet
        open={jobBriefOpen}
        onClose={() => setJobBriefOpen(false)}
        categories={categories}
        localities={localities}
        initialLocalityId={selectedAreaId}
      />
      <ColonyPosterSheet
        open={posterOpen}
        onClose={() => setPosterOpen(false)}
        localityId={selectedAreaId || undefined}
        localityLabel={activeAreaLabel}
      />
    </main>
  );
}

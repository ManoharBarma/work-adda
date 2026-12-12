"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { sendTrackBeacon } from "@/lib/analyticsClient";
import { recordContactAttempt } from "@/lib/callFollowup";
import { cleanIndianPhone } from "@/lib/whatsapp";
import {
  PublicCategorySummary,
  PublicLocalitySummary,
  PublicWorkerItem,
} from "@/lib/workerQueries";
import {
  IconCheck,
  IconClose,
  IconPhone,
  IconSparkles,
  IconWhatsApp,
} from "@/components/Icons";

const QUICK_ISSUES: Record<string, string[]> = {
  electrician: ["Switchboard / MCB trip", "Fan / Light installation", "Motor / Inverter issue"],
  plumber: ["Tap / Pipe leak", "Motor / Tank fitting", "Bathroom blockage"],
  "ac-technician": ["AC not cooling", "AC general service", "Gas refill check"],
  "powerloom-mechanic": ["Dobby / Loom repair", "Motor / Belt adjustment"],
  carpenter: ["Door / Lock repair", "Cupboard / Furniture work"],
};

interface JobBriefSheetProps {
  open: boolean;
  onClose: () => void;
  categories: PublicCategorySummary[];
  localities: PublicLocalitySummary[];
  initialLocalityId?: string;
}

export default function JobBriefSheet({
  open,
  onClose,
  categories,
  localities,
  initialLocalityId = "",
}: JobBriefSheetProps) {
  const [lang] = useLanguageMode();
  const [closing, setClosing] = useState(false);
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug || "");
  const [localityId, setLocalityId] = useState(initialLocalityId);
  const [issueNote, setIssueNote] = useState("");
  const [workers, setWorkers] = useState<PublicWorkerItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLocalityId(initialLocalityId);
  }, [initialLocalityId]);

  useEffect(() => {
    if (!open || !categorySlug) return;
    const controller = new AbortController();
    const fetchMatches = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          mode: "quick_match",
          categorySlug,
        });
        if (localityId) params.set("localityId", localityId);
        const res = await fetch(`/api/workers/search?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setWorkers(data.workers || []);
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") setWorkers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
    return () => controller.abort();
  }, [open, categorySlug, localityId]);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 180);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const selectedCat = categories.find((c) => c.slug === categorySlug);
  const selectedLoc = localities.find((l) => l.id === localityId);
  const quickIssues = QUICK_ISSUES[categorySlug] || [
    "Urgent work today",
    "Need rate estimate",
    "Inspection visit needed",
  ];

  const buildJobWaUrl = (w: PublicWorkerItem) => {
    const cleanWa = cleanIndianPhone(w.whatsappPhone || w.phone);
    const trade = selectedCat?.nameEnglish || "work";
    const area = selectedLoc?.nameEnglish || "Sircilla";
    const details = issueNote.trim() || "Need assistance";
    const text =
      `Hi ${w.fullName}, found you on Work Adda Sircilla.\n` +
      `Service: ${trade}\nArea: ${area}\nNeed: ${details}\n` +
      `నమస్తే ${w.fullName} గారు, Work Adda సిరిసిల్ల ద్వారా మెసేజ్ చేస్తున్నాను. ${area} లో ${details} పని ఉంది. మీరు అందుబాటులో ఉన్నారా?`;
    return `https://wa.me/91${cleanWa}?text=${encodeURIComponent(text)}`;
  };

  return createPortal(
    <div
      className={`fixed inset-0 z-[120] bg-[#0F172A]/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 ${
        closing ? "animate-backdrop-out" : "animate-backdrop-in"
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick Job Brief"
        onMouseDown={(e) => e.stopPropagation()}
        className={`bg-white w-full sm:max-w-lg max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl border border-[#E8E3DA] shadow-2xl overflow-hidden ${
          closing ? "animate-sheet-out" : "animate-sheet-in"
        }`}
      >
        <div className="p-5 border-b border-[#E8E3DA] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center">
              <IconSparkles className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A]">
                {lang === "te" ? "త్వరిత జాబ్ నోట్" : "Quick Job Brief"}
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Describe your issue &amp; message matching locals in 1 tap
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-[#FBF9F5] border border-[#E8E3DA] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] tap-spring"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {/* Trade + Area Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                Service
              </label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full h-11 bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl px-3 text-xs font-bold text-[#0F172A] focus:outline-none focus:border-[#EA580C]"
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.icon} {pickBilingualText(lang, cat.nameEnglish, cat.nameTelugu).primary}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                Area in Sircilla
              </label>
              <select
                value={localityId}
                onChange={(e) => setLocalityId(e.target.value)}
                className="w-full h-11 bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl px-3 text-xs font-bold text-[#0F172A] focus:outline-none focus:border-[#EA580C]"
              >
                <option value="">All Sircilla</option>
                {localities.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {pickBilingualText(lang, loc.nameEnglish, loc.nameTelugu).primary}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Issue Chips + Input */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {quickIssues.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setIssueNote(chip)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border tap-spring ${
                    issueNote === chip
                      ? "bg-[#0F172A] text-white border-[#0F172A]"
                      : "bg-[#FBF9F5] text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
                  }`}
                >
                  {chip}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={issueNote}
              onChange={(e) => setIssueNote(e.target.value)}
              placeholder="Or type short work details (e.g. ceiling fan fitting)..."
              className="w-full h-11 bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl px-3.5 text-xs text-[#0F172A] placeholder-[#64748B] focus:outline-none focus:bg-white focus:border-[#EA580C]"
            />
          </div>

          {/* Matching Workers List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                Top Matches ({workers.length})
              </span>
              {selectedCat && (
                <Link
                  href={
                    localityId
                      ? `/category/${selectedCat.slug}?locality=${encodeURIComponent(localityId)}`
                      : `/category/${selectedCat.slug}`
                  }
                  onClick={handleClose}
                  className="text-xs font-bold text-[#EA580C] hover:underline"
                >
                  See full list →
                </Link>
              )}
            </div>

            {loading ? (
              <div className="space-y-2">
                <div className="skeleton h-16 w-full rounded-2xl" />
                <div className="skeleton h-16 w-full rounded-2xl" />
              </div>
            ) : workers.length === 0 ? (
              <div className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-2xl p-5 text-center text-xs text-[#64748B]">
                No matches in this specific area yet — switch area to &ldquo;All Sircilla&rdquo; above.
              </div>
            ) : (
              <div className="space-y-2">
                {workers.map((w) => (
                  <div
                    key={w.id}
                    className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-2xl p-3 flex items-center justify-between gap-2.5"
                  >
                    <Link
                      href={`/worker/${w.slug}`}
                      onClick={handleClose}
                      className="min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-[#0F172A] truncate">
                          {pickBilingualText(lang, w.fullName, w.fullNameTelugu).primary}
                        </span>
                        {w.mobileVerified && (
                          <span className="w-4 h-4 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
                            <IconCheck className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {w.experienceYears} yrs exp · {w.locality?.nameEnglish || "Sircilla"}
                      </p>
                    </Link>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <a
                        href={`tel:${cleanIndianPhone(w.phone)}`}
                        onClick={() => {
                          sendTrackBeacon(w.id, "CALL");
                          recordContactAttempt({
                            workerId: w.id,
                            workerName: w.fullName,
                            category: selectedCat?.nameEnglish,
                            categorySlug,
                            locality: selectedLoc?.nameEnglish,
                            channel: "CALL",
                          });
                        }}
                        aria-label={`Call ${w.fullName}`}
                        className="w-9 h-9 rounded-xl bg-[#0F172A] text-white flex items-center justify-center tap-spring"
                      >
                        <IconPhone className="w-4 h-4" />
                      </a>
                      <a
                        href={buildJobWaUrl(w)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          sendTrackBeacon(w.id, "WHATSAPP");
                          recordContactAttempt({
                            workerId: w.id,
                            workerName: w.fullName,
                            category: selectedCat?.nameEnglish,
                            categorySlug,
                            locality: selectedLoc?.nameEnglish,
                            channel: "WHATSAPP",
                          });
                        }}
                        className="h-9 px-3 rounded-xl bg-[#25D366] hover:bg-[#16A34A] text-white text-[11px] font-bold flex items-center gap-1.5 tap-spring"
                      >
                        <IconWhatsApp className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

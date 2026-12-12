"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { parseWorkerBio } from "@/lib/workerBio";
import { sendTrackBeacon } from "@/lib/analyticsClient";
import { recordContactAttempt } from "@/lib/callFollowup";
import { buildWorkerWhatsAppUrl, cleanIndianPhone, formatIndianPhone } from "@/lib/whatsapp";
import {
  IconCamera,
  IconCheck,
  IconClock,
  IconClose,
  IconFlame,
  IconPhone,
  IconPin,
  IconShieldCheck,
  IconWhatsApp,
} from "@/components/Icons";
import type { WorkerCardData } from "@/components/WorkerCard";

interface WorkerPreviewSheetProps {
  worker: WorkerCardData | null;
  onClose: () => void;
}

export default function WorkerPreviewSheet({ worker, onClose }: WorkerPreviewSheetProps) {
  const [lang] = useLanguageMode();
  const [closing, setClosing] = useState(false);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      onClose();
    }, 180);
  };

  useEffect(() => {
    if (!worker) return;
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
  }, [worker]);

  if (!worker || typeof document === "undefined") return null;

  const nameText = pickBilingualText(lang, worker.fullName, worker.fullNameTelugu);
  const { visitingCharge, availability, timings, cleanBio } = parseWorkerBio(worker.bio);
  const localityLabel = worker.locality
    ? pickBilingualText(lang, worker.locality.nameEnglish, worker.locality.nameTelugu).primary
    : "Sircilla";
  const categoryList = (worker.categories || [])
    .map((c) => pickBilingualText(lang, c.nameEnglish, c.nameTelugu).primary)
    .join(" · ");
  const cleanPhone = worker.phone ? cleanIndianPhone(worker.phone) : "";
  const waUrl = worker.phone
    ? buildWorkerWhatsAppUrl({
        phone: worker.phone,
        whatsappPhone: worker.whatsappPhone,
        workerName: worker.fullName,
        category: worker.categories?.[0]?.nameEnglish,
        locality: worker.locality?.nameEnglish,
      })
    : "";
  const inquiries = (worker.callClicks || 0) + (worker.whatsappClicks || 0);
  const photoCount = worker.workPhotos?.length || 0;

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
        aria-label={worker.fullName}
        onMouseDown={(e) => e.stopPropagation()}
        className={`bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-[#E8E3DA] shadow-2xl overflow-hidden ${
          closing ? "animate-sheet-out" : "animate-sheet-in"
        }`}
      >
        {/* Drag Handle (Mobile) */}
        <div className="sm:hidden flex justify-center pt-3">
          <div className="w-10 h-1 rounded-full bg-[#E8E3DA]" />
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              {worker.profilePhotoUrl ? (
                <Image
                  src={worker.profilePhotoUrl}
                  alt={worker.fullName}
                  width={56}
                  height={56}
                  unoptimized
                  className="w-14 h-14 rounded-2xl object-cover border border-[#E8E3DA] shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-[#0F172A] text-white font-extrabold text-xl flex items-center justify-center shrink-0">
                  {worker.fullName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold text-[#0F172A] truncate leading-tight">
                  {nameText.primary}
                </h3>
                {nameText.secondary && (
                  <p className="text-xs text-[#64748B] truncate leading-relaxed">
                    {nameText.secondary}
                  </p>
                )}
                {categoryList && (
                  <p className="text-xs font-bold text-[#EA580C] truncate mt-0.5">
                    {categoryList}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Close preview"
              className="w-9 h-9 rounded-full bg-[#FBF9F5] border border-[#E8E3DA] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] shrink-0 tap-spring"
            >
              <IconClose className="w-4 h-4" />
            </button>
          </div>

          {/* Trust & Traction Signals */}
          <div className="flex flex-wrap gap-1.5">
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                availability === "busy"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  availability === "busy" ? "bg-amber-500" : "bg-[#059669]"
                }`}
              />
              <span>{availability === "busy" ? "Busy Today" : "Available Today"}</span>
            </span>
            {worker.mobileVerified && (
              <span className="inline-flex items-center gap-1 bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-[11px] font-bold px-2.5 py-1 rounded-full">
                <IconCheck className="w-3 h-3" />
                <span>Verified</span>
              </span>
            )}
            {worker.communityVerified && (
              <span className="inline-flex items-center gap-1 bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] text-[11px] font-bold px-2.5 py-1 rounded-full">
                <IconShieldCheck className="w-3.5 h-3.5" />
                <span>Local Vouch</span>
              </span>
            )}
            {inquiries > 0 && (
              <span className="inline-flex items-center gap-1 bg-[#F3EFE8] text-[#0F172A] text-[11px] font-bold px-2.5 py-1 rounded-full">
                <IconFlame className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>{inquiries} Direct Contacts</span>
              </span>
            )}
            {photoCount > 0 && (
              <span className="inline-flex items-center gap-1 bg-[#F3EFE8] text-[#334155] text-[11px] font-bold px-2.5 py-1 rounded-full">
                <IconCamera className="w-3.5 h-3.5" />
                <span>{photoCount} Work Photos</span>
              </span>
            )}
          </div>

          {/* Key Facts Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl p-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                Experience
              </span>
              <span className="text-sm font-extrabold text-[#0F172A]">
                {worker.experienceYears} Yrs
              </span>
            </div>
            <div className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl p-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                Area
              </span>
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1 truncate mt-0.5">
                <IconPin className="w-3 h-3 text-[#EA580C] shrink-0" />
                <span className="truncate">{localityLabel}</span>
              </span>
            </div>
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#059669] block">
                Start Rate
              </span>
              <span className="text-xs font-extrabold text-[#059669] truncate block mt-0.5">
                {visitingCharge || "Ask directly"}
              </span>
            </div>
          </div>

          {/* Timings & Languages */}
          {(timings || (worker.languages && worker.languages.length > 0)) && (
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#334155]">
              {timings && (
                <span className="inline-flex items-center gap-1 bg-[#FBF9F5] border border-[#E8E3DA] px-2.5 py-1 rounded-lg">
                  <IconClock className="w-3 h-3 text-[#EA580C]" />
                  <span>{timings}</span>
                </span>
              )}
              {worker.languages && worker.languages.length > 0 && (
                <span className="bg-[#FBF9F5] border border-[#E8E3DA] px-2.5 py-1 rounded-lg">
                  {worker.languages.join(" · ")}
                </span>
              )}
            </div>
          )}

          {/* Bio */}
          {cleanBio && (
            <p className="text-xs text-[#334155] leading-relaxed bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl p-3 line-clamp-3">
              {cleanBio}
            </p>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-1">
            {cleanPhone && (
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`tel:${cleanPhone}`}
                  onClick={() => {
                    sendTrackBeacon(worker.id, "CALL");
                    recordContactAttempt({
                      workerId: worker.id,
                      workerName: worker.fullName,
                      category: worker.categories?.[0]?.nameEnglish,
                      categorySlug: worker.categories?.[0]?.slug,
                      locality: worker.locality?.nameEnglish,
                      channel: "CALL",
                    });
                  }}
                  className="h-11 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring shadow-sm"
                >
                  <IconPhone className="w-4 h-4 -translate-y-[0.5px]" />
                  <span>Call {formatIndianPhone(cleanPhone)}</span>
                </a>
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    sendTrackBeacon(worker.id, "WHATSAPP");
                    recordContactAttempt({
                      workerId: worker.id,
                      workerName: worker.fullName,
                      category: worker.categories?.[0]?.nameEnglish,
                      categorySlug: worker.categories?.[0]?.slug,
                      locality: worker.locality?.nameEnglish,
                      channel: "WHATSAPP",
                    });
                  }}
                  className="h-11 bg-[#25D366] hover:bg-[#16A34A] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring shadow-sm"
                >
                  <IconWhatsApp className="w-4 h-4 -translate-y-[0.5px]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            )}

            <Link
              href={`/worker/${worker.slug}`}
              onClick={handleClose}
              className="block w-full h-10 bg-[#F3EFE8] hover:bg-[#E8E3DA] text-[#0F172A] rounded-xl text-xs font-bold leading-10 text-center tap-spring"
            >
              Open Full Profile &amp; Work Photos →
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

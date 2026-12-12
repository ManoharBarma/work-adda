"use client";

import Image from "next/image";
import Link from "next/link";
import { isAllSircillaLocality } from "@/lib/locality";
import { parseWorkerBio } from "@/lib/workerBio";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { sendTrackBeacon } from "@/lib/analyticsClient";
import { buildWorkerWhatsAppUrl, cleanIndianPhone } from "@/lib/whatsapp";
import { recordRecentWorker } from "@/lib/recentWorkers";
import SaveWorkerButton from "@/components/SaveWorkerButton";
import {
  IconCamera,
  IconCheck,
  IconClock,
  IconEye,
  IconFlame,
  IconGlobe,
  IconPhone,
  IconPin,
  IconShieldCheck,
  IconWhatsApp,
} from "@/components/Icons";

export interface WorkerCardData {
  id: string;
  slug: string;
  fullName: string;
  fullNameTelugu?: string | null;
  phone?: string;
  whatsappPhone?: string | null;
  profilePhotoUrl?: string | null;
  bio?: string | null;
  languages?: string[];
  mobileVerified: boolean;
  communityVerified?: boolean;
  experienceYears: number;
  callClicks?: number;
  whatsappClicks?: number;
  locality?: {
    nameEnglish: string;
    nameTelugu: string;
  } | null;
  categories?: {
    nameEnglish: string;
    nameTelugu?: string;
  }[];
  skills?: {
    skill: {
      id: string;
      nameEnglish: string;
      nameTelugu: string;
    };
  }[];
  workPhotos?: { id: string }[];
}

interface WorkerCardProps {
  worker: WorkerCardData;
  showCategories?: boolean;
  compact?: boolean;
  onQuickPreview?: (worker: WorkerCardData) => void;
}

export default function WorkerCard({
  worker,
  showCategories = false,
  compact = false,
  onQuickPreview,
}: WorkerCardProps) {
  const [lang] = useLanguageMode();
  const { visitingCharge, availability, timings } = parseWorkerBio(worker.bio);

  const nameText = pickBilingualText(lang, worker.fullName, worker.fullNameTelugu);
  const localityText = worker.locality
    ? pickBilingualText(lang, worker.locality.nameEnglish, worker.locality.nameTelugu)
    : null;
  const categoryList = worker.categories
    ?.map((c) => pickBilingualText(lang, c.nameEnglish, c.nameTelugu).primary)
    .join(" · ");

  const photoCount = worker.workPhotos?.length || 0;
  const inquiryCount = (worker.callClicks || 0) + (worker.whatsappClicks || 0);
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

  const rememberWorker = () => {
    recordRecentWorker({
      id: worker.id,
      slug: worker.slug,
      fullName: worker.fullName,
      fullNameTelugu: worker.fullNameTelugu,
      category: worker.categories?.[0]?.nameEnglish || "Skilled Worker",
      locality: worker.locality?.nameEnglish || "Sircilla",
      profilePhotoUrl: worker.profilePhotoUrl,
    });
  };

  return (
    <article className="relative group bg-white border border-[#E8E3DA] hover:border-[#EA580C]/50 rounded-2xl shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] transition-all overflow-hidden flex flex-col justify-between">
      <SaveWorkerButton
        workerId={worker.id}
        className="absolute top-3.5 right-3.5 z-10 shadow-xs"
      />

      <Link
        href={`/worker/${worker.slug}`}
        onClick={rememberWorker}
        className="block p-4 active:bg-[#FBF9F5] transition-colors flex-1"
      >
        <div className="flex items-start gap-3.5">
          {worker.profilePhotoUrl ? (
            <Image
              src={worker.profilePhotoUrl}
              alt={worker.fullName}
              width={56}
              height={56}
              unoptimized
              className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-[#E8E3DA]"
            />
          ) : (
            <div className="w-14 h-14 bg-[#0F172A] text-white rounded-2xl flex items-center justify-center font-extrabold text-xl shrink-0">
              {worker.fullName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="flex-1 min-w-0 pr-10">
            <h3 className="text-base font-extrabold text-[#0F172A] group-hover:text-[#EA580C] transition-colors truncate leading-snug">
              {nameText.primary}
            </h3>
            {nameText.secondary && (
              <p className="text-xs font-medium text-[#64748B] truncate leading-relaxed">
                {nameText.secondary}
              </p>
            )}

            {showCategories && categoryList && (
              <p className="text-xs font-bold text-[#EA580C] mt-0.5 truncate">
                {categoryList}
              </p>
            )}

            {/* Trust, Availability & Demand Signals */}
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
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
                <span>
                  {availability === "busy"
                    ? lang === "te"
                      ? "బిజీ"
                      : "Busy Today"
                    : lang === "te"
                    ? "అందుబాటులో"
                    : "Available"}
                </span>
              </span>

              {worker.mobileVerified && (
                <span className="inline-flex items-center gap-1 bg-[#ECFDF5] text-[#059669] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                  <IconCheck className="w-2.5 h-2.5" />
                  <span>{lang === "te" ? "ధృవీకరణ" : "Verified"}</span>
                </span>
              )}
              {worker.communityVerified && (
                <span className="inline-flex items-center gap-1 bg-[#FFF7ED] text-[#EA580C] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#FED7AA]">
                  <IconShieldCheck className="w-3 h-3" />
                  <span>{lang === "te" ? "నమ్మకం" : "Trusted"}</span>
                </span>
              )}
              {inquiryCount >= 3 && (
                <span className="inline-flex items-center gap-1 bg-[#F3EFE8] text-[#0F172A] text-[10px] font-bold px-2 py-0.5 rounded-full">
                  <IconFlame className="w-3 h-3 text-[#EA580C]" />
                  <span>{inquiryCount}</span>
                </span>
              )}
              {photoCount > 0 && (
                <span className="inline-flex items-center gap-1 bg-[#FBF9F5] text-[#334155] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#E8E3DA]">
                  <IconCamera className="w-3 h-3" />
                  <span>{photoCount}</span>
                </span>
              )}
            </div>

            {/* Key Facts */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-bold text-[#0F172A] bg-[#FBF9F5] px-2.5 py-0.5 rounded-lg border border-[#E8E3DA]">
                {lang === "te"
                  ? `${worker.experienceYears} సం. అనుభవం`
                  : `${worker.experienceYears} Yrs Exp`}
              </span>
              {visitingCharge && (
                <span className="font-bold text-[#059669] bg-[#ECFDF5] px-2.5 py-0.5 rounded-lg border border-[#A7F3D0]">
                  {visitingCharge}
                </span>
              )}
              {timings && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#64748B] bg-[#FBF9F5] px-2 py-0.5 rounded-lg border border-[#E8E3DA] text-[11px]">
                  <IconClock className="w-3 h-3 text-[#EA580C]" />
                  <span>{timings}</span>
                </span>
              )}
            </div>

            {localityText && (
              <p className="text-xs text-[#64748B] flex items-center gap-1.5 mt-2 leading-relaxed">
                {isAllSircillaLocality(worker.locality) ? (
                  <span className="inline-flex items-center gap-1 text-[#0F172A] font-semibold text-[11px]">
                    <IconGlobe className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                    <span>{localityText.primary}</span>
                  </span>
                ) : (
                  <>
                    <IconPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                    <span className="truncate">
                      {localityText.primary}
                      {localityText.secondary ? ` (${localityText.secondary})` : ""}
                    </span>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </Link>

      {/* Action Footer */}
      {!compact && cleanPhone && (
        <div className="px-4 pb-3.5 pt-2.5 border-t border-[#F3EFE8] flex items-center gap-2 bg-[#FBF9F5]/60">
          <a
            href={`tel:${cleanPhone}`}
            onClick={() => sendTrackBeacon(worker.id, "CALL")}
            className="flex-1 h-10 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
          >
            <IconPhone className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === "te" ? "కాల్" : "Call"}</span>
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sendTrackBeacon(worker.id, "WHATSAPP")}
            className="flex-1 h-10 bg-[#25D366] hover:bg-[#16A34A] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
          >
            <IconWhatsApp className="w-3.5 h-3.5 shrink-0" />
            <span>{lang === "te" ? "వాట్సాప్" : "WhatsApp"}</span>
          </a>

          {onQuickPreview && (
            <button
              type="button"
              onClick={() => {
                rememberWorker();
                onQuickPreview(worker);
              }}
              aria-label={`Quick preview ${worker.fullName}`}
              title="Quick view"
              className="w-10 h-10 bg-white hover:bg-[#F3EFE8] text-[#0F172A] border border-[#E8E3DA] rounded-xl flex items-center justify-center shrink-0 tap-spring"
            >
              <IconEye className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </article>
  );
}

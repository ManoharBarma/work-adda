"use client";

import Image from "next/image";
import Link from "next/link";
import { isAllSircillaLocality } from "@/lib/locality";
import { parseWorkerBio } from "@/lib/workerBio";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { sendTrackBeacon } from "@/lib/analyticsClient";
import { buildWorkerWhatsAppUrl, cleanIndianPhone } from "@/lib/whatsapp";
import { recordRecentWorker } from "@/lib/recentWorkers";
import { recordContactAttempt } from "@/lib/callFollowup";
import SaveWorkerButton from "@/components/SaveWorkerButton";
import {
  IconCamera,
  IconCheck,
  IconClock,
  IconEye,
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
  localityId?: string;
  locality?: {
    id?: string;
    nameEnglish: string;
    nameTelugu: string;
  } | null;
  categories?: {
    slug?: string;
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
  const { visitingCharge, availability, timings, vouchNote } = parseWorkerBio(worker.bio);

  const nameText = pickBilingualText(lang, worker.fullName, worker.fullNameTelugu);
  const localityText = worker.locality
    ? pickBilingualText(lang, worker.locality.nameEnglish, worker.locality.nameTelugu)
    : null;
  const categoryList = worker.categories
    ?.map((c) => pickBilingualText(lang, c.nameEnglish, c.nameTelugu).primary)
    .join(" · ");

  const photoCount = worker.workPhotos?.length || 0;
  const cleanPhone = worker.phone ? cleanIndianPhone(worker.phone) : "";
  const primaryCategory = worker.categories?.[0];
  const waUrl = worker.phone
    ? buildWorkerWhatsAppUrl({
        phone: worker.phone,
        whatsappPhone: worker.whatsappPhone,
        workerName: worker.fullName,
        category: primaryCategory?.nameEnglish,
        locality: worker.locality?.nameEnglish,
      })
    : "";

  const rememberWorker = () => {
    recordRecentWorker({
      id: worker.id,
      slug: worker.slug,
      fullName: worker.fullName,
      fullNameTelugu: worker.fullNameTelugu,
      category: primaryCategory?.nameEnglish || "Skilled Worker",
      locality: worker.locality?.nameEnglish || "Sircilla",
      profilePhotoUrl: worker.profilePhotoUrl,
    });
  };

  const trackContact = (channel: "CALL" | "WHATSAPP") => {
    sendTrackBeacon(worker.id, channel);
    recordContactAttempt({
      workerId: worker.id,
      workerName: worker.fullName,
      category: primaryCategory?.nameEnglish,
      categorySlug: primaryCategory?.slug,
      locality: worker.locality?.nameEnglish,
      localityId: worker.localityId || worker.locality?.id,
      channel,
    });
  };

  return (
    <article className="relative group bg-white border border-[#E8E3DA] hover:border-[#EA580C]/50 rounded-3xl shadow-[0_2px_10px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] transition-all overflow-hidden flex flex-col justify-between">
      <SaveWorkerButton
        workerId={worker.id}
        className="absolute top-4 right-4 z-10 shadow-xs"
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

          {/* Single-Axis Left Alignment Anchor */}
          <div className="flex-1 min-w-0 pr-10 space-y-1.5">
            <div>
              <h3 className="text-base font-extrabold text-[#0F172A] group-hover:text-[#EA580C] transition-colors truncate leading-snug">
                {nameText.primary}
              </h3>
              {nameText.secondary && (
                <p className="text-xs font-medium text-[#64748B] truncate leading-snug">
                  {nameText.secondary}
                </p>
              )}
              {showCategories && categoryList && (
                <p className="text-xs font-bold text-[#EA580C] mt-0.5 truncate leading-snug">
                  {categoryList}
                </p>
              )}
            </div>

            {/* Subtractive Status & Verification Line (No Pill Clutter) */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold">
              <span
                className={`inline-flex items-center gap-1.5 ${
                  availability === "busy" ? "text-amber-700" : "text-[#059669]"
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
                <span className="inline-flex items-center gap-1 text-[#059669]">
                  <IconCheck className="w-3 h-3 -translate-y-[0.5px]" />
                  <span>{lang === "te" ? "ధృవీకరణ" : "Verified"}</span>
                </span>
              )}

              {worker.communityVerified && (
                <span className="inline-flex items-center gap-1 text-[#EA580C]">
                  <IconShieldCheck className="w-3 h-3 -translate-y-[0.5px]" />
                  <span>{lang === "te" ? "నమ్మకం" : "Trusted"}</span>
                </span>
              )}
            </div>

            {/* Clean Scannable Facts Row */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#334155]">
              <span className="font-bold text-[#0F172A]">
                {lang === "te"
                  ? `${worker.experienceYears} సం. అనుభవం`
                  : `${worker.experienceYears} Yrs Exp`}
              </span>
              {visitingCharge && (
                <>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="font-bold text-[#059669]">{visitingCharge}</span>
                </>
              )}
              {timings && (
                <>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B]">
                    <IconClock className="w-3 h-3 text-[#EA580C] -translate-y-[0.5px]" />
                    <span>{timings}</span>
                  </span>
                </>
              )}
              {photoCount > 0 && (
                <>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B]">
                    <IconCamera className="w-3 h-3 -translate-y-[0.5px]" />
                    <span>{photoCount}</span>
                  </span>
                </>
              )}
            </div>

            {localityText && (
              <p className="text-xs text-[#64748B] flex items-center gap-1.5 leading-snug">
                {isAllSircillaLocality(worker.locality) ? (
                  <span className="inline-flex items-center gap-1 text-[#0F172A] font-semibold text-[11px]">
                    <IconGlobe className="w-3.5 h-3.5 text-[#EA580C] shrink-0 -translate-y-[0.5px]" />
                    <span>{localityText.primary}</span>
                  </span>
                ) : (
                  <>
                    <IconPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0 -translate-y-[0.5px]" />
                    <span className="truncate">
                      {localityText.primary}
                      {localityText.secondary ? ` (${localityText.secondary})` : ""}
                    </span>
                  </>
                )}
              </p>
            )}
            {vouchNote && (
              <p className="text-[11px] font-semibold text-[#0F172A] truncate leading-snug">
                <span className={worker.communityVerified ? "text-[#059669]" : "text-[#64748B]"}>
                  {worker.communityVerified ? "Vouched: " : "Local Ref: "}
                </span>
                <span>{vouchNote}</span>
              </p>
            )}
          </div>
        </div>
      </Link>

      {/* Action Footer */}
      {!compact && cleanPhone && (
        <div className="px-4 pb-4 pt-2.5 border-t border-[#F3EFE8] flex items-center gap-2 bg-[#FBF9F5]/60">
          <a
            href={`tel:${cleanPhone}`}
            onClick={() => trackContact("CALL")}
            className="flex-1 h-10 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
          >
            <IconPhone className="w-3.5 h-3.5 shrink-0 -translate-y-[0.5px]" />
            <span>{lang === "te" ? "కాల్" : "Call"}</span>
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackContact("WHATSAPP")}
            className="flex-1 h-10 bg-[#25D366] hover:bg-[#16A34A] text-white rounded-2xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
          >
            <IconWhatsApp className="w-3.5 h-3.5 shrink-0 -translate-y-[0.5px]" />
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
              className="w-10 h-10 bg-white hover:bg-[#F3EFE8] text-[#0F172A] border border-[#E8E3DA] rounded-2xl flex items-center justify-center shrink-0 tap-spring"
            >
              <IconEye className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </article>
  );
}

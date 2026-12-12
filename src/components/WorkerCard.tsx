"use client";

import Image from "next/image";
import Link from "next/link";
import { isAllSircillaLocality } from "@/lib/locality";
import { parseWorkerBio } from "@/lib/workerBio";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import { sendTrackBeacon } from "@/lib/analyticsClient";
import { buildWorkerWhatsAppUrl, cleanIndianPhone } from "@/lib/whatsapp";
import SaveWorkerButton from "@/components/SaveWorkerButton";

export interface WorkerCardData {
  id: string;
  slug: string;
  fullName: string;
  fullNameTelugu?: string | null;
  phone?: string;
  whatsappPhone?: string | null;
  profilePhotoUrl?: string | null;
  bio?: string | null;
  mobileVerified: boolean;
  communityVerified?: boolean;
  experienceYears: number;
  locality?: {
    nameEnglish: string;
    nameTelugu: string;
  } | null;
  categories?: {
    nameEnglish: string;
    nameTelugu?: string;
  }[];
  workPhotos?: { id: string }[];
}

interface WorkerCardProps {
  worker: WorkerCardData;
  showCategories?: boolean;
  compact?: boolean;
}

export default function WorkerCard({
  worker,
  showCategories = false,
  compact = false,
}: WorkerCardProps) {
  const [lang] = useLanguageMode();
  const { visitingCharge } = parseWorkerBio(worker.bio);

  const nameText = pickBilingualText(lang, worker.fullName, worker.fullNameTelugu);
  const localityText = worker.locality
    ? pickBilingualText(lang, worker.locality.nameEnglish, worker.locality.nameTelugu)
    : null;
  const categoryList = worker.categories
    ?.map((c) => pickBilingualText(lang, c.nameEnglish, c.nameTelugu).primary)
    .join(", ");

  const photoCount = worker.workPhotos?.length || 0;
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

  return (
    <div className="relative group bg-white border border-[#EBEBEB] hover:border-[#FF385C]/40 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.08)] transition-all overflow-hidden">
      <SaveWorkerButton
        workerId={worker.id}
        className="absolute top-3 right-3 z-10 shadow-xs"
      />

      <Link href={`/worker/${worker.slug}`} className="block p-4 active:bg-[#FAFAFA] transition-colors">
        <div className="flex items-start gap-3.5">
          {/* Worker Avatar */}
          {worker.profilePhotoUrl ? (
            <Image
              src={worker.profilePhotoUrl}
              alt={worker.fullName}
              width={56}
              height={56}
              unoptimized
              className="w-14 h-14 rounded-full object-cover shrink-0 border border-[#FFCCD5] shadow-xs"
            />
          ) : (
            <div className="w-14 h-14 bg-gradient-to-br from-[#FFF1F3] to-[#FFE4E8] text-[#FF385C] rounded-full flex items-center justify-center font-bold text-xl shrink-0 border border-[#FFCCD5] shadow-xs">
              {worker.fullName.charAt(0).toUpperCase()}
            </div>
          )}

          {/* Single-Axis Content Column */}
          <div className="flex-1 min-w-0 pr-10">
            <h3 className="text-base font-bold text-[#222222] group-hover:text-[#FF385C] transition-colors truncate leading-snug">
              {nameText.primary}
            </h3>
            {nameText.secondary && (
              <p className="text-xs font-medium text-[#717171] truncate leading-relaxed">
                {nameText.secondary}
              </p>
            )}

            {/* Trust Badges */}
            {(worker.mobileVerified || worker.communityVerified || photoCount > 0) && (
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                {worker.mobileVerified && (
                  <span className="inline-flex items-center gap-1 bg-[#ECFDF5] text-[#008A05] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#A7F3D0]">
                    ✓ {lang === "te" ? "ధృవీకరించబడింది" : "Verified"}
                  </span>
                )}
                {worker.communityVerified && (
                  <span className="inline-flex items-center gap-1 bg-[#FFF1F3] text-[#FF385C] text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#FFCCD5]">
                    ★ {lang === "te" ? "స్థానిక నమ్మకం" : "Trusted"}
                  </span>
                )}
                {photoCount > 0 && (
                  <span className="inline-flex items-center gap-1 bg-[#F7F7F7] text-[#484848] text-[10px] font-semibold px-2 py-0.5 rounded-full border border-[#EBEBEB]">
                    🖼️ {photoCount}
                  </span>
                )}
              </div>
            )}

            {showCategories && categoryList && (
              <p className="text-xs font-semibold text-[#FF385C] mt-1.5 truncate">
                {categoryList}
              </p>
            )}

            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-[#484848]">
              <span className="font-semibold text-[#222222] bg-[#F7F7F7] px-2 py-0.5 rounded-lg border border-[#EBEBEB]">
                {lang === "te"
                  ? `${worker.experienceYears} సం. అనుభవం`
                  : `${worker.experienceYears} Yrs Exp`}
              </span>
              {visitingCharge && (
                <span className="font-semibold text-[#008A05] bg-[#ECFDF5] px-2 py-0.5 rounded-lg border border-[#A7F3D0]">
                  {visitingCharge}
                </span>
              )}
            </div>

            {localityText && (
              <p className="text-xs text-[#717171] flex items-center gap-1 mt-2 leading-relaxed">
                {isAllSircillaLocality(worker.locality) ? (
                  <span className="inline-flex items-center gap-1 bg-[#F7F7F7] text-[#222222] border border-[#EBEBEB] px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                    🌐 {localityText.primary}
                  </span>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5 text-[#FF385C] shrink-0 -translate-y-[0.5px]" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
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

      {/* 1-Tap Direct Call & WhatsApp Action Strip */}
      {!compact && cleanPhone && (
        <div className="px-4 pb-3.5 pt-2.5 border-t border-[#F0F0F0] flex items-center gap-2">
          <a
            href={`tel:${cleanPhone}`}
            onClick={() => sendTrackBeacon(worker.id, "CALL")}
            className="flex-1 h-10 bg-[#222222] hover:bg-black active:scale-[0.98] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
          >
            <svg className="w-3.5 h-3.5 shrink-0 -translate-y-[0.5px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span>{lang === "te" ? "కాల్" : "Call"}</span>
          </a>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sendTrackBeacon(worker.id, "WHATSAPP")}
            className="flex-1 h-10 bg-[#25D366] hover:bg-[#20BA5A] active:scale-[0.98] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
          >
            <svg className="w-3.5 h-3.5 shrink-0 -translate-y-[0.5px]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.964 9.964 0 001.333 4.976L2 22l5.187-1.359a9.922 9.922 0 004.825 1.246h.004c5.505 0 9.988-4.478 9.989-9.984 0-2.67-1.04-5.18-2.926-7.068A9.938 9.938 0 0012.012 2zm0 18.272h-.003a8.28 8.28 0 01-4.225-1.15l-.303-.18-3.14.823.84-3.06-.197-.314A8.3 8.3 0 013.715 11.98c.002-4.577 3.73-8.305 8.306-8.305 2.217 0 4.3.865 5.867 2.434a8.27 8.27 0 012.428 5.875c-.001 4.577-3.729 8.304-8.304 8.304z" />
            </svg>
            <span>{lang === "te" ? "వాట్సాప్" : "WhatsApp"}</span>
          </a>
        </div>
      )}
    </div>
  );
}

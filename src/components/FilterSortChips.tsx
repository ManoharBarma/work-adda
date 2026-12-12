"use client";

import { useLanguageMode } from "@/lib/i18n";
import { WorkerSortOption } from "@/lib/workerQueries";

interface FilterSortChipsProps {
  sortBy: WorkerSortOption;
  onSortChange: (sort: WorkerSortOption) => void;
  verifiedOnly: boolean;
  onToggleVerified: () => void;
  photosOnly: boolean;
  onTogglePhotos: () => void;
  showAreaSort?: boolean;
}

const SORT_OPTIONS: {
  id: WorkerSortOption;
  en: string;
  te: string;
  requiresArea?: boolean;
}[] = [
  { id: "recommended", en: "Top Match", te: "ఉత్తమమైనవి" },
  { id: "area", en: "Area First", te: "ప్రాంతం ముందు", requiresArea: true },
  { id: "experienced", en: "Most Exp", te: "ఎక్కువ అనుభవం" },
  { id: "contacted", en: "Most Contacted", te: "ఎక్కువ కాల్స్" },
];

export default function FilterSortChips({
  sortBy,
  onSortChange,
  verifiedOnly,
  onToggleVerified,
  photosOnly,
  onTogglePhotos,
  showAreaSort = false,
}: FilterSortChipsProps) {
  const [lang] = useLanguageMode();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
      {/* Quick Trust & Photo Toggles */}
      <button
        type="button"
        onClick={onToggleVerified}
        aria-pressed={verifiedOnly}
        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all active:scale-95 ${
          verifiedOnly
            ? "bg-[#ECFDF5] text-[#008A05] border-[#A7F3D0] shadow-xs"
            : "bg-white text-[#484848] border-[#EBEBEB] hover:border-[#222222]"
        }`}
      >
        <span>✓</span>
        <span>{lang === "te" ? "ధృవీకరించినవి" : "Verified"}</span>
      </button>

      <button
        type="button"
        onClick={onTogglePhotos}
        aria-pressed={photosOnly}
        className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all active:scale-95 ${
          photosOnly
            ? "bg-[#FFF1F3] text-[#FF385C] border-[#FFCCD5] shadow-xs"
            : "bg-white text-[#484848] border-[#EBEBEB] hover:border-[#222222]"
        }`}
      >
        <span>🖼️</span>
        <span>{lang === "te" ? "ఫోటోలు ఉన్నవి" : "With Photos"}</span>
      </button>

      <div className="h-4 w-px bg-[#EBEBEB] shrink-0 mx-0.5" />

      {/* Sort Pills */}
      {SORT_OPTIONS.filter((opt) => !opt.requiresArea || showAreaSort).map((opt) => {
        const active = sortBy === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSortChange(opt.id)}
            aria-pressed={active}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all active:scale-95 whitespace-nowrap ${
              active
                ? "bg-[#222222] text-white border-[#222222] shadow-xs"
                : "bg-white text-[#717171] border-[#EBEBEB] hover:text-[#222222]"
            }`}
          >
            {lang === "te" ? opt.te : opt.en}
          </button>
        );
      })}
    </div>
  );
}

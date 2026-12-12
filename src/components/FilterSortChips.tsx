"use client";

import { useLanguageMode } from "@/lib/i18n";
import { WorkerSortOption } from "@/lib/workerQueries";
import { IconCamera, IconCheck } from "@/components/Icons";

interface FilterSortChipsProps {
  sortBy: WorkerSortOption;
  onSortChange: (sort: WorkerSortOption) => void;
  availableOnly?: boolean;
  onToggleAvailable?: () => void;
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
  availableOnly = false,
  onToggleAvailable,
  verifiedOnly,
  onToggleVerified,
  photosOnly,
  onTogglePhotos,
  showAreaSort = false,
}: FilterSortChipsProps) {
  const [lang] = useLanguageMode();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar pb-1">
      {onToggleAvailable && (
        <button
          type="button"
          onClick={onToggleAvailable}
          aria-pressed={availableOnly}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border tap-spring ${
            availableOnly
              ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0] shadow-xs"
              : "bg-white text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              availableOnly ? "bg-[#059669]" : "bg-[#10B981]"
            }`}
          />
          <span>{lang === "te" ? "ఈరోజు అందుబాటులో" : "Available Today"}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onToggleVerified}
        aria-pressed={verifiedOnly}
        className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border tap-spring ${
          verifiedOnly
            ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0] shadow-xs"
            : "bg-white text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
        }`}
      >
        <IconCheck className="w-3.5 h-3.5" />
        <span>{lang === "te" ? "ధృవీకరించినవి" : "Verified"}</span>
      </button>

      <button
        type="button"
        onClick={onTogglePhotos}
        aria-pressed={photosOnly}
        className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border tap-spring ${
          photosOnly
            ? "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA] shadow-xs"
            : "bg-white text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
        }`}
      >
        <IconCamera className="w-3.5 h-3.5" />
        <span>{lang === "te" ? "ఫోటోలు ఉన్నవి" : "With Photos"}</span>
      </button>

      <div className="h-4 w-px bg-[#E8E3DA] shrink-0 mx-0.5" />

      {SORT_OPTIONS.filter((opt) => !opt.requiresArea || showAreaSort).map((opt) => {
        const active = sortBy === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSortChange(opt.id)}
            aria-pressed={active}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold border tap-spring whitespace-nowrap ${
              active
                ? "bg-[#0F172A] text-white border-[#0F172A] shadow-xs"
                : "bg-white text-[#64748B] border-[#E8E3DA] hover:text-[#0F172A]"
            }`}
          >
            {lang === "te" ? opt.te : opt.en}
          </button>
        );
      })}
    </div>
  );
}

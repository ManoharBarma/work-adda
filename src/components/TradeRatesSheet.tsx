"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useLanguageMode } from "@/lib/i18n";
import { getTypicalRatesForCategory } from "@/lib/typicalRates";
import { IconClose, IconInfo } from "@/components/Icons";

interface TradeRatesSheetProps {
  open: boolean;
  onClose: () => void;
  categorySlug: string;
  categoryName: string;
  categoryTelugu: string;
  categoryIcon: string;
}

export default function TradeRatesSheet({
  open,
  onClose,
  categorySlug,
  categoryName,
  categoryTelugu,
  categoryIcon,
}: TradeRatesSheetProps) {
  const [lang] = useLanguageMode();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const rows = getTypicalRatesForCategory(categorySlug);

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Typical Sircilla rates for ${categoryName}`}
    >
      <div
        className="w-full sm:max-w-md bg-[#FBF9F5] rounded-t-3xl sm:rounded-3xl border border-[#E8E3DA] shadow-[0_24px_60px_rgba(15,23,42,0.3)] overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0F172A] px-5 py-4 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl shrink-0">
              {categoryIcon}
            </span>
            <div className="min-w-0">
              <h2 className="text-sm font-extrabold tracking-tight truncate">
                {lang === "te"
                  ? `${categoryTelugu} — సాధారణ ధరలు`
                  : `Typical Sircilla Rates · ${categoryName}`}
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                {lang === "te" ? "కాల్ చేసే ముందు అంచనా" : "Quick reference before you call"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 shrink-0 tap-spring"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="bg-white border border-[#E8E3DA] rounded-2xl divide-y divide-[#F3EFE8] overflow-hidden">
            {rows.map((row) => (
              <div
                key={row.labelEn}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0F172A] leading-snug">
                    {lang === "te" ? row.labelTe : row.labelEn}
                  </p>
                  {lang === "both" && (
                    <p className="text-[11px] text-[#64748B] leading-snug">{row.labelTe}</p>
                  )}
                </div>
                <span className="text-xs font-extrabold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-1 rounded-xl whitespace-nowrap shrink-0">
                  {row.range}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[#64748B] bg-[#FFF7ED] border border-[#FED7AA] rounded-xl p-3 leading-snug">
            <IconInfo className="w-3.5 h-3.5 text-[#EA580C] shrink-0 mt-0.5" />
            <span>
              {lang === "te"
                ? "ఇవి సాధారణ మార్కెట్ అంచనాలు మాత్రమే. తుది ధరను నేరుగా కార్మికుడితో మాట్లాడుకోండి."
                : "Reference range only — spares extra. Agree the final price directly with the worker. ₹0 commission."}
            </span>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

"use client";

import { LanguageMode, useLanguageMode } from "@/lib/i18n";

const OPTIONS: { id: LanguageMode; label: string; aria: string }[] = [
  { id: "en", label: "EN", aria: "English only" },
  { id: "both", label: "EN+తె", aria: "English and Telugu" },
  { id: "te", label: "తెలుగు", aria: "Telugu only" },
];

export default function LanguageToggle({
  variant = "light",
}: {
  variant?: "hero" | "light";
}) {
  const [mode, setMode] = useLanguageMode();

  const wrapperClass =
    variant === "hero"
      ? "inline-flex items-center bg-white/10 backdrop-blur-md border border-white/15 rounded-full p-0.5"
      : "inline-flex items-center bg-[#F3EFE8] border border-[#E8E3DA] rounded-full p-0.5";

  return (
    <div role="group" aria-label="Language mode" className={wrapperClass}>
      {OPTIONS.map((opt) => {
        const active = mode === opt.id;
        const activeClass =
          variant === "hero"
            ? "bg-[#EA580C] text-white shadow-xs"
            : "bg-[#0F172A] text-white shadow-xs";
        const inactiveClass =
          variant === "hero"
            ? "text-slate-300 hover:text-white"
            : "text-[#64748B] hover:text-[#0F172A]";

        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setMode(opt.id)}
            aria-label={opt.aria}
            aria-pressed={active}
            className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 whitespace-nowrap ${
              active ? activeClass : inactiveClass
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

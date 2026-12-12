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
      ? "inline-flex items-center bg-black/20 backdrop-blur-md border border-white/25 rounded-full p-0.5"
      : "inline-flex items-center bg-[#F7F7F7] border border-[#EBEBEB] rounded-full p-0.5";

  return (
    <div role="group" aria-label="Language mode" className={wrapperClass}>
      {OPTIONS.map((opt) => {
        const active = mode === opt.id;
        const activeClass =
          variant === "hero"
            ? "bg-white text-[#222222] shadow-xs"
            : "bg-[#222222] text-white shadow-xs";
        const inactiveClass =
          variant === "hero"
            ? "text-white/85 hover:text-white"
            : "text-[#717171] hover:text-[#222222]";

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

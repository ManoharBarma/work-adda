"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { IconClose, IconInfo } from "@/components/Icons";

interface StatusLegendTriggerProps {
  variant?: "worker" | "admin";
}

const WORKER_STATES = [
  {
    label: "Live & Visible",
    dot: "bg-[#059669]",
    summary: "Customers can find and contact you across Sircilla search.",
  },
  {
    label: "Under Review",
    dot: "bg-amber-500",
    summary: "Submitted profile awaiting verification before public listing.",
  },
  {
    label: "Paused",
    dot: "bg-slate-400",
    summary: "Temporarily hidden from search; your reviews and data stay safe.",
  },
  {
    label: "Rejected",
    dot: "bg-red-500",
    summary: "Needs profile corrections before re-approval.",
  },
  {
    label: "Available / Busy Today",
    dot: "bg-[#EA580C]",
    summary: "Daily availability cue shown on cards without hiding your profile.",
  },
];

export default function StatusLegendTrigger({
  variant = "worker",
}: StatusLegendTriggerProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 180);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setClosing(false);
          setOpen(true);
        }}
        aria-label="Profile status meanings"
        title="What each status means"
        className="w-6 h-6 rounded-full bg-[#FBF9F5] hover:bg-[#F3EFE8] border border-[#E8E3DA] text-[#64748B] hover:text-[#0F172A] inline-flex items-center justify-center shrink-0 tap-spring"
      >
        <IconInfo className="w-3.5 h-3.5" />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`fixed inset-0 z-[130] bg-[#0F172A]/60 backdrop-blur-xs flex items-end sm:items-center justify-center sm:p-4 ${
              closing ? "animate-backdrop-out" : "animate-backdrop-in"
            }`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Profile Status Guide"
              onMouseDown={(e) => e.stopPropagation()}
              className={`bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl border border-[#E8E3DA] p-5 shadow-2xl space-y-3.5 ${
                closing ? "animate-sheet-out" : "animate-modal-in"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  {variant === "admin" ? "Directory Status Guide" : "Your Profile States"}
                </h3>
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Close guide"
                  className="w-8 h-8 rounded-full bg-[#FBF9F5] border border-[#E8E3DA] flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
                >
                  <IconClose className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {WORKER_STATES.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-start gap-2.5 bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl p-2.5"
                  >
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${item.dot}`} />
                    <div>
                      <p className="text-xs font-extrabold text-[#0F172A]">{item.label}</p>
                      <p className="text-[11px] text-[#64748B] leading-snug">{item.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

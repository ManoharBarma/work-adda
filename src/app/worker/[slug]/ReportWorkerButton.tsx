"use client";

import { useState, useTransition, useEffect, useRef } from "react";
import { submitWorkerReport } from "@/app/actions/report";

const REPORT_REASONS = [
  { value: "WRONG_PHONE", labelEn: "Wrong or switched-off number", labelTe: "తప్పు లేదా పనిచేయని నంబర్" },
  { value: "NO_LONGER_PROVIDES_SERVICE", labelEn: "No longer provides this service", labelTe: "ఇప్పుడు ఈ పని చేయడం లేదు" },
  { value: "WRONG_PROFESSION", labelEn: "Wrong category / profession", labelTe: "తప్పు వర్గం / వృత్తి" },
  { value: "DUPLICATE_PROFILE", labelEn: "Duplicate profile", labelTe: "డూప్లికేట్ ప్రొఫైల్" },
  { value: "FAKE_PROFILE", labelEn: "Fake or misleading profile", labelTe: "నకిలీ ప్రొఫైల్" },
  { value: "INAPPROPRIATE_CONTENT", labelEn: "Inappropriate content", labelTe: "అనుచితమైన సమాచారం" },
  { value: "OTHER", labelEn: "Other issue", labelTe: "ఇతర సమస్య" },
] as const;

export default function ReportWorkerButton({
  workerId,
  workerName,
}: {
  workerId: string;
  workerName: string;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [reason, setReason] = useState<string>("WRONG_PHONE");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const sheetRef = useRef<HTMLDivElement>(null);

  // Prevent body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const handleOpen = () => {
    setClosing(false);
    setOpen(true);
  };

  const handleClose = () => {
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
      if (submitted) {
        setSubmitted(false);
        setDetails("");
        setReason("WRONG_PHONE");
      }
    }, 220);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await submitWorkerReport({ workerId, reason, details });
        if (res.success) {
          setSubmitted(true);
        } else {
          setError(res.error || "Could not submit report.");
        }
      } catch {
        setError("An unexpected error occurred.");
      }
    });
  };

  return (
    <>
      <div className="text-center pt-1">
        <button
          type="button"
          onClick={handleOpen}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#EA580C] underline underline-offset-4 transition-colors py-1.5 px-3"
        >
          <span>🚩</span>
          <span>Report wrong number or issue • సమస్యను నివేదించండి</span>
        </button>
      </div>

      {open && (
        <div
          className={`fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4
            ${closing ? "animate-backdrop-out" : "animate-backdrop-in"}`}
          style={{ backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(2px)" }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <div
            ref={sheetRef}
            className={`bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl border border-[#E8E3DA] max-h-[90vh] overflow-y-auto
              ${closing
                ? "sm:animate-modal-out animate-sheet-out"
                : "sm:animate-modal-in animate-sheet-in"
              }`}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* Drag handle (mobile) */}
            <div className="w-10 h-1 bg-[#E8E3DA] rounded-full mx-auto mb-4 sm:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">Report Profile Issue</h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Reporting <span className="font-semibold text-[#0F172A]">{workerName}</span> • ప్రొఫైల్ సమస్య
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                className="w-8 h-8 rounded-full border border-[#E8E3DA] flex items-center justify-center text-[#64748B] hover:text-[#0F172A] hover:bg-[#FBF9F5] transition-colors"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {submitted ? (
              <div className="text-center py-4 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] flex items-center justify-center text-xl mx-auto">
                  ✓
                </div>
                <h4 className="text-sm font-bold text-[#0F172A]">Thank you! Report submitted.</h4>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Our local team will verify and update this profile shortly. (మీ నివేదికకు ధన్యవాదాలు.)
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full bg-[#0F172A] hover:bg-black text-white py-2.5 rounded-full text-xs font-semibold transition"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] rounded-xl p-3 text-xs font-semibold">
                    ⚠️ {error}
                  </div>
                )}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-[#0F172A]">
                    What is the issue? <span className="text-[#EA580C]">*</span>
                  </label>
                  {REPORT_REASONS.map((item) => (
                    <label
                      key={item.value}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${
                        reason === item.value
                          ? "border-[#EA580C] bg-[#FFF7ED]/50"
                          : "border-[#E8E3DA] hover:border-[#0F172A]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="reason"
                        value={item.value}
                        checked={reason === item.value}
                        onChange={() => setReason(item.value)}
                        className="mt-0.5 accent-[#EA580C]"
                      />
                      <div>
                        <span className="block text-xs font-semibold text-[#0F172A]">{item.labelEn}</span>
                        <span className="block text-[11px] text-[#64748B]">{item.labelTe}</span>
                      </div>
                    </label>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Additional Details <span className="font-normal text-[#64748B]">(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share any helpful details..."
                    className="w-full border border-[#E8E3DA] rounded-xl px-3.5 py-2.5 text-xs text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] resize-none"
                  />
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="flex-1 bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] py-2.5 rounded-full text-xs font-semibold transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="flex-1 bg-[#EA580C] hover:bg-[#C2410C] text-white py-2.5 rounded-full text-xs font-semibold shadow transition disabled:opacity-60"
                  >
                    {isPending ? "Submitting..." : "Submit Report"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

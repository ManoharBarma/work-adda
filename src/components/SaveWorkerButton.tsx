"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  getSavedWorkerIds,
  isWorkerSaved,
  subscribeSavedWorkers,
  toggleSavedWorker,
} from "@/lib/savedWorkers";
import { IconHeart } from "@/components/Icons";

interface ToastState {
  message: string;
  key: number;
  exiting: boolean;
}

export default function SaveWorkerButton({
  workerId,
  className = "",
}: {
  workerId: string;
  className?: string;
}) {
  const [saved, setSaved] = useState(false);
  const [popping, setPopping] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastExitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastKey = useRef(0);

  useEffect(() => {
    setSaved(isWorkerSaved(workerId));
    return subscribeSavedWorkers(() => setSaved(isWorkerSaved(workerId)));
  }, [workerId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (toastExitTimerRef.current) clearTimeout(toastExitTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    if (toastExitTimerRef.current) clearTimeout(toastExitTimerRef.current);
    toastKey.current += 1;
    setToast({ message: msg, key: toastKey.current, exiting: false });

    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, exiting: true } : null));
      toastExitTimerRef.current = setTimeout(() => setToast(null), 200);
    }, 2000);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggleSavedWorker(workerId);
    setSaved(next);

    if (next) {
      setPopping(true);
      setTimeout(() => setPopping(false), 400);
      showToast("Saved to your shortlist");
    } else {
      showToast("Removed from saved");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={saved ? "Remove from saved workers" : "Save worker"}
        title={saved ? "Saved" : "Save worker"}
        className={`w-9 h-9 rounded-full border flex items-center justify-center tap-spring ${
          saved
            ? "bg-[#FFF7ED] border-[#FED7AA] text-[#EA580C]"
            : "bg-white/95 border-[#E8E3DA] text-[#64748B] hover:text-[#EA580C] hover:border-[#FED7AA]"
        } ${className}`}
      >
        <IconHeart
          className={`w-4 h-4 ${popping ? "animate-heart-pop" : ""}`}
          filled={saved}
        />
      </button>

      {toast &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-live="polite"
            className="fixed bottom-24 inset-x-0 z-[100] flex justify-center pointer-events-none px-4"
          >
            <div
              key={toast.key}
              className={`bg-[#0F172A] text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-xl border border-white/10 ${
                toast.exiting ? "animate-toast-out" : "animate-toast-in"
              }`}
            >
              {toast.message}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export function SavedNavBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(getSavedWorkerIds().length);
    return subscribeSavedWorkers(() => setCount(getSavedWorkerIds().length));
  }, []);

  return (
    <Link
      href="/saved"
      className="inline-flex items-center gap-1.5 bg-white border border-[#E8E3DA] hover:border-[#EA580C]/50 text-[#0F172A] text-xs font-bold px-3.5 py-2 rounded-full shadow-xs tap-spring"
    >
      <IconHeart className="w-3.5 h-3.5 text-[#EA580C]" filled />
      <span>Saved</span>
      {count > 0 && (
        <span className="bg-[#EA580C] text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full leading-none">
          {count}
        </span>
      )}
    </Link>
  );
}

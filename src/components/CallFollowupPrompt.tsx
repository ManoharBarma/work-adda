"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLanguageMode } from "@/lib/i18n";
import {
  clearPendingFollowup,
  ContactAttemptPayload,
  getFollowupEventName,
  readPendingFollowup,
} from "@/lib/callFollowup";
import { IconCheck, IconClose, IconPhone } from "@/components/Icons";

export default function CallFollowupPrompt() {
  const pathname = usePathname();
  const [lang] = useLanguageMode();
  const [promptItem, setPromptItem] = useState<ContactAttemptPayload | null>(null);
  const [sortedAck, setSortedAck] = useState(false);

  useEffect(() => {
    let armed = false;
    const syncArm = () => {
      armed = Boolean(readPendingFollowup());
    };

    const revealIfReturning = () => {
      if (document.visibilityState !== "visible") return;
      const item = readPendingFollowup();
      if (item && Date.now() - (item.timestamp || 0) >= 1200) {
        setPromptItem(item);
      } else if (armed && item) {
        setPromptItem(item);
      }
    };

    const evt = getFollowupEventName();
    window.addEventListener(evt, syncArm);
    document.addEventListener("visibilitychange", revealIfReturning);
    window.addEventListener("focus", revealIfReturning);

    return () => {
      window.removeEventListener(evt, syncArm);
      document.removeEventListener("visibilitychange", revealIfReturning);
      window.removeEventListener("focus", revealIfReturning);
    };
  }, []);

  if (!promptItem || pathname.startsWith("/admin") || pathname.startsWith("/manage")) {
    return null;
  }

  const dismiss = () => {
    clearPendingFollowup();
    setPromptItem(null);
    setSortedAck(false);
  };

  const handlePositive = () => {
    setSortedAck(true);
    clearPendingFollowup();
    setTimeout(() => {
      setPromptItem(null);
      setSortedAck(false);
    }, 1200);
  };

  const fallbackHref = promptItem.categorySlug
    ? `/category/${promptItem.categorySlug}`
    : promptItem.category
    ? `/search?q=${encodeURIComponent(promptItem.category)}`
    : "/search";

  return (
    <div className="fixed bottom-22 md:bottom-6 right-4 left-4 sm:left-auto sm:w-[360px] z-[110] animate-toast-in">
      <div className="bg-[#0F172A] text-white rounded-2xl border border-white/15 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.34)]">
        {sortedAck ? (
          <div className="flex items-center gap-2.5 text-xs font-bold text-emerald-300 py-1">
            <IconCheck className="w-4 h-4 shrink-0" />
            <span>
              {lang === "te"
                ? "ధన్యవాదాలు! పని త్వరగా పూర్తి కావాలని ఆశిస్తున్నాము."
                : "Great! Glad you connected."}
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-[#EA580C]/20 border border-[#EA580C]/40 text-[#FB923C] flex items-center justify-center shrink-0">
                  <IconPhone className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-white truncate">
                    {lang === "te"
                      ? `${promptItem.workerName} స్పందించారా?`
                      : `Did ${promptItem.workerName} answer?`}
                  </p>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">
                    {lang === "te"
                      ? "బిజీగా ఉంటే ఒక్క ట్యాప్‌తో మరొకరిని చూడండి."
                      : "If busy or unreachable, switch to another local in 1 tap."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Dismiss"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-300 shrink-0"
              >
                <IconClose className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handlePositive}
                className="h-9 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
              >
                <IconCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>{lang === "te" ? "అవును, మాట్లాడాను" : "Yes, Connected"}</span>
              </button>

              <Link
                href={fallbackHref}
                onClick={dismiss}
                className="h-9 bg-[#EA580C] hover:bg-[#C2410C] text-white rounded-xl text-xs font-bold flex items-center justify-center tap-spring"
              >
                {lang === "te" ? "మరొకరిని చూడండి →" : "See Another →"}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

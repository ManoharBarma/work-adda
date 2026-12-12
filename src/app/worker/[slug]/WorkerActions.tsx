"use client";

import { useEffect, useState } from "react";
import { sendTrackBeacon } from "@/lib/analyticsClient";
import { recordContactAttempt } from "@/lib/callFollowup";
import { buildWorkerWhatsAppUrl, cleanIndianPhone } from "@/lib/whatsapp";
import { recordRecentWorker } from "@/lib/recentWorkers";
import { IconCheck, IconPhone, IconWhatsApp } from "@/components/Icons";

interface WorkerActionsProps {
  workerId: string;
  slug?: string;
  workerName: string;
  fullNameTelugu?: string | null;
  profilePhotoUrl?: string | null;
  phone: string;
  whatsappPhone?: string | null;
  category: string;
  locality: string;
}

function summarizeCategories(category: string): string {
  const parts = category
    .split(/[,·]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length <= 2) return parts.join(", ");
  return `${parts.slice(0, 2).join(", ")} +${parts.length - 2} more`;
}

export function WorkerShareButton({
  workerId,
  workerName,
  category,
  locality,
}: Pick<WorkerActionsProps, "workerId" | "workerName" | "category" | "locality">) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    sendTrackBeacon(workerId, "SHARE");
    const url = window.location.href;
    const categorySummary = summarizeCategories(category);
    const text = `${workerName}${categorySummary ? ` (${categorySummary})` : ""} in ${locality} — Work Adda Sircilla`;

    if (navigator.share) {
      try {
        await navigator.share({ title: workerName, text, url });
        return;
      } catch {
        // Fallback to clipboard
      }
    }

    if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore clipboard errors
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center hover:border-[#0F172A] tap-spring text-[#0F172A]"
      aria-label="Share worker profile"
      title={copied ? "Link copied!" : "Share profile"}
    >
      {copied ? (
        <IconCheck className="w-4 h-4 text-[#059669]" />
      ) : (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
        </svg>
      )}
    </button>
  );
}

export default function WorkerActions({
  workerId,
  slug,
  workerName,
  fullNameTelugu,
  profilePhotoUrl,
  phone,
  whatsappPhone,
  category,
  locality,
}: WorkerActionsProps) {
  useEffect(() => {
    if (slug) {
      recordRecentWorker({
        id: workerId,
        slug,
        fullName: workerName,
        fullNameTelugu,
        category: summarizeCategories(category) || "Skilled Worker",
        locality,
        profilePhotoUrl,
      });
    }
    const viewKey = `workadda_viewed_${workerId}`;
    try {
      if (window.sessionStorage.getItem(viewKey)) return;
      window.sessionStorage.setItem(viewKey, "1");
    } catch {
      // Ignore sessionStorage restrictions
    }
    sendTrackBeacon(workerId, "VIEW");
  }, [workerId, slug, workerName, fullNameTelugu, category, locality, profilePhotoUrl]);

  const cleanCallPhone = cleanIndianPhone(phone);
  const waUrl = buildWorkerWhatsAppUrl({
    phone,
    whatsappPhone,
    workerName,
    category: summarizeCategories(category),
    locality,
  });

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-[#FBF9F5]/95 backdrop-blur-xl border-t border-[#E8E3DA] p-3 px-4 shadow-[0_-8px_28px_rgba(15,23,42,0.08)] z-40">
      <div className="max-w-3xl mx-auto flex gap-3">
        <a
          href={`tel:${cleanCallPhone}`}
          onClick={() => {
            sendTrackBeacon(workerId, "CALL");
            recordContactAttempt({
              workerId,
              workerName,
              category: summarizeCategories(category),
              locality,
              channel: "CALL",
            });
          }}
          className="flex-1 bg-[#0F172A] hover:bg-[#1E293B] text-white py-3 px-4 rounded-2xl font-bold flex items-center justify-center gap-2.5 shadow-sm tap-spring leading-tight text-center"
        >
          <IconPhone className="w-5 h-5 shrink-0" />
          <div>
            <span className="text-sm block">Call Now</span>
            <span className="text-[10px] font-normal text-slate-300 block">కాల్ చేయండి</span>
          </div>
        </a>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            sendTrackBeacon(workerId, "WHATSAPP");
            recordContactAttempt({
              workerId,
              workerName,
              category: summarizeCategories(category),
              locality,
              channel: "WHATSAPP",
            });
          }}
          className="flex-1 bg-[#25D366] hover:bg-[#16A34A] text-white py-3 px-4 rounded-2xl font-bold flex items-center justify-center gap-2.5 shadow-sm tap-spring leading-tight text-center"
        >
          <IconWhatsApp className="w-5 h-5 shrink-0" />
          <div>
            <span className="text-sm block">WhatsApp</span>
            <span className="text-[10px] font-normal text-white/85 block">వాట్సాప్ మెసేజ్</span>
          </div>
        </a>
      </div>
    </div>
  );
}

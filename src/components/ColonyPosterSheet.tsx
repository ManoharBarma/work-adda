"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { useLanguageMode } from "@/lib/i18n";
import { formatIndianPhone } from "@/lib/whatsapp";
import {
  IconCheck,
  IconClose,
  IconCopy,
  IconDownload,
  IconPin,
  IconWhatsApp,
} from "@/components/Icons";

interface PosterEntry {
  categorySlug: string;
  categoryName: string;
  categoryTelugu: string;
  icon: string;
  workerName: string;
  phone: string;
  localityName: string;
  verified: boolean;
}

interface ColonyPosterSheetProps {
  open: boolean;
  onClose: () => void;
  localityId?: string;
  localityLabel: string;
}

export default function ColonyPosterSheet({
  open,
  onClose,
  localityId,
  localityLabel,
}: ColonyPosterSheetProps) {
  const [lang] = useLanguageMode();
  const [loading, setLoading] = useState(false);
  const [entries, setEntries] = useState<PosterEntry[]>([]);
  const [totalWorkers, setTotalWorkers] = useState(0);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setError(null);
    const qs = localityId
      ? `?mode=poster&localityId=${encodeURIComponent(localityId)}`
      : "?mode=poster";
    fetch(`/api/workers/search${qs}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.success && Array.isArray(data.entries)) {
          setEntries(data.entries);
          setTotalWorkers(Number(data.totalWorkers || data.entries.length));
        } else {
          setError("Could not load colony contacts right now.");
        }
      })
      .catch(() => {
        if (!active) return;
        setError("Network error while loading contacts.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, localityId]);

  if (!open || typeof document === "undefined") return null;

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://work-adda-cfwl.vercel.app";
  const shareLink = localityId
    ? `${origin}/search?locality=${encodeURIComponent(localityId)}`
    : origin;

  const buildShareText = () => {
    const lines = [
      `*${localityLabel} — Essential Local Contacts (Work Adda)*`,
      `0% Commission · Direct Call`,
      ``,
      ...entries.map(
        (item) => `${item.icon} ${item.categoryName}: ${item.workerName} — +91 ${formatIndianPhone(item.phone)}`
      ),
      ``,
      `More workers & Telugu search: ${shareLink}`,
    ];
    return lines.join("\n");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked on older webviews
    }
  };

  const handleDownloadPoster = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm Ivory base
    ctx.fillStyle = "#FBF9F5";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Midnight Indigo header
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 0, canvas.width, 210);

    // Terracotta Saffron accent stripe
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(0, 210, canvas.width, 10);

    ctx.fillStyle = "#FB923C";
    ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
    ctx.fillText("WORK ADDA · SIRCILLA 505301", 60, 74);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 52px system-ui, -apple-system, sans-serif";
    ctx.fillText(localityLabel.slice(0, 24), 60, 138);

    ctx.fillStyle = "#CBD5E1";
    ctx.font = "28px system-ui, -apple-system, sans-serif";
    ctx.fillText("Essential Local Numbers · 0% Commission", 60, 182);

    // Directory rows
    const startY = 264;
    const rowHeight = 86;
    entries.slice(0, 10).forEach((entry, idx) => {
      const y = startY + idx * rowHeight;
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#E8E3DA";
      ctx.lineWidth = 2;
      ctx.fillRect(52, y, 976, 74);
      ctx.strokeRect(52, y, 976, 74);

      ctx.fillStyle = "#EA580C";
      ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(entry.categoryName.slice(0, 22), 78, y + 32);

      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 26px system-ui, -apple-system, sans-serif";
      ctx.fillText(entry.workerName.slice(0, 24), 78, y + 60);

      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`+91 ${formatIndianPhone(entry.phone)}`, 1002, y + 48);
      ctx.textAlign = "left";
    });

    // Footer with scannable QR
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(0, 1152, canvas.width, 198);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px system-ui, -apple-system, sans-serif";
    ctx.fillText("Save & share in your colony group", 60, 1222);

    ctx.fillStyle = "#CBD5E1";
    ctx.font = "24px system-ui, -apple-system, sans-serif";
    ctx.fillText(`All ${totalWorkers} active locals: ${shareLink.replace(/^https?:\/\//, "").slice(0, 44)}`, 60, 1266);

    ctx.fillStyle = "#34D399";
    ctx.font = "bold 22px system-ui, -apple-system, sans-serif";
    ctx.fillText("FREE DIRECTORY · NO MIDDLEMAN", 60, 1308);

    try {
      const qrData = await QRCode.toDataURL(shareLink, {
        width: 150,
        margin: 1,
        color: { dark: "#0F172A", light: "#FFFFFF" },
      });
      const img = new window.Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = qrData;
      });
      if (img.width > 0) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(884, 1176, 148, 148);
        ctx.drawImage(img, 892, 1184, 132, 132);
      }
    } catch {
      // Download cleanly even if QR bitmap fails
    }

    const link = document.createElement("a");
    link.download = `work-adda-${localityLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-poster.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2000);
  };

  const waHref = `https://wa.me/?text=${encodeURIComponent(buildShareText())}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${localityLabel} Emergency Contacts Poster`}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] bg-[#FBF9F5] rounded-t-3xl sm:rounded-3xl border border-[#E8E3DA] shadow-[0_24px_60px_rgba(15,23,42,0.34)] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0F172A] px-5 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#FB923C]">
              <IconPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{localityLabel}</span>
            </div>
            <h2 className="text-base font-extrabold tracking-tight mt-0.5 truncate">
              {lang === "te" ? "కాలనీ అత్యవసర నంబర్ల పోస్టర్" : "Colony Emergency List"}
            </h2>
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

        <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-3">
          {loading ? (
            <div className="space-y-2 py-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-14 rounded-2xl bg-white border border-[#E8E3DA] animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <p className="text-xs font-semibold text-[#EA580C] bg-[#FFF7ED] border border-[#FED7AA] rounded-xl p-3">
              {error}
            </p>
          ) : entries.length === 0 ? (
            <p className="text-xs text-[#64748B] bg-white border border-[#E8E3DA] rounded-2xl p-6 text-center">
              {lang === "te"
                ? "ఈ ప్రాంతంలో ఇంకా కార్మికులు నమోదు కాలేదు."
                : "No approved workers listed in this area yet."}
            </p>
          ) : (
            <div className="bg-white border border-[#E8E3DA] rounded-2xl divide-y divide-[#F3EFE8] overflow-hidden">
              {entries.map((item) => (
                <div
                  key={item.categorySlug}
                  className="px-4 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#EA580C] truncate">
                        {lang === "te" ? item.categoryTelugu : item.categoryName}
                      </p>
                      <p className="text-xs font-extrabold text-[#0F172A] truncate">
                        {item.workerName}
                      </p>
                    </div>
                  </div>
                  <a
                    href={`tel:${item.phone}`}
                    className="text-xs font-mono font-bold text-[#0F172A] hover:text-[#EA580C] whitespace-nowrap shrink-0"
                  >
                    +91 {formatIndianPhone(item.phone)}
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>

        {entries.length > 0 && !loading && (
          <div className="p-4 border-t border-[#E8E3DA] bg-white grid grid-cols-3 gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPoster}
              className="h-10 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
            >
              {downloaded ? (
                <>
                  <IconCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <IconDownload className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="h-10 bg-[#FBF9F5] hover:bg-[#F3EFE8] text-[#0F172A] border border-[#E8E3DA] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
            >
              {copied ? (
                <>
                  <IconCheck className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <IconCopy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 bg-[#25D366] hover:bg-[#16A34A] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 tap-spring"
            >
              <IconWhatsApp className="w-3.5 h-3.5" />
              <span>Share</span>
            </a>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

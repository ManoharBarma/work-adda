"use client";

import { useState } from "react";
import { formatIndianPhone } from "@/lib/whatsapp";

interface VisitingCardDownloadProps {
  fullName: string;
  fullNameTelugu?: string | null;
  phone: string;
  categoryNames?: string;
  localityName?: string;
  slug: string;
}

export default function VisitingCardDownload({
  fullName,
  fullNameTelugu,
  phone,
  categoryNames,
  localityName,
  slug,
}: VisitingCardDownloadProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 600;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clean white card background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top Rausch Coral brand ribbon
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, "#FF385C");
    grad.addColorStop(1, "#E00B41");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, 130);

    // Header text
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
    ctx.fillText("Work Adda • Sircilla", 56, 72);
    ctx.font = "24px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.fillText("Direct Call • 0% Commission", 56, 106);

    // Worker Name
    ctx.fillStyle = "#222222";
    ctx.font = "bold 56px system-ui, -apple-system, sans-serif";
    ctx.fillText(fullName.slice(0, 26), 56, 226);

    if (fullNameTelugu) {
      ctx.fillStyle = "#717171";
      ctx.font = "32px system-ui, -apple-system, sans-serif";
      ctx.fillText(fullNameTelugu.slice(0, 30), 56, 274);
    }

    // Trade & Area pills
    const trade = categoryNames || "Skilled Worker";
    const area = localityName || "Sircilla";
    ctx.fillStyle = "#FF385C";
    ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(`🛠️ ${trade.slice(0, 34)}`, 56, 352);

    ctx.fillStyle = "#484848";
    ctx.font = "28px system-ui, -apple-system, sans-serif";
    ctx.fillText(`📍 ${area}`, 56, 404);

    // Bottom contact strip
    ctx.fillStyle = "#F7F7F7";
    ctx.fillRect(0, 460, canvas.width, 140);
    ctx.fillStyle = "#222222";
    ctx.font = "bold 42px system-ui, -apple-system, sans-serif";
    ctx.fillText(`📞 +91 ${formatIndianPhone(phone)}`, 56, 530);

    ctx.fillStyle = "#717171";
    ctx.font = "22px system-ui, -apple-system, sans-serif";
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://work-adda-cfwl.vercel.app";
    ctx.fillText(`${origin}/worker/${slug}`.slice(0, 66), 56, 570);

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `${slug}-visiting-card.png`;
    link.href = url;
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="w-full mt-2 bg-[#FFF1F3] hover:bg-[#FFE4E8] text-[#FF385C] border border-[#FFCCD5] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
    >
      <span>{downloaded ? "✓ Visiting Card Downloaded!" : "🪪 Download WhatsApp Visiting Card"}</span>
    </button>
  );
}

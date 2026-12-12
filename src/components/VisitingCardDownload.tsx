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

    // Warm Ivory card base
    ctx.fillStyle = "#FBF9F5";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Midnight Indigo brand header
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    grad.addColorStop(0, "#0F172A");
    grad.addColorStop(1, "#1E293B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, 140);

    // Saffron accent stripe
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(0, 140, canvas.width, 8);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
    ctx.fillText("Work Adda · Sircilla", 56, 76);
    ctx.font = "24px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#FED7AA";
    ctx.fillText("Trusted Local Craft · 0% Commission", 56, 112);

    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 56px system-ui, -apple-system, sans-serif";
    ctx.fillText(fullName.slice(0, 26), 56, 238);

    if (fullNameTelugu) {
      ctx.fillStyle = "#64748B";
      ctx.font = "32px system-ui, -apple-system, sans-serif";
      ctx.fillText(fullNameTelugu.slice(0, 30), 56, 286);
    }

    const trade = categoryNames || "Skilled Worker";
    const area = localityName || "Sircilla";
    ctx.fillStyle = "#EA580C";
    ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(trade.slice(0, 36), 56, 360);

    ctx.fillStyle = "#334155";
    ctx.font = "28px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Area: ${area}`, 56, 408);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 464, canvas.width, 136);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 42px system-ui, -apple-system, sans-serif";
    ctx.fillText(`+91 ${formatIndianPhone(phone)}`, 56, 532);

    ctx.fillStyle = "#64748B";
    ctx.font = "22px system-ui, -apple-system, sans-serif";
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://work-adda-cfwl.vercel.app";
    ctx.fillText(`${origin}/worker/${slug}`.slice(0, 66), 56, 572);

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
      className="w-full mt-2 bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring"
    >
      <span>{downloaded ? "✓ Visiting Card Downloaded!" : "Download WhatsApp Visiting Card"}</span>
    </button>
  );
}

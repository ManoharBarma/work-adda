"use client";

import Image from "next/image";
import { useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { formatIndianPhone } from "@/lib/whatsapp";
import { IconCheck, IconClose, IconDownload, IconQrCode } from "@/components/Icons";

interface VisitingCardDownloadProps {
  fullName: string;
  fullNameTelugu?: string | null;
  phone: string;
  categoryNames?: string;
  localityName?: string;
  slug: string;
  compact?: boolean;
}

export default function VisitingCardDownload({
  fullName,
  fullNameTelugu,
  phone,
  categoryNames,
  localityName,
  slug,
  compact = false,
}: VisitingCardDownloadProps) {
  const [downloaded, setDownloaded] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrClosing, setQrClosing] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://work-adda-cfwl.vercel.app";
  const profileUrl = `${origin}/worker/${slug}`;

  const closeQr = () => {
    setQrClosing(true);
    setTimeout(() => {
      setQrOpen(false);
      setQrClosing(false);
    }, 180);
  };

  const handleOpenQr = async () => {
    setQrClosing(false);
    setQrOpen(true);
    if (!qrDataUrl) {
      try {
        const dataUrl = await QRCode.toDataURL(profileUrl, {
          width: 320,
          margin: 2,
          color: {
            dark: "#0F172A",
            light: "#FFFFFF",
          },
        });
        setQrDataUrl(dataUrl);
      } catch {
        // Handled silently if QR encode fails
      }
    }
  };

  const handleDownload = async () => {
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
    ctx.fillRect(0, 0, canvas.width, 138);

    // Saffron accent stripe
    ctx.fillStyle = "#EA580C";
    ctx.fillRect(0, 138, canvas.width, 8);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
    ctx.fillText("Work Adda · Sircilla", 56, 74);
    ctx.font = "23px system-ui, -apple-system, sans-serif";
    ctx.fillStyle = "#FED7AA";
    ctx.fillText("Trusted Local Craft · 0% Commission", 56, 110);

    // Left text column
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 52px system-ui, -apple-system, sans-serif";
    ctx.fillText(fullName.slice(0, 22), 56, 230);

    if (fullNameTelugu) {
      ctx.fillStyle = "#64748B";
      ctx.font = "30px system-ui, -apple-system, sans-serif";
      ctx.fillText(fullNameTelugu.slice(0, 26), 56, 276);
    }

    const trade = categoryNames || "Skilled Worker";
    const area = localityName || "Sircilla";
    ctx.fillStyle = "#EA580C";
    ctx.font = "bold 28px system-ui, -apple-system, sans-serif";
    ctx.fillText(trade.slice(0, 30), 56, 344);

    ctx.fillStyle = "#334155";
    ctx.font = "26px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Area: ${area}`, 56, 392);

    // Generate crisp scannable QR code on the right side
    try {
      const qrPng = await QRCode.toDataURL(profileUrl, {
        width: 240,
        margin: 2,
        color: {
          dark: "#0F172A",
          light: "#FFFFFF",
        },
      });
      const img = new window.Image();
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = qrPng;
      });
      if (img.width > 0) {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#E8E3DA";
        ctx.lineWidth = 3;
        ctx.fillRect(776, 174, 248, 268);
        ctx.strokeRect(776, 174, 248, 268);
        ctx.drawImage(img, 792, 184, 216, 216);
        ctx.fillStyle = "#64748B";
        ctx.font = "bold 17px system-ui, -apple-system, sans-serif";
        ctx.fillText("SCAN TO CALL", 834, 424);
      }
    } catch {
      // Download cleanly even without QR bitmap
    }

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 466, canvas.width, 134);
    ctx.fillStyle = "#0F172A";
    ctx.font = "bold 40px system-ui, -apple-system, sans-serif";
    ctx.fillText(`+91 ${formatIndianPhone(phone)}`, 56, 530);

    ctx.fillStyle = "#64748B";
    ctx.font = "20px system-ui, -apple-system, sans-serif";
    ctx.fillText(profileUrl.slice(0, 68), 56, 570);

    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `${slug}-visiting-card.png`;
    link.href = url;
    link.click();

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 2500);
  };

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => void handleOpenQr()}
          className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center hover:border-[#0F172A] tap-spring text-[#0F172A]"
          aria-label="Show QR card"
          title="QR Code Card"
        >
          <IconQrCode className="w-4 h-4" />
        </button>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
          <button
            type="button"
            onClick={() => void handleDownload()}
            className="bg-[#FFF7ED] hover:bg-[#FFEDD5] text-[#EA580C] border border-[#FED7AA] py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring"
          >
            {downloaded ? (
              <>
                <IconCheck className="w-4 h-4 text-[#059669]" />
                <span>QR Card Downloaded!</span>
              </>
            ) : (
              <>
                <IconDownload className="w-4 h-4" />
                <span>Download QR Visiting Card</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleOpenQr()}
            className="bg-white hover:bg-[#F3EFE8] text-[#0F172A] border border-[#E8E3DA] py-2.5 px-3.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring"
          >
            <IconQrCode className="w-4 h-4 text-[#EA580C]" />
            <span>Show QR Screen</span>
          </button>
        </div>
      )}

      {qrOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`fixed inset-0 z-[130] bg-[#0F172A]/60 backdrop-blur-xs flex items-center justify-center p-4 ${
              qrClosing ? "animate-backdrop-out" : "animate-backdrop-in"
            }`}
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) closeQr();
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Worker Profile QR Card"
              onMouseDown={(e) => e.stopPropagation()}
              className={`bg-white w-full max-w-sm rounded-3xl border border-[#E8E3DA] p-6 shadow-2xl space-y-4 text-center ${
                qrClosing ? "animate-modal-out" : "animate-modal-in"
              }`}
            >
              <div className="flex items-start justify-between gap-2 text-left">
                <div>
                  <h3 className="text-base font-extrabold text-[#0F172A]">{fullName}</h3>
                  <p className="text-xs text-[#64748B]">
                    {categoryNames || "Skilled Worker"} · {localityName || "Sircilla"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeQr}
                  aria-label="Close QR modal"
                  className="w-8 h-8 rounded-full bg-[#FBF9F5] border border-[#E8E3DA] flex items-center justify-center text-[#64748B] hover:text-[#0F172A]"
                >
                  <IconClose className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-2xl p-4 inline-flex flex-col items-center">
                {qrDataUrl ? (
                  <Image
                    src={qrDataUrl}
                    alt={`QR code for ${fullName}`}
                    width={200}
                    height={200}
                    unoptimized
                    className="w-48 h-48 rounded-xl bg-white p-2 border border-[#E8E3DA]"
                  />
                ) : (
                  <div className="w-48 h-48 skeleton rounded-xl" />
                )}
                <p className="text-[11px] font-bold text-[#0F172A] mt-2.5">
                  Scan camera to call or WhatsApp +91 {formatIndianPhone(phone)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleDownload()}
                className="w-full h-11 bg-[#EA580C] hover:bg-[#C2410C] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 tap-spring"
              >
                <IconDownload className="w-4 h-4" />
                <span>{downloaded ? "Downloaded!" : "Save Visiting Card PNG"}</span>
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

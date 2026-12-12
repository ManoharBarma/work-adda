"use client";

import { useState } from "react";
import { cleanIndianPhone, formatIndianPhone } from "@/lib/whatsapp";
import { IconCheck, IconPhone } from "@/components/Icons";

export default function CopyPhoneButton({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);

  const cleanPhone = cleanIndianPhone(phone);
  const formattedPhone = formatIndianPhone(phone);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(cleanPhone);
      } else {
        const el = document.createElement("textarea");
        el.value = cleanPhone;
        el.setAttribute("readonly", "");
        el.style.position = "absolute";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy phone number ${formattedPhone}`}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border tap-spring ${
        copied
          ? "bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]"
          : "bg-[#FBF9F5] border-[#E8E3DA] text-[#0F172A] hover:border-[#0F172A]"
      }`}
    >
      {copied ? (
        <>
          <IconCheck className="w-3.5 h-3.5" />
          <span>Copied · కాపీ అయింది</span>
        </>
      ) : (
        <>
          <IconPhone className="w-3.5 h-3.5 text-[#EA580C]" />
          <span className="font-mono">+91 {formattedPhone}</span>
          <span className="text-[10px] text-[#64748B] font-semibold">Tap to copy</span>
        </>
      )}
    </button>
  );
}

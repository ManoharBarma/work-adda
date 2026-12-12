"use client";

import { useState } from "react";

const QUICK_RATES = [
  "₹150 visit",
  "₹200 visit",
  "₹300 visit",
  "₹500/day",
  "₹800/day",
];

export default function VisitingChargeField({
  name = "visitingCharge",
  initialValue = "",
}: {
  name?: string;
  initialValue?: string;
}) {
  const [value, setValue] = useState(initialValue);

  return (
    <div>
      <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
        Starting Rate / Visiting Charge (ప్రారంభ ఛార్జీ){" "}
        <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
      </label>
      <input
        name={name}
        type="text"
        maxLength={50}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="ex: ₹200 visit or ₹600/day"
        className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] bg-white transition-all"
      />
      <div className="flex flex-wrap gap-1.5 mt-2">
        {QUICK_RATES.map((rate) => (
          <button
            key={rate}
            type="button"
            onClick={() => setValue(rate)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
              value === rate
                ? "bg-[#0F172A] text-white border-[#0F172A]"
                : "bg-[#FBF9F5] text-[#334155] border-[#E8E3DA] hover:border-[#0F172A]"
            }`}
          >
            {rate}
          </button>
        ))}
      </div>
    </div>
  );
}

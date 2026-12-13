"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { registerWorker } from "@/app/actions/worker";
import { ProfilePhotoField, WorkPhotosField } from "@/components/ImageUpload";
import VisitingChargeField from "@/components/VisitingChargeField";
import LanguageToggle from "@/components/LanguageToggle";
import { pickBilingualText, useLanguageMode } from "@/lib/i18n";
import {
  ALL_SIRCILLA_NAME_EN,
  ALL_SIRCILLA_NAME_TE,
  ALL_SIRCILLA_SENTINEL,
  isAllSircillaLocality,
} from "@/lib/locality";
import {
  INDIAN_MOBILE_ERROR,
  INDIAN_MOBILE_INPUT_TITLE,
  INDIAN_MOBILE_PATTERN,
  isValidIndianMobile,
} from "@/lib/whatsapp";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function RegisterForm({ categories, localities }: { categories: any[]; localities: any[] }) {
  const [lang] = useLanguageMode();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitted, setSubmitted] = useState(false);
  const [editLinkUrl, setEditLinkUrl] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Step 1 fields
  const [fullName, setFullName] = useState("");
  const [fullNameTelugu, setFullNameTelugu] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);

  // Step 2 fields
  const [selectedLocalityId, setSelectedLocalityId] = useState("");
  const [customLocality, setCustomLocality] = useState("");
  const [customLocalityTelugu, setCustomLocalityTelugu] = useState("");

  // Step 3 fields
  const [editPin, setEditPin] = useState("");

  const isOtherLocality =
    localities.find((l) => l.id === selectedLocalityId)?.nameEnglish === "Other (Not Listed)";
  const hasAllSircilla = localities.some(isAllSircillaLocality);

  const toggleCategory = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const handleNameBlur = async (text: string, setter: (val: string) => void) => {
    if (!text.trim()) return;
    try {
      const response = await fetch(
        `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=te-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`
      );
      const data = await response.json();
      if (data[0] === "SUCCESS") {
        setter(data[1][0][1][0]);
      }
    } catch {
      // Ignore optional transliteration failure
    }
  };

  const goNext = () => {
    setErrorMsg(null);
    if (step === 1) {
      if (!fullName.trim()) {
        setErrorMsg("Please enter your full name.");
        return;
      }
      if (!isValidIndianMobile(phone)) {
        setErrorMsg(INDIAN_MOBILE_ERROR);
        return;
      }
      if (selectedSlugs.length === 0) {
        setErrorMsg("Select at least one service category.");
        return;
      }
      setStep(2);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (step === 2) {
      if (!selectedLocalityId) {
        setErrorMsg("Please select your area in Sircilla.");
        return;
      }
      if (isOtherLocality && (!customLocality.trim() || !customLocalityTelugu.trim())) {
        setErrorMsg("Enter your area name in both English and Telugu.");
        return;
      }
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = async (formData: FormData) => {
    setErrorMsg(null);
    if (!/^\d{4}$/.test(editPin.trim())) {
      setErrorMsg("Please choose a 4-digit Edit PIN (4 numbers) so you can log in anytime for free.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await registerWorker(formData);
        if (res?.success === false) {
          setErrorMsg(res.error || "Failed to register");
        } else {
          if (res?.editLinkPath && typeof window !== "undefined") {
            setEditLinkUrl(`${window.location.origin}${res.editLinkPath}`);
          }
          setSubmitted(true);
        }
      } catch (err: any) {
        setErrorMsg(err.message || "An unexpected error occurred.");
      }
    });
  };

  if (submitted) {
    const saveWaText = editLinkUrl
      ? `My Work Adda Sircilla 1-Tap Edit Link (keep private):\n${editLinkUrl}`
      : "";

    return (
      <main className="min-h-screen bg-[#FBF9F5] flex flex-col items-center justify-center p-4 pb-24 text-center">
        <div className="bg-white border border-[#E8E3DA] rounded-3xl p-7 max-w-sm w-full shadow-[0_4px_20px_rgba(0,0,0,0.06)] space-y-4">
          <div className="w-16 h-16 bg-[#ECFDF5] text-[#059669] rounded-full flex items-center justify-center text-3xl mx-auto border border-[#A7F3D0]">
            ✓
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] mb-1">
              {lang === "te" ? "నమోదు పూర్తయింది!" : "Registration Submitted!"}
            </h1>
            {lang === "both" && (
              <p className="text-xs text-[#64748B] font-medium">
                నమోదు విజయవంతంగా పూర్తయింది!
              </p>
            )}
          </div>
          <p className="text-xs text-[#334155] leading-relaxed">
            Your profile is queued for quick verification (within 24 hrs). You are already signed in with your <strong>4-digit PIN</strong> to edit anytime!
          </p>

          <div className="space-y-2.5 pt-1">
            <Link
              href="/manage"
              className="block w-full bg-[#EA580C] hover:bg-[#C2410C] text-white py-3 rounded-full font-bold text-xs shadow transition-all active:scale-95"
            >
              Open My Worker Portal →
            </Link>

            {editLinkUrl && (
              <>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(saveWaText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full bg-[#25D366] hover:bg-[#20BA5A] text-white py-3 rounded-full font-bold text-xs shadow transition-all active:scale-95"
                >
                  Save Backup Link to My WhatsApp
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(editLinkUrl);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2500);
                    } catch {
                      // Ignore clipboard failures
                    }
                  }}
                  className="w-full bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] py-2.5 rounded-full font-semibold text-xs transition-all"
                >
                  {copiedLink ? "✓ Backup Link Copied!" : "Copy Backup Edit Link"}
                </button>
              </>
            )}

            <Link
              href="/"
              className="block w-full bg-[#0F172A] hover:bg-black text-white py-3 rounded-full font-semibold text-xs shadow transition-all active:scale-95"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-24">
      {/* Header */}
      <div className="bg-white border-b border-[#E8E3DA] sticky top-0 z-30 px-4 py-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/"
              className="w-10 h-10 rounded-full border border-[#E8E3DA] flex items-center justify-center hover:bg-[#FBF9F5] active:scale-95 transition-all text-[#0F172A] shrink-0"
              aria-label="Back to home"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-[#0F172A] tracking-tight truncate">
                {lang === "te" ? "కార్మికుల ఉచిత నమోదు" : "Join Work Adda"}
              </h1>
              <p className="text-[11px] text-[#64748B]">
                Step {step} of 3 • 100% Free
              </p>
            </div>
          </div>

          <LanguageToggle variant="light" />
        </div>

        {/* 3-Step Visual Progress Bar */}
        <div className="max-w-lg mx-auto mt-3 grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                if (s < step) {
                  setErrorMsg(null);
                  setStep(s as 1 | 2 | 3);
                }
              }}
              aria-label={`Step ${s}`}
              className={`h-1.5 rounded-full transition-all ${
                s <= step ? "bg-[#EA580C]" : "bg-[#E8E3DA]"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="px-4 mt-5 max-w-lg mx-auto">
        <form
          action={handleSubmit}
          className="bg-white p-5 sm:p-6 rounded-2xl shadow-[0_2px_12px_rgba(0,0,0,0.06)] border border-[#E8E3DA] space-y-4"
        >
          {errorMsg && (
            <div className="bg-[#FFF7ED] text-[#EA580C] p-3.5 rounded-xl text-xs font-semibold border border-[#FED7AA] flex items-center gap-2">
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </div>
          )}

          {/* STEP 1: Basics & Trade */}
          <div className={step === 1 ? "space-y-4" : "hidden"}>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {lang === "te" ? "1. మీ పేరు & వృత్తి" : "1. Your Name & Trade"}
              </h2>
              <p className="text-xs text-[#64748B]">
                Customers call or WhatsApp you directly — 0% commission.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                Full Name (పేరు) <span className="text-[#EA580C]">*</span>
              </label>
              <input
                name="fullName"
                required
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => handleNameBlur(fullName, setFullNameTelugu)}
                placeholder="ex: Ramesh Kumar"
                className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                Telugu Name (తెలుగులో పేరు) <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
              </label>
              <input
                name="fullNameTelugu"
                type="text"
                value={fullNameTelugu}
                onChange={(e) => setFullNameTelugu(e.target.value)}
                placeholder="ex: రమేష్ కుమార్"
                className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] bg-[#FBF9F5]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Mobile Number <span className="text-[#EA580C]">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3.5 text-xs font-bold text-[#64748B]">+91</span>
                  <input
                    name="phone"
                    required
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern={INDIAN_MOBILE_PATTERN}
                    title={INDIAN_MOBILE_INPUT_TITLE}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="10-digit mobile"
                    className="w-full border border-[#E8E3DA] rounded-xl pl-12 pr-3 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  WhatsApp <span className="text-xs font-normal text-[#64748B]">(If different)</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3.5 text-xs font-bold text-[#64748B]">+91</span>
                  <input
                    name="whatsappPhone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    placeholder="Same as mobile"
                    className="w-full border border-[#E8E3DA] rounded-xl pl-12 pr-3 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-[#0F172A]">
                  Select Services (సేవలు) <span className="text-[#EA580C]">*</span>
                </label>
                {selectedSlugs.length > 0 && (
                  <span className="text-[11px] font-bold text-[#EA580C]">
                    {selectedSlugs.length} selected
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto border border-[#E8E3DA] rounded-xl p-2 bg-[#FBF9F5]">
                {categories.map((c) => {
                  const checked = selectedSlugs.includes(c.slug);
                  const catText = pickBilingualText(lang, c.nameEnglish, c.nameTelugu);
                  return (
                    <label
                      key={c.slug}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all active:scale-[0.98] ${
                        checked
                          ? "bg-[#FFF7ED] border-[#EA580C] text-[#0F172A] shadow-xs"
                          : "bg-white border-[#E8E3DA] hover:border-[#B0B0B0]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="category"
                        value={c.slug}
                        checked={checked}
                        onChange={() => toggleCategory(c.slug)}
                        className="sr-only"
                      />
                      <span className="text-lg shrink-0">{c.icon}</span>
                      <span className="text-xs font-semibold leading-tight line-clamp-2">
                        {catText.primary}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={goNext}
              className="w-full bg-[#0F172A] hover:bg-black text-white py-3.5 rounded-full font-bold text-sm shadow transition-all active:scale-95"
            >
              Continue →
            </button>
          </div>

          {/* STEP 2: Area & Experience */}
          <div className={step === 2 ? "space-y-4" : "hidden"}>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {lang === "te" ? "2. ప్రాంతం & అనుభవం" : "2. Area, Experience & Rate"}
              </h2>
              <p className="text-xs text-[#64748B]">
                Helps nearby customers in Sircilla find you first.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                Area in Sircilla (ప్రాంతం) <span className="text-[#EA580C]">*</span>
              </label>
              <select
                name="locality"
                required
                value={selectedLocalityId}
                onChange={(e) => setSelectedLocalityId(e.target.value)}
                className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] bg-white cursor-pointer"
              >
                <option value="">Select your area...</option>
                {!hasAllSircilla && (
                  <option value={ALL_SIRCILLA_SENTINEL}>
                    🌐 {ALL_SIRCILLA_NAME_EN} ({ALL_SIRCILLA_NAME_TE})
                  </option>
                )}
                {localities.map((l) => (
                  <option key={l.id} value={l.id}>
                    {isAllSircillaLocality(l)
                      ? `🌐 ${l.nameEnglish} (${l.nameTelugu})`
                      : `${l.nameEnglish} (${l.nameTelugu})`}
                  </option>
                ))}
              </select>
            </div>

            {isOtherLocality && (
              <div className="p-4 bg-[#FFF7ED] border border-[#FED7AA] rounded-xl space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Area Name (English) <span className="text-[#EA580C]">*</span>
                  </label>
                  <input
                    name="customLocality"
                    type="text"
                    required={isOtherLocality}
                    value={customLocality}
                    onChange={(e) => setCustomLocality(e.target.value)}
                    onBlur={() => handleNameBlur(customLocality, setCustomLocalityTelugu)}
                    placeholder="ex: Gandhinagar"
                    className="w-full border border-[#E8E3DA] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#0F172A] mb-1">
                    Area Name (తెలుగులో) <span className="text-[#EA580C]">*</span>
                  </label>
                  <input
                    name="customLocalityTelugu"
                    type="text"
                    required={isOtherLocality}
                    value={customLocalityTelugu}
                    onChange={(e) => setCustomLocalityTelugu(e.target.value)}
                    placeholder="ex: గాంధీనగర్"
                    className="w-full border border-[#E8E3DA] rounded-xl px-4 py-2.5 text-sm text-[#0F172A] bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                Years of Experience (అనుభవం)
              </label>
              <input
                name="experience"
                type="number"
                min={0}
                max={60}
                placeholder="ex: 5"
                className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
              />
            </div>

            <VisitingChargeField />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Working Hours <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
                </label>
                <input
                  name="timings"
                  type="text"
                  placeholder="ex: 8 AM - 8 PM"
                  className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Languages Spoken
                </label>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {["Telugu", "Hindi", "English"].map((language) => (
                    <label
                      key={language}
                      className="inline-flex items-center gap-1.5 bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl px-2.5 py-2 text-xs font-bold text-[#0F172A] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        name="languages"
                        value={language}
                        defaultChecked={language === "Telugu"}
                        className="accent-[#EA580C] w-3.5 h-3.5"
                      />
                      <span>{language}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                About Your Work (మీ గురించి) <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
              </label>
              <textarea
                name="bio"
                rows={3}
                placeholder="Skills, timings, or special work you handle..."
                className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] resize-none"
              />
            </div>

            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(1);
                }}
                className="w-28 bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] py-3.5 rounded-full font-bold text-xs transition-all"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex-1 bg-[#0F172A] hover:bg-black text-white py-3.5 rounded-full font-bold text-sm shadow transition-all active:scale-95"
              >
                Continue →
              </button>
            </div>
          </div>

          {/* STEP 3: 4-Digit Edit PIN & Photos */}
          <div className={step === 3 ? "space-y-4" : "hidden"}>
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">
                {lang === "te" ? "3. 4-అంకెల పిన్ & ఫోటోలు" : "3. Set 4-Digit PIN & Photos"}
              </h2>
              <p className="text-xs text-[#64748B]">
                Your free 4-digit PIN lets you edit photos or pause anytime.
              </p>
            </div>

            <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-2xl p-4 space-y-2">
              <label className="block text-xs font-bold text-[#0F172A]">
                Create 4-Digit Edit PIN (4-అంకెల పిన్) <span className="text-[#EA580C]">*</span>
              </label>
              <input
                name="editPin"
                type="password"
                inputMode="numeric"
                required
                maxLength={4}
                pattern="^\d{4}$"
                value={editPin}
                onChange={(e) => setEditPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="••••"
                className="w-full bg-white border border-[#FED7AA] rounded-xl px-4 py-3 text-center text-xl font-mono tracking-[0.6em] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/30 focus:border-[#EA580C]"
              />
              <p className="text-[11px] text-[#334155]">
                Remember these 4 digits to manage your profile anytime — 100% free, no SMS needed.
              </p>
            </div>

            <ProfilePhotoField />
            <WorkPhotosField />

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setStep(2);
                }}
                className="w-28 bg-[#FBF9F5] hover:bg-[#E8E3DA] text-[#0F172A] border border-[#E8E3DA] py-3.5 rounded-full font-bold text-xs transition-all"
              >
                ← Back
              </button>
              <button
                disabled={isPending}
                type="submit"
                className="flex-1 bg-[#EA580C] hover:bg-[#C2410C] text-white py-3.5 rounded-full font-bold text-sm shadow-md transition-all active:scale-95 disabled:opacity-70"
              >
                {isPending ? "Submitting..." : "Submit Registration ✓"}
              </button>
            </div>

            <p className="text-center text-[11px] text-[#64748B]">
              By registering, you consent to customers calling or messaging your listed number directly.
            </p>
          </div>

          <p className="text-center text-xs text-[#64748B] pt-3 border-t border-[#E8E3DA]">
            Already registered?{" "}
            <Link href="/manage" className="font-bold text-[#EA580C] hover:underline">
              Open Worker Portal →
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

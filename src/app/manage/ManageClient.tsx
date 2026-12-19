"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  checkWorkerPortalAccount,
  getOwnEditLinkPath,
  loginWithWorkerPin,
  logoutWorker,
  requestFreeMagicLink,
  requestWorkerOtp,
  setOwnWorkerPin,
  toggleOwnAvailability,
  toggleOwnVisibility,
  updateOwnWorkerProfile,
  verifyWorkerOtp,
} from "@/app/actions/workerPortal";
import {
  ALL_SIRCILLA_NAME_EN,
  ALL_SIRCILLA_NAME_TE,
  ALL_SIRCILLA_SENTINEL,
  isAllSircillaLocality,
} from "@/lib/locality";
import { parseWorkerBio } from "@/lib/workerBio";
import { ProfilePhotoField, WorkPhotosField } from "@/components/ImageUpload";
import VisitingChargeField from "@/components/VisitingChargeField";
import VisitingCardDownload from "@/components/VisitingCardDownload";
import StatusLegendTrigger from "@/components/StatusLegendTrigger";
import { IconClock, IconShieldCheck } from "@/components/Icons";
import { INDIAN_MOBILE_INPUT_TITLE, INDIAN_MOBILE_PATTERN } from "@/lib/whatsapp";

interface ManageClientProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialWorker: any | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  localities: any[];
  smsOtpEnabled: boolean;
  supportWhatsapp: string;
  expiredError?: boolean;
}

type AuthStep = "PHONE" | "PIN" | "LEGACY_LINK" | "OTP";

export default function ManageClient({
  initialWorker,
  localities,
  smsOtpEnabled,
  supportWhatsapp,
  expiredError = false,
}: ManageClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Auth flow state
  const [step, setStep] = useState<AuthStep>("PHONE");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [otp, setOtp] = useState("");
  const [foundWorkerName, setFoundWorkerName] = useState<string>("");
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [notRegistered, setNotRegistered] = useState(false);
  const [linkRequestSent, setLinkRequestSent] = useState<{
    workerName: string;
    phone: string;
  } | null>(null);

  // Dashboard state
  const [worker, setWorker] = useState(initialWorker);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [newPin, setNewPin] = useState("");
  const [pinSavedMsg, setPinSavedMsg] = useState<string | null>(null);
  const [savingOwnLink, setSavingOwnLink] = useState(false);
  const [ownLinkMessage, setOwnLinkMessage] = useState<string | null>(null);

  useEffect(() => {
    setWorker(initialWorker);
  }, [initialWorker]);

  const cleanPhone = phone.replace(/\D/g, "").slice(-10);
  const cleanSupport = supportWhatsapp.replace(/\D/g, "").slice(-10);

  const handleCheckPhone = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setNotRegistered(false);
    setLinkRequestSent(null);
    startTransition(async () => {
      const res = await checkWorkerPortalAccount(cleanPhone);
      if (!res.success) {
        setAuthError(res.error || "Enter a valid mobile number.");
        return;
      }
      if (!res.exists) {
        setNotRegistered(true);
        setAuthError(`No profile found for +91 ${cleanPhone}. Register free in 1 minute!`);
        return;
      }
      setFoundWorkerName(res.workerName || "Worker");
      if (res.hasPin) {
        setStep("PIN");
      } else {
        setStep("LEGACY_LINK");
      }
    });
  };

  const handlePinLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    startTransition(async () => {
      const res = await loginWithWorkerPin(cleanPhone, pin);
      if (res.success) {
        router.refresh();
      } else {
        setAuthError(res.error || "Incorrect PIN.");
      }
    });
  };

  const handleRequestMagicLink = () => {
    setAuthError(null);
    startTransition(async () => {
      const res = await requestFreeMagicLink(cleanPhone);
      if (res.success) {
        setLinkRequestSent({
          workerName: res.workerName || foundWorkerName || "Worker",
          phone: cleanPhone,
        });
      } else {
        setAuthError(res.error || "Could not submit edit link request.");
        setNotRegistered(Boolean((res as { notRegistered?: boolean }).notRegistered));
      }
    });
  };

  const handleRequestOtp = () => {
    setAuthError(null);
    setDevOtpHint(null);
    startTransition(async () => {
      const res = await requestWorkerOtp(cleanPhone);
      if (res.success) {
        if (res.devOtp) setDevOtpHint(res.devOtp);
        setStep("OTP");
      } else {
        setAuthError(res.error || "Could not send OTP.");
      }
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    startTransition(async () => {
      const res = await verifyWorkerOtp(cleanPhone, otp);
      if (res.success) {
        router.refresh();
      } else {
        setAuthError(res.error || "Invalid OTP.");
      }
    });
  };

  const handleSavePin = (e: React.FormEvent) => {
    e.preventDefault();
    setPinSavedMsg(null);
    setSaveError(null);
    startTransition(async () => {
      const res = await setOwnWorkerPin(newPin);
      if (res.success) {
        setWorker((prev: typeof worker) => (prev ? { ...prev, hasPin: true } : prev));
        setNewPin("");
        setPinSavedMsg("✅ 4-digit PIN saved! Use Phone + PIN anytime for instant login.");
      } else {
        setSaveError(res.error || "Could not save PIN.");
      }
    });
  };

  const handleSaveOwnEditLink = async () => {
    setSavingOwnLink(true);
    setOwnLinkMessage(null);
    try {
      const res = await getOwnEditLinkPath();
      if (res.success && res.path && typeof window !== "undefined") {
        const fullUrl = `${window.location.origin}${res.path}`;
        const waText = `My Work Adda Sircilla 1-Tap Edit Link (keep private):\n${fullUrl}`;
        try {
          await navigator.clipboard.writeText(fullUrl);
        } catch {
          // Ignore clipboard failures
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(waText)}`, "_blank", "noopener,noreferrer");
        setOwnLinkMessage("✓ Edit link copied! Save it in your WhatsApp.");
      }
    } finally {
      setSavingOwnLink(false);
    }
  };

  const handleSaveProfile = (formData: FormData) => {
    setSaveMessage(null);
    setSaveError(null);
    startTransition(async () => {
      const res = await updateOwnWorkerProfile(formData);
      if (res.success) {
        setSaveMessage("✅ Profile updated! (ప్రొఫైల్ అప్‌డేట్ చేయబడింది)");
        router.refresh();
      } else {
        setSaveError(res.error || "Could not save changes.");
      }
    });
  };

  const handleToggleVisibility = () => {
    setSaveMessage(null);
    setSaveError(null);
    startTransition(async () => {
      const res = await toggleOwnVisibility();
      if (res.success && res.status) {
        setWorker((prev: typeof worker) => (prev ? { ...prev, status: res.status } : prev));
        setSaveMessage(
          res.status === "APPROVED"
            ? "Your profile is now live to customers."
            : "Your profile is paused and hidden from search."
        );
      } else {
        setSaveError(res.error || "Could not update visibility.");
      }
    });
  };

  const handleToggleAvailability = () => {
    setSaveMessage(null);
    setSaveError(null);
    startTransition(async () => {
      const res = await toggleOwnAvailability();
      if (res.success && res.availability) {
        const parsed = parseWorkerBio(worker?.bio);
        const nextHeaders = [
          parsed.visitingCharge ? `Starting Rate: ${parsed.visitingCharge}` : "",
          res.availability === "busy" ? "Availability: Busy" : "",
          parsed.timings ? `Timings: ${parsed.timings}` : "",
        ].filter(Boolean);
        const nextBio =
          nextHeaders.length > 0 && parsed.cleanBio
            ? `${nextHeaders.join("\n")}\n\n${parsed.cleanBio}`
            : nextHeaders.length > 0
            ? nextHeaders.join("\n")
            : parsed.cleanBio || null;

        setWorker((prev: typeof worker) => (prev ? { ...prev, bio: nextBio } : prev));
        setSaveMessage(
          res.availability === "available"
            ? "Marked Available Today — customers will see you active."
            : "Marked Busy Today — profile remains searchable without hiding."
        );
        router.refresh();
      } else {
        setSaveError(res.error || "Could not update availability.");
      }
    });
  };

  const handleLogout = () => {
    startTransition(async () => {
      await logoutWorker();
      setWorker(null);
      setStep("PHONE");
      setPin("");
      setOtp("");
      router.refresh();
    });
  };

  if (!worker) {
    const requestText = cleanPhone
      ? `Hi Work Adda Admin, please send my profile edit link for +91 ${cleanPhone}.`
      : "Hi Work Adda Admin, please send my profile edit link.";

    return (
      <div className="max-w-md mx-auto px-4 mt-7">
        <div className="bg-white border border-[#E8E3DA] rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] space-y-5">
          <div className="text-center">
            <div className="w-14 h-14 bg-[#FFF7ED] text-[#EA580C] rounded-2xl flex items-center justify-center mx-auto mb-3 border border-[#FED7AA]">
              <IconShieldCheck className="w-7 h-7" />
            </div>
            <h2 className="text-lg font-bold text-[#0F172A]">
              Worker Self-Service Portal
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              కార్మికుల ప్రొఫైల్ మార్పులు — 100% ఉచితం
            </p>
          </div>

          {expiredError && (
            <div className="bg-amber-50 text-amber-800 border border-amber-200 rounded-xl p-3 text-xs font-semibold">
              ⚠️ This edit link expired. Enter your mobile number below to log in with PIN or request a fresh link.
            </div>
          )}

          {authError && (
            <div className="bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] rounded-xl p-3 text-xs font-semibold space-y-2">
              <p>⚠️ {authError}</p>
              {notRegistered && (
                <Link
                  href="/register"
                  className="inline-block bg-[#EA580C] text-white px-4 py-1.5 rounded-full text-[11px] font-bold"
                >
                  Register Profile Free →
                </Link>
              )}
            </div>
          )}

          {devOtpHint && (
            <div className="bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] rounded-xl p-3 text-xs font-semibold">
              Dev Mode OTP: <span className="font-mono font-bold">{devOtpHint}</span>
            </div>
          )}

          {step === "PHONE" && (
            <form onSubmit={handleCheckPhone} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Registered Mobile Number (మీ మొబైల్ నంబర్)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3.5 text-xs font-bold text-[#64748B]">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={10}
                    pattern={INDIAN_MOBILE_PATTERN}
                    title={INDIAN_MOBILE_INPUT_TITLE}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full border border-[#E8E3DA] rounded-xl pl-12 pr-4 py-3 text-sm text-[#0F172A] placeholder-[#B0B0B0] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-[#EA580C] hover:bg-[#C2410C] text-white py-3.5 rounded-full font-bold text-sm shadow transition active:scale-95 disabled:opacity-60"
              >
                {isPending ? "Checking..." : "Continue →"}
              </button>
            </form>
          )}

          {step === "PIN" && (
            <form onSubmit={handlePinLogin} className="space-y-4">
              <div className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl p-3 text-xs text-[#334155]">
                Welcome back, <strong className="text-[#0F172A]">{foundWorkerName}</strong> (+91 {cleanPhone})
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Enter Your 4-Digit Edit PIN (4-అంకెల పిన్)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  required
                  autoFocus
                  maxLength={4}
                  pattern="^\d{4}$"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  placeholder="••••"
                  className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-center text-xl font-mono tracking-[0.6em] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-[#0F172A] hover:bg-black text-white py-3.5 rounded-full font-bold text-sm shadow transition active:scale-95 disabled:opacity-60"
              >
                {isPending ? "Verifying..." : "Unlock My Profile ✓"}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep("PHONE");
                    setPin("");
                    setAuthError(null);
                  }}
                  className="font-semibold text-[#64748B] hover:text-[#0F172A]"
                >
                  ← Change number
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setStep("LEGACY_LINK");
                  }}
                  className="font-bold text-[#EA580C] hover:underline"
                >
                  Forgot PIN?
                </button>
              </div>
            </form>
          )}

          {step === "LEGACY_LINK" && (
            linkRequestSent ? (
              <div className="space-y-4 text-center">
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 space-y-1.5">
                  <p className="text-sm font-bold text-[#059669]">
                    ✅ Edit Link Requested for {linkRequestSent.workerName}!
                  </p>
                  <p className="text-xs text-[#334155] leading-relaxed">
                    Your request for <strong>+91 {linkRequestSent.phone}</strong> is queued with Work Adda Admin. Once you open your WhatsApp link, you can set a <strong>4-digit PIN</strong> for instant login next time!
                  </p>
                </div>

                {cleanSupport && (
                  <a
                    href={`https://wa.me/91${cleanSupport}?text=${encodeURIComponent(requestText)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full bg-[#25D366] hover:bg-[#20BA5A] text-white py-3.5 rounded-full font-bold text-sm text-center shadow transition active:scale-95"
                  >
                    Ping Admin on WhatsApp Now
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setStep("PHONE");
                    setLinkRequestSent(null);
                    setAuthError(null);
                  }}
                  className="w-full text-xs font-semibold text-[#64748B] hover:text-[#0F172A] py-1"
                >
                  ← Back
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl p-3.5 text-xs text-[#334155] leading-relaxed">
                  Hi <strong>{foundWorkerName}</strong> (+91 {cleanPhone}) — request a free <strong>1-tap WhatsApp edit link</strong> from Work Adda Admin (valid 30 days). Once inside, set your 4-digit PIN for instant future logins!
                </div>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleRequestMagicLink}
                  className="w-full bg-[#EA580C] hover:bg-[#C2410C] text-white py-3.5 rounded-full font-bold text-sm shadow transition active:scale-95 disabled:opacity-60"
                >
                  {isPending ? "Sending Request..." : "Request 1-Tap WhatsApp Edit Link"}
                </button>

                {smsOtpEnabled && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleRequestOtp}
                    className="w-full bg-[#0F172A] hover:bg-black text-white py-3 rounded-full font-bold text-xs shadow transition active:scale-95 disabled:opacity-60"
                  >
                    Or Verify via SMS OTP
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setStep("PHONE");
                    setAuthError(null);
                  }}
                  className="w-full text-xs font-semibold text-[#64748B] hover:text-[#0F172A] py-1"
                >
                  ← Change mobile number
                </button>
              </div>
            )
          )}

          {step === "OTP" && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
                  Enter 6-Digit OTP sent to +91 {cleanPhone}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  pattern="^\d{6}$"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit OTP"
                  className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-center text-lg font-mono tracking-widest text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-[#0F172A] hover:bg-black text-white py-3.5 rounded-full font-bold text-sm shadow transition active:scale-95 disabled:opacity-60"
              >
                {isPending ? "Verifying..." : "Verify & Continue"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("PHONE");
                  setOtp("");
                  setAuthError(null);
                }}
                className="w-full text-xs font-semibold text-[#64748B] hover:text-[#0F172A] py-1"
              >
                ← Change mobile number
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-[#E8E3DA] text-center text-xs text-[#64748B]">
            New to Work Adda?{" "}
            <Link href="/register" className="font-bold text-[#EA580C] hover:underline">
              Register Free →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { visitingCharge, availability, timings, partner, vouchNote, cleanBio } = parseWorkerBio(worker.bio);
  const currentLanguages: string[] =
    Array.isArray(worker.languages) && worker.languages.length > 0
      ? worker.languages
      : ["Telugu"];
  const canToggleVisibility = worker.status === "APPROVED" || worker.status === "INACTIVE";
  const hasPhoto = Boolean(worker.profilePhotoUrl);
  const hasWorkPhotos = Array.isArray(worker.workPhotos) && worker.workPhotos.length > 0;
  const hasRate = Boolean(visitingCharge);
  const hasPin = Boolean(worker.hasPin);
  const completedSteps = [hasPhoto, hasWorkPhotos, hasRate, hasPin].filter(Boolean).length;

  return (
    <div className="max-w-lg mx-auto px-4 mt-5 space-y-4">
      {/* Status & Visibility Banner */}
      <div className="bg-white border border-[#E8E3DA] rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs text-[#64748B] block">Logged in as +91 {worker.phone}</span>
            <h2 className="text-lg font-bold text-[#0F172A]">{worker.fullName}</h2>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isPending}
            className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] border border-[#E8E3DA] px-3 py-1.5 rounded-full"
          >
            Log out
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8E3DA]">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                worker.status === "APPROVED"
                  ? "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]"
                  : worker.status === "INACTIVE"
                  ? "bg-slate-100 text-slate-700 border-slate-200"
                  : worker.status === "PENDING"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  worker.status === "APPROVED"
                    ? "bg-[#059669]"
                    : worker.status === "INACTIVE"
                    ? "bg-slate-500"
                    : worker.status === "PENDING"
                    ? "bg-amber-500"
                    : "bg-red-500"
                }`}
              />
              <span>
                {worker.status === "APPROVED"
                  ? "Live & Visible"
                  : worker.status === "INACTIVE"
                  ? "Paused (Hidden)"
                  : worker.status === "PENDING"
                  ? "Under Review"
                  : worker.status}
              </span>
            </span>
            <StatusLegendTrigger variant="worker" />

            {worker.status === "APPROVED" && (
              <Link
                href={`/worker/${worker.slug}`}
                className="text-xs font-semibold text-[#EA580C] hover:underline"
              >
                View Profile ↗
              </Link>
            )}
          </div>

          {canToggleVisibility && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAvailability}
                disabled={isPending}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition disabled:opacity-60 inline-flex items-center gap-1.5 ${
                  availability === "busy"
                    ? "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100"
                    : "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0] hover:bg-[#D1FAE5]"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    availability === "busy" ? "bg-amber-500" : "bg-[#059669]"
                  }`}
                />
                <span>{availability === "busy" ? "Busy Today" : "Available Today"}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleVisibility}
                disabled={isPending}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-[#0F172A] text-[#0F172A] hover:bg-[#0F172A] hover:text-white transition disabled:opacity-60"
              >
                {worker.status === "APPROVED" ? "Pause Listing" : "Resume Listing"}
              </button>
            </div>
          )}
        </div>

        {worker.status === "REJECTED" && worker.rejectionReason && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
            Reason: {worker.rejectionReason}
          </p>
        )}

        {/* Quick Analytics */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <div className="bg-[#FBF9F5] rounded-xl p-2.5 text-center border border-[#E8E3DA]">
            <span className="text-base font-extrabold text-[#0F172A] block">
              {worker.profileViews || 0}
            </span>
            <span className="text-[11px] text-[#64748B]">Views</span>
          </div>
          <div className="bg-[#FBF9F5] rounded-xl p-2.5 text-center border border-[#E8E3DA]">
            <span className="text-base font-extrabold text-[#0F172A] block">
              {worker.callClicks || 0}
            </span>
            <span className="text-[11px] text-[#64748B]">Calls</span>
          </div>
          <div className="bg-[#FBF9F5] rounded-xl p-2.5 text-center border border-[#E8E3DA]">
            <span className="text-base font-extrabold text-[#0F172A] block">
              {worker.whatsappClicks || 0}
            </span>
            <span className="text-[11px] text-[#64748B]">WhatsApp</span>
          </div>
        </div>

        {/* Profile Completeness Strip */}
        <div className="bg-[#FAFAFA] border border-[#E8E3DA] rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-[#0F172A]">Profile Strength</span>
            <span className="font-bold text-[#EA580C]">{completedSteps}/4 Ready</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            <span className={hasPhoto ? "text-[#059669] font-semibold" : "text-[#64748B]"}>
              {hasPhoto ? "✓" : "○"} Profile Photo
            </span>
            <span className={hasWorkPhotos ? "text-[#059669] font-semibold" : "text-[#64748B]"}>
              {hasWorkPhotos ? "✓" : "○"} Work Photos
            </span>
            <span className={hasRate ? "text-[#059669] font-semibold" : "text-[#64748B]"}>
              {hasRate ? "✓" : "○"} Starting Rate
            </span>
            <span className={hasPin ? "text-[#059669] font-semibold" : "text-[#EA580C] font-semibold"}>
              {hasPin ? "✓" : "○"} 4-Digit Edit PIN
            </span>
          </div>
        </div>

        {worker.status === "APPROVED" && (
          <VisitingCardDownload
            fullName={worker.fullName}
            fullNameTelugu={worker.fullNameTelugu}
            phone={worker.phone}
            categoryNames={
              Array.isArray(worker.categories)
                ? worker.categories.map((c: { nameEnglish: string }) => c.nameEnglish).join(", ")
                : undefined
            }
            localityName={worker.locality?.nameEnglish}
            slug={worker.slug}
          />
        )}

        <div>
          <button
            type="button"
            onClick={handleSaveOwnEditLink}
            disabled={savingOwnLink}
            className="w-full bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#059669] border border-[#A7F3D0] py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <span>
              {savingOwnLink ? "Generating..." : "Save My 1-Tap Login Link to WhatsApp"}
            </span>
          </button>
          {ownLinkMessage && (
            <p className="text-[11px] text-[#059669] font-semibold text-center mt-1.5">
              {ownLinkMessage}
            </p>
          )}
        </div>
      </div>

      {/* 4-Digit Edit PIN Card */}
      <form
        onSubmit={handleSavePin}
        className={`border rounded-2xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-3 ${
          hasPin
            ? "bg-white border-[#E8E3DA]"
            : "bg-[#FFF7ED] border-[#FED7AA]"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A]">
              {hasPin ? "Change 4-Digit Edit PIN" : "Set Your 4-Digit Edit PIN"}
            </h3>
            <p className="text-[11px] text-[#64748B]">
              Log in anytime with Phone + PIN — 100% free, no admin wait.
            </p>
          </div>
        </div>

        {pinSavedMsg && (
          <div className="bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] rounded-xl p-2.5 text-xs font-semibold">
            {pinSavedMsg}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="password"
            inputMode="numeric"
            required
            maxLength={4}
            pattern="^\d{4}$"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            placeholder="4 digits"
            className="w-32 bg-white border border-[#E8E3DA] rounded-xl px-3 py-2.5 text-center text-sm font-mono tracking-[0.4em] text-[#0F172A] focus:outline-none focus:border-[#EA580C]"
          />
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 bg-[#0F172A] hover:bg-black text-white rounded-xl font-bold text-xs px-4 py-2.5 transition active:scale-95 disabled:opacity-60"
          >
            {hasPin ? "Update PIN" : "Save 4-Digit PIN"}
          </button>
        </div>
      </form>

      {/* Edit Form */}
      <form
        action={handleSaveProfile}
        className="bg-white border border-[#E8E3DA] rounded-2xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-4"
      >
        <h3 className="text-base font-bold text-[#0F172A]">
          Edit Profile Details (ప్రొఫైల్ మార్చుకోండి)
        </h3>

        {saveMessage && (
          <div className="bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] rounded-xl p-3 text-xs font-semibold">
            {saveMessage}
          </div>
        )}

        {saveError && (
          <div className="bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] rounded-xl p-3 text-xs font-semibold">
            ⚠️ {saveError}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
            Full Name (పేరు)
          </label>
          <input
            name="fullName"
            type="text"
            required
            defaultValue={worker.fullName}
            className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
            Telugu Name (తెలుగులో పేరు)
          </label>
          <input
            name="fullNameTelugu"
            type="text"
            defaultValue={worker.fullNameTelugu || ""}
            className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
            WhatsApp Number (వాట్సాప్ నంబర్)
          </label>
          <input
            name="whatsappPhone"
            type="tel"
            pattern={INDIAN_MOBILE_PATTERN}
            title={INDIAN_MOBILE_INPUT_TITLE}
            defaultValue={worker.whatsappPhone || worker.phone}
            className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
            Area in Sircilla (ప్రాంతం)
          </label>
          <select
            name="locality"
            defaultValue={worker.localityId}
            className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
          >
            {!localities.some(isAllSircillaLocality) && (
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

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
            Years of Experience (అనుభవం)
          </label>
          <input
            name="experience"
            type="number"
            min={0}
            defaultValue={worker.experienceYears}
            className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
          />
        </div>

        <VisitingChargeField initialValue={visitingCharge || ""} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Today&apos;s Status
            </label>
            <select
              name="availability"
              defaultValue={availability}
              className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
            >
              <option value="available">Available Today</option>
              <option value="busy">Busy Today</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F172A] mb-1.5 flex items-center gap-1.5">
              <IconClock className="w-3.5 h-3.5 text-[#EA580C]" />
              <span>Working Hours</span>
            </label>
            <input
              name="timings"
              type="text"
              defaultValue={timings || ""}
              placeholder="ex: 8 AM - 8 PM"
              className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-2">
            Languages Spoken (మాట్లాడే భాషలు)
          </label>
          <div className="flex flex-wrap gap-2">
            {["Telugu", "Hindi", "English"].map((language) => (
              <label
                key={language}
                className="inline-flex items-center gap-2 bg-[#FBF9F5] border border-[#E8E3DA] rounded-xl px-3.5 py-2 text-xs font-bold text-[#0F172A] cursor-pointer"
              >
                <input
                  type="checkbox"
                  name="languages"
                  value={language}
                  defaultChecked={currentLanguages.includes(language)}
                  className="accent-[#EA580C] w-4 h-4"
                />
                <span>{language}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Helper / Partner Name (Optional)
            </label>
            <input
              name="partnerName"
              type="text"
              maxLength={60}
              defaultValue={partner?.name || ""}
              placeholder="ex: Raju (Helper)"
              className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
              Partner Mobile (Optional)
            </label>
            <input
              name="partnerPhone"
              type="tel"
              inputMode="numeric"
              defaultValue={partner?.phone || ""}
              placeholder="10-digit number"
              className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
            Local Shop / Landmark Reference (Optional)
          </label>
          <input
            name="vouchNote"
            type="text"
            maxLength={80}
            defaultValue={vouchNote || ""}
            placeholder="ex: Laxmi Hardware, Gandhi Chowk"
            className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#0F172A] mb-1.5">
            About You / Bio (మీ గురించి)
          </label>
          <textarea
            name="bio"
            rows={3}
            defaultValue={cleanBio}
            className="w-full border border-[#E8E3DA] rounded-xl px-4 py-3 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] resize-none"
          />
        </div>

        <ProfilePhotoField initialUrl={worker.profilePhotoUrl || ""} />
        <WorkPhotosField
          initialUrls={(worker.workPhotos || []).map((p: { photoUrl: string }) => p.photoUrl)}
        />

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-[#EA580C] hover:bg-[#C2410C] text-white py-3.5 rounded-full font-bold text-sm shadow-md transition active:scale-95 disabled:opacity-60"
        >
          {isPending ? "Saving..." : "Save Changes (మార్పులు సేవ్ చేయండి)"}
        </button>
      </form>
    </div>
  );
}

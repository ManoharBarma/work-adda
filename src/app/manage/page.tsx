import type { Metadata } from "next";
import Link from "next/link";
import { getLocalities } from "@/app/actions/worker";
import { getLoggedInWorker } from "@/app/actions/workerPortal";
import LanguageToggle from "@/components/LanguageToggle";
import ManageClient from "./ManageClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Manage Worker Profile | Work Adda Sircilla",
  description:
    "Update your Work Adda profile, photos, starting rates, or availability.",
};

export default async function ManagePage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const [worker, localities] = await Promise.all([
    getLoggedInWorker(),
    getLocalities(),
  ]);

  const safeWorker = worker ? JSON.parse(JSON.stringify(worker)) : null;
  const safeLocalities = JSON.parse(JSON.stringify(localities));
  const smsOtpEnabled =
    Boolean(process.env.FAST2SMS_API_KEY) || process.env.NODE_ENV !== "production";
  const supportWhatsapp = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || "";
  const expiredError = searchParams?.error === "expired";

  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-28 md:pb-16">
      <div className="bg-[#FBF9F5]/90 backdrop-blur-xl border-b border-[#E8E3DA] sticky top-0 z-30 px-4 sm:px-6 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center hover:border-[#0F172A] tap-spring text-[#0F172A]"
              aria-label="Back to home"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">Worker Portal</h1>
              <p className="text-xs text-[#64748B]">కార్మికుల ప్రొఫైల్ నిర్వహణ</p>
            </div>
          </div>
          <LanguageToggle variant="light" />
        </div>
      </div>

      <ManageClient
        initialWorker={safeWorker}
        localities={safeLocalities}
        smsOtpEnabled={smsOtpEnabled}
        supportWhatsapp={supportWhatsapp}
        expiredError={expiredError}
      />
    </main>
  );
}

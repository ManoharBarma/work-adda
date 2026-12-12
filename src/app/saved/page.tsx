import type { Metadata } from "next";
import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";
import SavedWorkersClient from "./SavedWorkersClient";
import { IconArrowLeft } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Saved Workers | Work Adda Sircilla",
  description: "Quickly call or WhatsApp your saved local workers in Sircilla.",
};

export default function SavedWorkersPage() {
  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-28 md:pb-16">
      <div className="bg-[#FBF9F5]/90 backdrop-blur-xl border-b border-[#E8E3DA] sticky top-0 z-30 px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center hover:border-[#0F172A] tap-spring text-[#0F172A]"
              aria-label="Back to home"
            >
              <IconArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                Saved Shortlist
              </h1>
              <p className="text-xs text-[#64748B]">సేవ్ చేసిన కార్మికులు</p>
            </div>
          </div>
          <LanguageToggle variant="light" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-5">
        <SavedWorkersClient />
      </div>
    </main>
  );
}

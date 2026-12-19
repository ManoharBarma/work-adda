import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkerBySlug } from "@/app/actions/worker";
import { getSimilarWorkersForProfile } from "@/lib/publicDirectory";
import { isAllSircillaLocality } from "@/lib/locality";
import { parseWorkerBio } from "@/lib/workerBio";
import WorkerActions, { WorkerShareButton } from "./WorkerActions";
import ReportWorkerButton from "./ReportWorkerButton";
import SaveWorkerButton from "@/components/SaveWorkerButton";
import WorkPhotoGallery from "@/components/WorkPhotoGallery";
import CopyPhoneButton from "@/components/CopyPhoneButton";
import WorkerCard from "@/components/WorkerCard";
import LanguageToggle from "@/components/LanguageToggle";
import VisitingCardDownload from "@/components/VisitingCardDownload";
import {
  IconArrowLeft,
  IconCamera,
  IconCheck,
  IconClock,
  IconFlame,
  IconGlobe,
  IconPhone,
  IconPin,
  IconShieldCheck,
  IconUsers,
} from "@/components/Icons";
import { formatIndianPhone } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const data = await getWorkerBySlug(params.slug);

  if (!data || data.status !== "APPROVED") {
    return {
      title: "Worker Not Found | Work Adda",
    };
  }

  const categories = data.categories.map((c) => c.nameEnglish).join(", ");
  const title = `${data.fullName}${categories ? ` — ${categories}` : ""} in ${data.locality.nameEnglish} | Work Adda`;
  const description =
    data.bio ||
    `Contact ${data.fullName} (${categories}) in ${data.locality.nameEnglish}, Sircilla. ${data.experienceYears} years experience. Call or WhatsApp directly with zero commission.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "profile",
    },
  };
}

export default async function WorkerProfilePage({
  params,
}: {
  params: { slug: string };
}) {
  const data = await getWorkerBySlug(params.slug);

  if (!data || data.status !== "APPROVED") {
    notFound();
  }

  const categoryNames = data.categories.map((c) => c.nameEnglish).join(" · ");
  const categorySlug = data.categories[0]?.slug || "";
  const categoryIds = data.categories.map((c) => c.id);
  const similarWorkers = await getSimilarWorkersForProfile(
    data.id,
    categoryIds,
    data.localityId
  );
  const skills = data.skills.map((ws) => ws.skill.nameEnglish);
  const { visitingCharge, availability, timings, partner, vouchNote, cleanBio } = parseWorkerBio(data.bio);
  const about =
    cleanBio ||
    "Experienced and reliable worker available in Sircilla. Call or WhatsApp directly for availability and rates.";
  const totalInquiries = (data.callClicks || 0) + (data.whatsappClicks || 0);
  const languages = Array.isArray(data.languages) && data.languages.length > 0 ? data.languages : [];

  return (
    <main className="min-h-screen bg-[#FBF9F5] pb-32">
      {/* Frosted Sticky Header */}
      <div className="bg-[#FBF9F5]/90 backdrop-blur-xl border-b border-[#E8E3DA] sticky top-0 z-30 px-4 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <Link
            href={categorySlug ? `/category/${categorySlug}` : "/"}
            className="w-10 h-10 rounded-xl bg-white border border-[#E8E3DA] flex items-center justify-center hover:border-[#0F172A] tap-spring text-[#0F172A] shrink-0"
            aria-label="Back to workers list"
          >
            <IconArrowLeft className="w-5 h-5" />
          </Link>

          <div className="text-center min-w-0">
            <h1 className="text-sm font-extrabold text-[#0F172A] tracking-tight truncate">
              {data.fullName}
            </h1>
            <p className="text-[11px] text-[#64748B]">Sircilla Craft Profile</p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <LanguageToggle variant="light" />
            <SaveWorkerButton workerId={data.id} className="w-10 h-10" />
            <VisitingCardDownload
              compact
              fullName={data.fullName}
              fullNameTelugu={data.fullNameTelugu}
              phone={data.phone}
              categoryNames={categoryNames}
              localityName={data.locality.nameEnglish}
              slug={data.slug}
            />
            <WorkerShareButton
              workerId={data.id}
              workerName={data.fullName}
              category={categoryNames}
              locality={data.locality.nameEnglish}
            />
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-5 space-y-4">
        {/* Hero Profile Card */}
        <div className="bg-white rounded-3xl border border-[#E8E3DA] overflow-hidden shadow-[0_8px_28px_rgba(15,23,42,0.06)]">
          <div className="bg-[#0F172A] px-6 py-6 text-white relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#EA580C]/25 blur-2xl pointer-events-none" />
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4 text-center sm:text-left">
              {data.profilePhotoUrl ? (
                <Image
                  src={data.profilePhotoUrl}
                  alt={data.fullName}
                  width={88}
                  height={88}
                  unoptimized
                  className="w-[88px] h-[88px] rounded-2xl object-cover mx-auto sm:mx-0 border-2 border-white/25 shadow-md shrink-0"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center font-extrabold text-3xl mx-auto sm:mx-0 shadow-md shrink-0">
                  {data.fullName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-1.5">
                <h2 className="text-2xl font-extrabold tracking-tight text-white">
                  {data.fullName}
                </h2>
                {data.fullNameTelugu && (
                  <p className="text-sm text-slate-300 font-medium leading-relaxed">
                    {data.fullNameTelugu}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-1">
                  <span className="inline-flex items-center bg-[#EA580C] text-white px-3 py-1 rounded-full text-xs font-bold">
                    {categoryNames}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                      availability === "busy"
                        ? "bg-amber-500/20 text-amber-200 border-amber-400/30"
                        : "bg-emerald-500/20 text-emerald-200 border-emerald-400/30"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        availability === "busy" ? "bg-amber-400" : "bg-emerald-400"
                      }`}
                    />
                    <span>{availability === "busy" ? "Busy Today" : "Available Today"}</span>
                  </span>
                  {data.mobileVerified && (
                    <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2.5 py-1 rounded-full text-xs font-bold">
                      <IconCheck className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  )}
                  {data.communityVerified && (
                    <span className="inline-flex items-center gap-1 bg-white/10 text-[#FED7AA] border border-white/20 px-2.5 py-1 rounded-full text-xs font-bold">
                      <IconShieldCheck className="w-3.5 h-3.5" />
                      <span>Local Vouch</span>
                    </span>
                  )}
                  {totalInquiries > 0 && (
                    <span className="inline-flex items-center gap-1 bg-white/10 text-slate-200 px-2.5 py-1 rounded-full text-xs font-bold">
                      <IconFlame className="w-3.5 h-3.5 text-[#FB923C]" />
                      <span>{totalInquiries} Contacts</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex justify-center sm:justify-start">
              <CopyPhoneButton phone={data.phone} />
            </div>

            <div className={`grid gap-3 ${visitingCharge ? "grid-cols-3" : "grid-cols-2"}`}>
              <div className="bg-[#FBF9F5] rounded-2xl p-3.5 border border-[#E8E3DA]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Experience
                </span>
                <span className="text-base font-extrabold text-[#0F172A] mt-0.5 block">
                  {data.experienceYears} {data.experienceYears === 1 ? "Year" : "Years"}
                </span>
                <span className="text-[11px] text-[#64748B]">అనుభవం</span>
              </div>

              <div className="bg-[#FBF9F5] rounded-2xl p-3.5 border border-[#E8E3DA]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Area
                </span>
                <span className="text-xs font-extrabold text-[#0F172A] flex items-center gap-1 mt-1 truncate">
                  {isAllSircillaLocality(data.locality) ? (
                    <IconGlobe className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                  ) : (
                    <IconPin className="w-3.5 h-3.5 text-[#EA580C] shrink-0" />
                  )}
                  <span className="truncate">{data.locality.nameEnglish}</span>
                </span>
                <span className="text-[11px] text-[#64748B] block truncate mt-0.5 leading-relaxed">
                  {data.locality.nameTelugu}
                </span>
              </div>

              {visitingCharge && (
                <div className="bg-[#ECFDF5] rounded-2xl p-3.5 border border-[#A7F3D0]">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669] block">
                    Start Rate
                  </span>
                  <span className="text-sm font-extrabold text-[#059669] block truncate mt-0.5">
                    {visitingCharge}
                  </span>
                  <span className="text-[11px] text-[#059669]/80 block truncate">ప్రారంభ ఛార్జీ</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs space-y-3">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#64748B]">
            About · గురించి
          </h3>
          <p className="text-sm text-[#334155] leading-relaxed whitespace-pre-line">{about}</p>
          {(timings || languages.length > 0 || vouchNote) && (
            <div className="pt-2 border-t border-[#F3EFE8] flex flex-wrap items-center gap-2 text-xs">
              {timings && (
                <span className="inline-flex items-center gap-1.5 bg-[#FBF9F5] border border-[#E8E3DA] px-3 py-1.5 rounded-xl font-bold text-[#0F172A]">
                  <IconClock className="w-3.5 h-3.5 text-[#EA580C]" />
                  <span>{timings}</span>
                </span>
              )}
              {languages.map((l) => (
                <span
                  key={l}
                  className="bg-[#FFF7ED] text-[#EA580C] border border-[#FED7AA] px-3 py-1.5 rounded-xl font-bold"
                >
                  Speaks {l}
                </span>
              ))}
              {vouchNote && (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold border ${
                    data.communityVerified
                      ? "bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]"
                      : "bg-[#FBF9F5] text-[#334155] border-[#E8E3DA]"
                  }`}
                >
                  <IconShieldCheck
                    className={`w-3.5 h-3.5 shrink-0 ${
                      data.communityVerified ? "text-[#059669]" : "text-[#64748B]"
                    }`}
                  />
                  <span>
                    {data.communityVerified ? "Vouched by " : "Local Ref: "}
                    {vouchNote}
                  </span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* Linked Helper / Partner Card */}
        {partner && (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-4 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] flex items-center justify-center shrink-0">
                <IconUsers className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Regular Helper / Partner
                </span>
                <p className="text-sm font-extrabold text-[#0F172A] truncate">
                  {partner.name}
                </p>
                <p className="text-[11px] font-mono text-[#64748B]">
                  +91 {formatIndianPhone(partner.phone)}
                </p>
              </div>
            </div>
            <a
              href={`tel:${partner.phone}`}
              className="shrink-0 h-9 px-3.5 bg-[#0F172A] hover:bg-[#1E293B] text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 tap-spring"
            >
              <IconPhone className="w-3.5 h-3.5" />
              <span>Call</span>
            </a>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#64748B] mb-3">
              Skills &amp; Services · నైపుణ్యాలు
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={index}
                  className="bg-[#FBF9F5] text-[#0F172A] border border-[#E8E3DA] px-3.5 py-1.5 rounded-xl text-xs font-bold"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Work Gallery */}
        {data.workPhotos && data.workPhotos.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#E8E3DA] p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#64748B] flex items-center gap-1.5">
                <IconCamera className="w-4 h-4 text-[#EA580C]" />
                <span>Work Photos · పని ఫోటోలు</span>
              </h3>
              <span className="text-[11px] font-semibold text-[#64748B]">Tap to zoom</span>
            </div>
            <WorkPhotoGallery photos={data.workPhotos} workerName={data.fullName} />
          </div>
        )}

        {/* Direct Guarantee */}
        <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 flex items-start gap-3">
          <IconShieldCheck className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-extrabold text-[#065F46]">
              Direct Contact · 0% Commission
            </h4>
            <p className="text-[11px] text-[#047857] leading-snug mt-0.5">
              Speak directly with {data.fullName}, agree on rates, and pay them directly with zero middleman charges.
            </p>
          </div>
        </div>

        <ReportWorkerButton workerId={data.id} workerName={data.fullName} />

        {similarWorkers.length > 0 && (
          <section className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-extrabold text-[#0F172A]">
                Similar Workers Nearby
              </h3>
              {categorySlug && (
                <Link
                  href={`/category/${categorySlug}`}
                  className="text-xs font-extrabold text-[#EA580C] hover:underline"
                >
                  View all →
                </Link>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {similarWorkers.map((sim) => (
                <WorkerCard key={sim.id} worker={sim} />
              ))}
            </div>
          </section>
        )}
      </div>

      <WorkerActions
        workerId={data.id}
        slug={data.slug}
        workerName={data.fullName}
        fullNameTelugu={data.fullNameTelugu}
        profilePhotoUrl={data.profilePhotoUrl}
        phone={data.phone}
        whatsappPhone={data.whatsappPhone}
        category={categoryNames}
        locality={data.locality.nameEnglish}
      />
    </main>
  );
}

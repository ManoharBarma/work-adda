"use client";

import { useState, useTransition } from "react";
import { updateWorkerAdmin } from "@/app/actions/worker";
import { useRouter } from "next/navigation";
import { ProfilePhotoField, WorkPhotosField } from "@/components/ImageUpload";
import VisitingChargeField from "@/components/VisitingChargeField";
import { parseWorkerBio } from "@/lib/workerBio";
import {
  ALL_SIRCILLA_NAME_EN,
  ALL_SIRCILLA_NAME_TE,
  ALL_SIRCILLA_SENTINEL,
  isAllSircillaLocality,
} from "@/lib/locality";
import { INDIAN_MOBILE_INPUT_TITLE, INDIAN_MOBILE_PATTERN } from "@/lib/whatsapp";

export default function EditWorkerForm({ worker, categories, localities }: { worker: any, categories: any[], localities: any[] }) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSubmit = async (formData: FormData) => {
    setErrorMsg(null);
    startTransition(async () => {
      try {
        const res = await updateWorkerAdmin(worker.id, formData);
        if (res?.success === false) {
          setErrorMsg(res.error || "Failed to update worker");
        } else {
          router.push("/admin");
        }
      } catch (err: any) {
        setErrorMsg(err.message || "An unexpected error occurred.");
      }
    });
  };

  const defaultCategorySlugs = worker.categories?.map((c: any) => c.slug) || [];
  const { visitingCharge, cleanBio } = parseWorkerBio(worker.bio);

  return (
    <form action={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-[#E8E3DA] shadow-[0_2px_8px_rgba(0,0,0,0.04)] space-y-6">
      {errorMsg && (
        <div className="bg-red-50 text-red-700 p-4 rounded-xl text-xs font-semibold border border-red-200">
          ⚠️ {errorMsg}
        </div>
      )}

      {/* Full Name */}
      <div>
        <label className="block text-xs font-semibold text-[#334155] mb-1.5">
          Full Name <span className="text-[#EA580C]">*</span>
        </label>
        <input 
          name="fullName" 
          required 
          type="text" 
          defaultValue={worker.fullName}
          className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F172A] transition" 
        />
      </div>

      {/* Phone Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">
            Phone Number <span className="text-[#EA580C]">*</span>
          </label>
          <input 
            name="phone" 
            required 
            type="tel" 
            pattern={INDIAN_MOBILE_PATTERN}
            title={INDIAN_MOBILE_INPUT_TITLE}
            defaultValue={worker.phone}
            className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] font-mono focus:outline-none focus:bg-white focus:border-[#0F172A] transition" 
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">
            WhatsApp Number
          </label>
          <input 
            name="whatsappPhone" 
            type="tel" 
            pattern={INDIAN_MOBILE_PATTERN}
            title={INDIAN_MOBILE_INPUT_TITLE}
            defaultValue={worker.whatsappPhone || ""}
            className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] font-mono focus:outline-none focus:bg-white focus:border-[#0F172A] transition" 
          />
        </div>
      </div>

      {/* Service Categories */}
      <div>
        <label className="block text-xs font-semibold text-[#334155] mb-1.5">
          Service Categories
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-[#FAFAFA] border border-[#E8E3DA] p-3 rounded-2xl max-h-48 overflow-y-auto">
          {categories.map(c => (
            <label key={c.slug} className="flex items-center gap-2 p-2 rounded-xl bg-white border border-[#E8E3DA] hover:border-[#0F172A] transition cursor-pointer text-xs font-medium text-[#0F172A]">
              <input 
                type="checkbox" 
                name="category" 
                value={c.slug} 
                defaultChecked={defaultCategorySlugs.includes(c.slug)}
                className="rounded accent-[#EA580C] text-[#EA580C] focus:ring-[#EA580C] w-4 h-4" 
              />
              <span className="truncate">{c.icon} {c.nameEnglish}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Locality & Experience */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">
            Locality
          </label>
          <select 
            name="locality" 
            required 
            defaultValue={worker.localityId}
            className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F172A] transition cursor-pointer"
          >
            {!localities.some(isAllSircillaLocality) && (
              <option value={ALL_SIRCILLA_SENTINEL}>
                🌐 {ALL_SIRCILLA_NAME_EN} ({ALL_SIRCILLA_NAME_TE})
              </option>
            )}
            {localities.map(l => (
              <option key={l.id} value={l.id}>
                {isAllSircillaLocality(l) ? `🌐 ${l.nameEnglish} (${l.nameTelugu})` : `${l.nameEnglish} (${l.nameTelugu})`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#334155] mb-1.5">
            Years of Experience
          </label>
          <input 
            name="experience" 
            type="number" 
            defaultValue={worker.experienceYears || 0}
            className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#0F172A] transition" 
          />
        </div>
      </div>

      <VisitingChargeField initialValue={visitingCharge || ""} />

      {/* Bio */}
      <div>
        <label className="block text-xs font-semibold text-[#334155] mb-1.5">
          Bio / About
        </label>
        <textarea 
          name="bio" 
          rows={3}
          defaultValue={cleanBio}
          className="w-full bg-[#FBF9F5] border border-[#E8E3DA] px-3.5 py-2.5 rounded-xl text-sm text-[#0F172A] placeholder:text-[#B0B0B0] focus:outline-none focus:bg-white focus:border-[#0F172A] transition resize-none" 
        ></textarea>
      </div>

      <ProfilePhotoField initialUrl={worker.profilePhotoUrl} />
      <WorkPhotosField
        initialUrls={worker.workPhotos?.map((wp: any) => wp.photoUrl) || []}
      />

      {/* Actions */}
      <div className="pt-4 border-t border-[#E8E3DA] flex justify-end items-center gap-3">
        <button 
          type="button" 
          onClick={() => router.push("/admin")}
          className="px-5 py-2.5 rounded-full text-xs font-semibold text-[#334155] bg-[#FBF9F5] border border-[#E8E3DA] hover:bg-[#E8E3DA] transition"
        >
          Cancel
        </button>
        <button 
          disabled={isPending} 
          type="submit" 
          className="px-6 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] active:bg-[#9A3412] transition shadow-sm active:scale-95 disabled:opacity-50"
        >
          {isPending ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

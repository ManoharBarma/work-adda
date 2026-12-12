import { isAllSircillaLocality } from "@/lib/locality";
import { parseWorkerBio } from "@/lib/workerBio";

export interface PublicCategorySummary {
  id: string;
  slug: string;
  nameEnglish: string;
  nameTelugu: string;
  icon: string;
  workerCount: number;
}

export interface PublicLocalitySummary {
  id: string;
  nameEnglish: string;
  nameTelugu: string;
}

export interface PublicWorkerItem {
  id: string;
  slug: string;
  fullName: string;
  fullNameTelugu?: string | null;
  phone: string;
  whatsappPhone?: string | null;
  profilePhotoUrl?: string | null;
  bio?: string | null;
  languages?: string[];
  mobileVerified: boolean;
  communityVerified: boolean;
  experienceYears: number;
  profileViews: number;
  callClicks: number;
  whatsappClicks: number;
  localityId: string;
  locality?: PublicLocalitySummary | null;
  categories?: {
    id: string;
    slug: string;
    nameEnglish: string;
    nameTelugu: string;
    icon: string;
  }[];
  skills?: {
    skill: {
      id: string;
      nameEnglish: string;
      nameTelugu: string;
    };
  }[];
  workPhotos?: { id: string }[];
}

export type WorkerSortOption = "recommended" | "experienced" | "contacted" | "area";

export function scoreRecommendedWorker(w: PublicWorkerItem): number {
  const { availability } = parseWorkerBio(w.bio);
  const availBoost = availability === "available" ? 40 : -20;
  const verifiedBoost = (w.mobileVerified ? 100 : 0) + (w.communityVerified ? 60 : 0);
  const photoBoost = (w.workPhotos?.length || 0) > 0 ? 25 : 0;
  const engagementScore = (w.callClicks + w.whatsappClicks) * 4 + Math.min(w.profileViews, 200) * 0.2;
  return availBoost + verifiedBoost + photoBoost + engagementScore;
}

export function sortPublicWorkers(
  workers: PublicWorkerItem[],
  sortBy: WorkerSortOption,
  selectedLocalityId?: string
): PublicWorkerItem[] {
  return [...workers].sort((a, b) => {
    if (sortBy === "area" && selectedLocalityId) {
      const aExact = a.localityId === selectedLocalityId ? 0 : isAllSircillaLocality(a.locality) ? 1 : 2;
      const bExact = b.localityId === selectedLocalityId ? 0 : isAllSircillaLocality(b.locality) ? 1 : 2;
      if (aExact !== bExact) return aExact - bExact;
    }

    if (sortBy === "experienced") {
      if (b.experienceYears !== a.experienceYears) {
        return b.experienceYears - a.experienceYears;
      }
    }

    if (sortBy === "contacted") {
      const aContacts = a.callClicks + a.whatsappClicks;
      const bContacts = b.callClicks + b.whatsappClicks;
      if (bContacts !== aContacts) return bContacts - aContacts;
    }

    if (selectedLocalityId && sortBy === "recommended") {
      const aExact = a.localityId === selectedLocalityId ? 0 : isAllSircillaLocality(a.locality) ? 1 : 2;
      const bExact = b.localityId === selectedLocalityId ? 0 : isAllSircillaLocality(b.locality) ? 1 : 2;
      if (aExact !== bExact) return aExact - bExact;
    }

    return scoreRecommendedWorker(b) - scoreRecommendedWorker(a);
  });
}

export function matchesWorkerLocality(
  worker: Pick<PublicWorkerItem, "localityId" | "locality">,
  localityId: string
): boolean {
  if (!localityId) return true;
  return worker.localityId === localityId || isAllSircillaLocality(worker.locality);
}

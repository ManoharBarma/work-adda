const RECENT_KEY = "workadda_recent_workers_v1";
const RECENT_EVENT = "workadda:recent-workers-change";
const MAX_RECENT = 6;

export interface RecentWorkerEntry {
  id: string;
  slug: string;
  fullName: string;
  fullNameTelugu?: string | null;
  category: string;
  locality: string;
  profilePhotoUrl?: string | null;
}

export function readRecentWorkers(): RecentWorkerEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

export function recordRecentWorker(entry: RecentWorkerEntry): void {
  if (typeof window === "undefined") return;
  try {
    const current = readRecentWorkers().filter((item) => item.id !== entry.id);
    const updated = [entry, ...current].slice(0, MAX_RECENT);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event(RECENT_EVENT));
  } catch {
    // Ignore localStorage restrictions
  }
}

export function getRecentWorkersEventName(): string {
  return RECENT_EVENT;
}

const FOLLOWUP_KEY = "workadda_last_contact_v1";
const FOLLOWUP_EVENT = "workadda:followup-recorded";
const MAX_AGE_MS = 15 * 60 * 1000;

export interface ContactAttemptPayload {
  workerId: string;
  workerName: string;
  category?: string;
  categorySlug?: string;
  locality?: string;
  localityId?: string;
  channel: "CALL" | "WHATSAPP";
  timestamp?: number;
}

export function recordContactAttempt(payload: Omit<ContactAttemptPayload, "timestamp">): void {
  if (typeof window === "undefined") return;
  try {
    const entry: ContactAttemptPayload = {
      ...payload,
      timestamp: Date.now(),
    };
    window.sessionStorage.setItem(FOLLOWUP_KEY, JSON.stringify(entry));
    window.dispatchEvent(new Event(FOLLOWUP_EVENT));
  } catch {
    // Ignore sessionStorage restrictions
  }
}

export function readPendingFollowup(): ContactAttemptPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(FOLLOWUP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ContactAttemptPayload;
    if (!parsed?.workerName || !parsed?.timestamp) return null;
    if (Date.now() - parsed.timestamp > MAX_AGE_MS) {
      window.sessionStorage.removeItem(FOLLOWUP_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingFollowup(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(FOLLOWUP_KEY);
  } catch {
    // Ignore sessionStorage errors
  }
}

export function getFollowupEventName(): string {
  return FOLLOWUP_EVENT;
}

"use client";

export type TrackableInteraction = "VIEW" | "CALL" | "WHATSAPP" | "SHARE";

export function sendTrackBeacon(workerId: string, type: TrackableInteraction): void {
  if (!workerId || typeof window === "undefined") return;
  const payload = JSON.stringify({ workerId, type });
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/track", blob);
      return;
    }
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never block user interaction on analytics failure
  }
}

"use client";

import { useEffect, useState } from "react";

export type LanguageMode = "both" | "en" | "te";

const LANG_STORAGE_KEY = "workadda_lang_mode";
const LANG_EVENT = "workadda:lang-changed";
const AREA_STORAGE_KEY = "workadda_area_id";
const AREA_EVENT = "workadda:area-changed";

export function getStoredLanguageMode(): LanguageMode {
  if (typeof window === "undefined") return "both";
  try {
    const val = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (val === "en" || val === "te" || val === "both") return val;
  } catch {
    // Ignore storage errors
  }
  return "both";
}

export function setStoredLanguageMode(mode: LanguageMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, mode);
    window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: mode }));
  } catch {
    // Ignore storage errors
  }
}

export function useLanguageMode(): [LanguageMode, (mode: LanguageMode) => void] {
  const [mode, setMode] = useState<LanguageMode>("both");

  useEffect(() => {
    setMode(getStoredLanguageMode());
    const handler = () => setMode(getStoredLanguageMode());
    window.addEventListener("storage", handler);
    window.addEventListener(LANG_EVENT, handler);
    return () => {
      window.removeEventListener("storage", handler);
      window.removeEventListener(LANG_EVENT, handler);
    };
  }, []);

  const update = (next: LanguageMode) => {
    setMode(next);
    setStoredLanguageMode(next);
  };

  return [mode, update];
}

export function getStoredAreaId(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(AREA_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredAreaId(areaId: string): void {
  if (typeof window === "undefined") return;
  try {
    if (areaId) {
      window.localStorage.setItem(AREA_STORAGE_KEY, areaId);
    } else {
      window.localStorage.removeItem(AREA_STORAGE_KEY);
    }
    window.dispatchEvent(new CustomEvent(AREA_EVENT, { detail: areaId }));
  } catch {
    // Ignore storage errors
  }
}

export function useSelectedArea(): [string, (areaId: string) => void] {
  const [areaId, setAreaId] = useState("");

  useEffect(() => {
    setAreaId(getStoredAreaId());
    const handler = () => setAreaId(getStoredAreaId());
    window.addEventListener("storage", handler);
    window.addEventListener(AREA_EVENT, handler);
    return () => {
      window.removeEventListener("storage", handler);
      window.removeEventListener(AREA_EVENT, handler);
    };
  }, []);

  const update = (next: string) => {
    setAreaId(next);
    setStoredAreaId(next);
  };

  return [areaId, update];
}

/**
 * Returns primary & optional secondary text respecting user's LanguageMode.
 */
export function pickBilingualText(
  mode: LanguageMode,
  en: string,
  te?: string | null
): { primary: string; secondary: string | null } {
  const cleanTe = te?.trim() || "";
  if (mode === "te" && cleanTe) {
    return { primary: cleanTe, secondary: null };
  }
  if (mode === "en" || !cleanTe) {
    return { primary: en, secondary: null };
  }
  return { primary: en, secondary: cleanTe };
}

/**
 * Lightweight, localStorage-backed user settings. There is no auth/persistence
 * layer yet, so preferences live in the browser. SSR-safe: every accessor
 * guards `typeof window` and falls back to defaults on the server.
 */
import type { ExportFormat } from "@/lib/types";

export interface AppSettings {
  /** Preferred export format (UI default selection). */
  defaultFormat: ExportFormat;
  /** deviceScaleFactor for screenshots: 1, 2, or 3. */
  scale: 1 | 2 | 3;
  /** Capture the full scrollable page vs. just the viewport. */
  fullPage: boolean;
  /** Figma personal access token (used in a later phase). */
  figmaToken: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
  defaultFormat: "png",
  scale: 2,
  fullPage: true,
  figmaToken: "",
};

const STORAGE_KEY = "url2design:settings";

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage unavailable (private mode / quota) — preferences simply don't persist.
  }
}

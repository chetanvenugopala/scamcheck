import type { RiskReport } from "@/rules/types";
import { isRiskReport } from "./report";

export const HISTORY_STORAGE_KEY = "scamcheck.history.v1";
export const HISTORY_LIMIT = 6;

export interface HistoryEntry {
  id: string;
  message: string;
  result: RiskReport;
}

export type HistoryStorage = Pick<Storage, "getItem" | "setItem">;

function browserStorage(): HistoryStorage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Partial<HistoryEntry>;
  return (
    typeof entry.id === "string" &&
    typeof entry.message === "string" &&
    isRiskReport(entry.result)
  );
}

/** Returns saved checks, or [] when storage is empty, blocked or corrupted. */
export function readHistory(
  storage: HistoryStorage | null = browserStorage(),
): HistoryEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isHistoryEntry).slice(0, HISTORY_LIMIT);
  } catch {
    return [];
  }
}

/** Saves checks and silently ignores quota or privacy-mode errors. */
export function writeHistory(
  entries: readonly HistoryEntry[],
  storage: HistoryStorage | null = browserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, HISTORY_LIMIT)),
    );
  } catch {
    // The checker still works when storage is unavailable.
  }
}

import { describe, expect, it } from "vitest";
import {
  HISTORY_LIMIT,
  HISTORY_STORAGE_KEY,
  readHistory,
  writeHistory,
  type HistoryEntry,
  type HistoryStorage,
} from "@/lib/history";
import type { RiskReport } from "@/rules/types";

function report(overrides: Partial<RiskReport> = {}): RiskReport {
  return {
    risk: "low",
    score: 0,
    checkedAt: "2026-12-17T10:00:00.000Z",
    findings: [],
    domainChecks: [],
    meta: {
      linksFound: 0,
      rulesRun: 11,
      domainsChecked: 0,
      domainsResolved: 0,
      domainsUnavailable: 0,
      failedRules: [],
    },
    ...overrides,
  };
}

function entry(id: string): HistoryEntry {
  return { id, message: `Message ${id}`, result: report() };
}

function memoryStorage(initial: Record<string, string> = {}): HistoryStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("browser history storage", () => {
  it("returns an empty list when storage is empty", () => {
    expect(readHistory(memoryStorage())).toEqual([]);
  });

  it("saves and reads recent checks, capped at the history limit", () => {
    const storage = memoryStorage();
    const entries = Array.from({ length: 8 }, (_, index) => entry(`e${index + 1}`));
    writeHistory(entries, storage);

    const loaded = readHistory(storage);
    expect(loaded).toHaveLength(HISTORY_LIMIT);
    expect(loaded.map((item) => item.id)).toEqual([
      "e1",
      "e2",
      "e3",
      "e4",
      "e5",
      "e6",
    ]);
  });

  it("ignores corrupted JSON and invalid entries", () => {
    expect(
      readHistory(memoryStorage({ [HISTORY_STORAGE_KEY]: "{broken" })),
    ).toEqual([]);
    expect(
      readHistory(memoryStorage({ [HISTORY_STORAGE_KEY]: '{"not":"an array"}' })),
    ).toEqual([]);

    const mixed = JSON.stringify([
      entry("good"),
      { id: "bad", message: "Missing result" },
      { ...entry("bad-risk"), result: { risk: "unknown" } },
    ]);
    const loaded = readHistory(memoryStorage({ [HISTORY_STORAGE_KEY]: mixed }));
    expect(loaded.map((item) => item.id)).toEqual(["good"]);
  });

  it("never throws when storage is blocked or full", () => {
    const blocked: HistoryStorage = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };

    expect(readHistory(blocked)).toEqual([]);
    expect(() => writeHistory([entry("a")], blocked)).not.toThrow();
    expect(readHistory(null)).toEqual([]);
    expect(() => writeHistory([entry("a")], null)).not.toThrow();
  });
});

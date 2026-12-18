import { describe, expect, it } from "vitest";
import {
  THEME_ORDER,
  THEME_STORAGE_KEY,
  isThemeChoice,
  nextTheme,
  resolveDark,
} from "@/lib/theme";

describe("theme choice", () => {
  it("uses a stable storage key and cycles system, light, dark", () => {
    expect(THEME_STORAGE_KEY).toBe("scamcheck-theme");
    expect(THEME_ORDER).toEqual(["system", "light", "dark"]);
    expect(nextTheme("system")).toBe("light");
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("system");
  });

  it("accepts only the three valid choices", () => {
    expect(isThemeChoice("system")).toBe(true);
    expect(isThemeChoice("light")).toBe(true);
    expect(isThemeChoice("dark")).toBe(true);
    expect(isThemeChoice("sepia")).toBe(false);
    expect(isThemeChoice(null)).toBe(false);
  });

  it("resolves system mode from the device preference", () => {
    expect(resolveDark("system", true)).toBe(true);
    expect(resolveDark("system", false)).toBe(false);
    expect(resolveDark("dark", false)).toBe(true);
    expect(resolveDark("light", true)).toBe(false);
  });
});

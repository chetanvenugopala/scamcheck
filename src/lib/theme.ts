export type ThemeChoice = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "scamcheck-theme";
export const THEME_ORDER: readonly ThemeChoice[] = ["system", "light", "dark"];

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === "system" || value === "light" || value === "dark";
}

export function nextTheme(current: ThemeChoice): ThemeChoice {
  const index = THEME_ORDER.indexOf(current);
  return THEME_ORDER[(index + 1) % THEME_ORDER.length];
}

export function resolveDark(theme: ThemeChoice, prefersDark: boolean): boolean {
  return theme === "dark" || (theme === "system" && prefersDark);
}

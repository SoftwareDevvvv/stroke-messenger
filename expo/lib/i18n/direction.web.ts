import type { Language } from "./index";

/** In the browser the direction follows the language at once. */
export function layoutIsRTL(language: Language): boolean {
  return language === "ar";
}

export function directionNeedsReload(_rtl: boolean): boolean {
  return false;
}

export async function applyDirection(rtl: boolean, language: Language): Promise<void> {
  document.documentElement.dir = rtl ? "rtl" : "ltr";
  document.documentElement.lang = language;
}

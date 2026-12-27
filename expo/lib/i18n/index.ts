import { ar } from "./ar";
import { en, type Strings } from "./en";

export type Language = "en" | "ar";
export const languages: Language[] = ["en", "ar"];
export const strings: Record<Language, Strings> = { en, ar };
export type { Strings };

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** True when the text holds Arabic script, so it takes the taller line height. */
export function hasArabic(text: string): boolean {
  return ARABIC.test(text);
}

/** Wraps a username, number or other-direction text in Unicode isolates so it cannot reorder the sentence around it. */
export function isolate(text: string | number): string {
  return `\u2068${text}\u2069`;
}

/** Fills {name} slots; values are isolated so mixed-direction text stays in order. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in values ? isolate(values[key]) : `{${key}}`));
}

/** Western digits in both languages. */
export function formatCount(count: number, max = 99): string {
  return count > max ? `${max}+` : String(count);
}

/**
 * Interface locale. This is the language of the builder UI itself and is
 * independent from `DesignState.direction`, which is a design token written
 * into the generated design.md.
 */
export type Locale = "ar" | "en";

export const DEFAULT_LOCALE: Locale = "ar";

export const LOCALES: readonly Locale[] = ["ar", "en"] as const;

/** Human labels for the language switch, always written in their own language. */
export const LOCALE_LABELS: Record<Locale, string> = {
  ar: "العربية",
  en: "English",
};

export const LOCALE_COOKIE = "dmb-locale";
export const LOCALE_HEADER = "x-dmb-locale";

export function isLocale(value: unknown): value is Locale {
  return value === "ar" || value === "en";
}

export function dirForLocale(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function otherLocale(locale: Locale): Locale {
  return locale === "ar" ? "en" : "ar";
}

/** First valid locale wins. Invalid or missing candidates are skipped. */
export function resolveLocale(
  candidates: readonly (string | null | undefined)[],
): Locale {
  for (const candidate of candidates) {
    if (isLocale(candidate)) return candidate;
  }
  return DEFAULT_LOCALE;
}

/** Replaces `{name}` placeholders inside a translated template. */
export function interpolate(
  template: string,
  params: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

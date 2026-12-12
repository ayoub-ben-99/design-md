/**
 * Interface locale. This is the language of the builder UI itself and is
 * independent from `DesignState.direction`, which is a design token written
 * into the generated design.md.
 *
 * Every page lives under `app/[locale]/…`, so the language is part of the URL:
 * `/ar/step/fonts` renders Arabic, `/en/step/fonts` renders English. Each
 * variant is prerendered, which keeps `<html lang dir>` correct on first paint.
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

/** Splits `/en/step/fonts` into `{ locale: "en", path: "/step/fonts" }`. */
export function splitLocale(pathname: string): {
  locale: Locale | null;
  path: string;
} {
  const match = /^\/(ar|en)(?=\/|$)/.exec(pathname);
  if (!match) return { locale: null, path: pathname };
  const rest = pathname.slice(match[0].length);
  return { locale: match[1] as Locale, path: rest === "" ? "/" : rest };
}

/**
 * Prefixes a locale-free path with the target locale. An existing locale
 * prefix is replaced, so the helper is safe to call with either form.
 * Query strings and hashes are preserved.
 */
export function localizePath(pathname: string, locale: Locale): string {
  const { path } = splitLocale(pathname || "/");
  const [base, suffix] = splitSuffix(path);
  const normalized = base === "/" ? "" : base.replace(/\/$/, "");
  return `/${locale}${normalized}${suffix}`;
}

function splitSuffix(path: string): [string, string] {
  const index = path.search(/[?#]/);
  if (index === -1) return [path, ""];
  return [path.slice(0, index), path.slice(index)];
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

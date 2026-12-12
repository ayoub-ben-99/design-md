import { cache } from "react";
import { dirForLocale, isLocale, DEFAULT_LOCALE, type Locale } from "@/lib/locale";

export interface LocaleConfig {
  locale: Locale;
  lang: Locale;
  dir: "rtl" | "ltr";
}

/**
 * Resolves the route locale from the `[locale]` segment. Because the language
 * lives in the URL, this is a plain prop of the request: no cookie guessing and
 * no mismatch between the server-rendered markup and the client UI.
 */
export const getLocale = cache(async (params?: Promise<{ locale?: string }> | { locale?: string }): Promise<Locale> => {
  if (!params) return DEFAULT_LOCALE;
  const resolved = await params;
  return isLocale(resolved?.locale) ? resolved.locale : DEFAULT_LOCALE;
});

export function localeConfig(locale: Locale): LocaleConfig {
  return { locale, lang: locale, dir: dirForLocale(locale) };
}

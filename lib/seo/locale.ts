import { cookies, headers } from "next/headers";
import { cache } from "react";
import {
  LOCALE_COOKIE,
  LOCALE_HEADER,
  dirForLocale,
  isLocale,
  type Locale,
} from "@/lib/locale";

function negotiateLocale(acceptLanguage: string | null): Locale | null {
  if (!acceptLanguage) return null;
  const preferred = acceptLanguage
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase() ?? "")
    .filter(Boolean);
  for (const tag of preferred) {
    if (tag.startsWith("ar")) return "ar";
    if (tag.startsWith("en")) return "en";
  }
  return null;
}

/**
 * Reads the interface locale from the middleware header, then the
 * `dmb-locale` cookie, then Accept-Language, then the default locale.
 * Cached per request so every layout and client tree sees the same value.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  try {
    const headerList = await headers();
    const fromHeader = headerList.get(LOCALE_HEADER);
    if (isLocale(fromHeader)) return fromHeader;

    const fromCookie = (await cookies()).get(LOCALE_COOKIE)?.value;
    if (isLocale(fromCookie)) return fromCookie;

    const negotiated = negotiateLocale(headerList.get("accept-language"));
    if (negotiated) return negotiated;
  } catch {
    /* Static contexts (sitemap, robots) cannot read request data. */
  }

  return "ar";
});

export interface LocaleConfig {
  locale: Locale;
  lang: Locale;
  dir: "rtl" | "ltr";
}

export async function getLocaleConfig(): Promise<LocaleConfig> {
  const locale = await getLocale();
  return { locale, lang: locale, dir: dirForLocale(locale) };
}

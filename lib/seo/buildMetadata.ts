import type { Metadata } from "next";
import { LOCALE_META, SITE } from "@/constants/site";
import { LOCALES, type Locale } from "@/lib/locale";

interface PageMetaInput {
  title: string;
  description: string;
  path?: string;
  locale?: Locale;
  noIndex?: boolean;
  keywords?: string[];
}

function absoluteUrl(path: string): string {
  return new URL(path, SITE.baseUrl).toString();
}

const LANGUAGE_ALTERNATES = {
  ar: "?lang=ar",
  en: "?lang=en",
  "x-default": "?lang=ar",
} as const;

/**
 * Single place that builds every page's metadata. The page itself is
 * bilingual through the interface language switch, so hreflang alternates
 * point at the same URL with an explicit `lang` query marker.
 */
export function buildMetadata({
  title,
  description,
  path = "/",
  locale = SITE.defaultLocale,
  noIndex = false,
  keywords,
}: PageMetaInput): Metadata {
  const canonical = absoluteUrl(path);
  const ogImage = absoluteUrl("/opengraph-image");
  const languages: Record<string, string> = {};
  for (const key of LOCALES) {
    languages[key] = `${canonical}${LANGUAGE_ALTERNATES[key]}`;
  }
  languages["x-default"] = `${canonical}${LANGUAGE_ALTERNATES["x-default"]}`;

  return {
    metadataBase: new URL(SITE.baseUrl),
    title,
    description,
    keywords: keywords ?? [...SITE.keywords],
    alternates: { canonical, languages },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title,
      description,
      url: canonical,
      locale: LOCALE_META[locale].locale,
      alternateLocale: LOCALES.filter((key) => key !== locale).map(
        (key) => LOCALE_META[key].locale,
      ),
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: SITE.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: SITE.twitter,
      creator: SITE.twitter,
      title,
      description,
      images: [ogImage],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
  };
}

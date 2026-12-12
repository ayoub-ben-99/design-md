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

/**
 * Single place that builds every page's metadata. Each route exists once per
 * locale under `/[locale]/…`, so canonical and hreflang point at real URLs, and
 * the alternate locale is a sibling path rather than a query marker.
 */
export function buildMetadata({
  title,
  description,
  path = "/",
  locale = SITE.defaultLocale,
  noIndex = false,
  keywords,
}: PageMetaInput): Metadata {
  const localized = (target: Locale) =>
    absoluteUrl(`/${target}${path === "/" ? "" : path}`);
  const canonical = localized(locale);
  const ogImage = absoluteUrl("/opengraph-image");
  const languages: Record<string, string> = {};
  for (const key of LOCALES) {
    languages[key] = localized(key);
  }
  languages["x-default"] = localized("ar");

  return {
    metadataBase: new URL(SITE.baseUrl),
    title,
    description,
    /* The icons come from the file conventions (app/icon.svg,
       app/apple-icon.svg); Next emits the <link> tags itself, so declaring them
       here as well would only duplicate them. */
    applicationName: SITE.name,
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

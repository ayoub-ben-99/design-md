import type { Metadata } from "next";
import { SITE } from "@/constants/site";

interface PageMetaInput {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  keywords?: string[];
}

function absoluteUrl(path: string): string {
  return new URL(path, SITE.baseUrl).toString();
}

export function buildMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
  keywords,
}: PageMetaInput): Metadata {
  const canonical = absoluteUrl(path);
  const ogImage = absoluteUrl("/opengraph-image");

  return {
    metadataBase: new URL(SITE.baseUrl),
    title,
    description,
    keywords: keywords ?? [...SITE.keywords],
    alternates: {
      canonical,
      languages: {
        ar: canonical,
        "ar-SA": canonical,
        "x-default": canonical,
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title,
      description,
      url: canonical,
      locale: SITE.locale,
      alternateLocale: ["en_US"],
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

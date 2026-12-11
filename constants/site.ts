import type { Locale } from "@/lib/locale";

export type Direction = "rtl" | "ltr";

export const SITE = {
  name: "Design MD Builder",
  shortName: "Design MD",
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://design-md-builder.vercel.app",
  author: "Design MD Builder",
  twitter: "@designmdbuilder",
  defaultLocale: "ar" satisfies Locale,
  ogImageAlt: "Design MD Builder — design decisions into a complete design.md",
  keywords: [
    "design.md",
    "design system",
    "design tokens",
    "Tailwind CSS",
    "Arabic fonts",
    "Design system generator",
  ],
} as const;

export const LOCALE_META = {
  ar: { locale: "ar_SA", label: "العربية" },
  en: { locale: "en_US", label: "English" },
} as const;

export const DIRECTION_META: Record<Locale, Direction> = {
  ar: "rtl",
  en: "ltr",
};

export type SiteConfig = typeof SITE;

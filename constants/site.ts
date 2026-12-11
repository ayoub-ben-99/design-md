export const SITE = {
  name: "Design MD Builder",
  shortName: "Design MD",
  nameAr: "منشئ Design MD",
  title: "Design MD Builder — حوّل قرارات التصميم إلى design.md",
  description:
    "أداة عربية لبناء نظام تصميم كامل: اختر الخطوط والألوان والظلال والحركة، وشاهد المعاينة الحية، ثم حمّل ملف design.md جاهزا للذكاء الاصطناعي.",
  locale: "ar_SA",
  lang: "ar",
  dir: "rtl",
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://design-md-builder.vercel.app",
  author: "Design MD Builder",
  twitter: "@designmdbuilder",
  ogImageAlt: "Design MD Builder — design decisions into a complete design.md",
  keywords: [
    "design.md",
    "نظام تصميم",
    "Tailwind CSS",
    "ألوان",
    "خطوط عربية",
    "Design system generator",
  ],
} as const;

export type SiteConfig = typeof SITE;

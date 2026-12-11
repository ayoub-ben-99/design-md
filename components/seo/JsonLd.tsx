import { SITE } from "@/constants/site";

export interface SoftwareApplicationSchema {
  "@context": "https://schema.org";
  "@type": "SoftwareApplication";
  name: string;
  applicationCategory: string;
  operatingSystem: string;
  description: string;
  url: string;
  inLanguage: string;
  isAccessibleForFree: boolean;
  offers: {
    "@type": "Offer";
    price: string;
    priceCurrency: string;
  };
  featureList: string[];
}

interface JsonLdProps {
  data: SoftwareApplicationSchema;
}

export function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export function buildBuilderSchema(): SoftwareApplicationSchema {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE.name,
    applicationCategory: "DesignApplication",
    operatingSystem: "Web",
    description: SITE.description,
    url: SITE.baseUrl,
    inLanguage: "ar",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [
      "اختيار الخطوط ومقاييس الأحجام",
      "باليتات ألوان جاهزة مع تحقق WCAG AA",
      "توليد ملف design.md",
      "CSS variables وtailwind.config",
      "تصدير JSON وإعادة الاستيراد",
    ],
  };
}

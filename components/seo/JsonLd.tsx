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

/** Builds the SoftwareApplication schema from the active dictionary. */
export function buildBuilderSchema(
  description: string,
  featureList: readonly string[],
  locale = "ar",
): SoftwareApplicationSchema {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE.name,
    applicationCategory: "DesignApplication",
    operatingSystem: "Web",
    description,
    url: SITE.baseUrl,
    inLanguage: locale,
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: [...featureList],
  };
}

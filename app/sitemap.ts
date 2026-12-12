import type { MetadataRoute } from "next";
import { SITE } from "@/constants/site";
import { LOCALES } from "@/lib/locale";
import { RESULTS_PATH, STEPS } from "@/lib/steps/registry";

const absolute = (path: string) => new URL(path, SITE.baseUrl).toString();

/** Every route exists once per locale, so every localized URL is listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...STEPS.map((step) => step.path), RESULTS_PATH];
  const lastModified = new Date();

  return LOCALES.flatMap((locale) =>
    paths.map((path) => ({
      url: absolute(`/${locale}${path === "/" ? "" : path}`),
      lastModified,
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.7,
    })),
  );
}

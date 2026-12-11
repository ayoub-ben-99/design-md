import type { MetadataRoute } from "next";
import { SITE } from "@/constants/site";
import { RESULTS_PATH, STEPS } from "@/lib/steps/registry";

const absolute = (path: string) => new URL(path, SITE.baseUrl).toString();
const lastModified = () => new Date();

/** Every route in the guided flow is a real page, so every route is listed. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: absolute("/"),
      lastModified: lastModified(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...STEPS.map((step) => ({
      url: absolute(step.path),
      lastModified: lastModified(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: absolute(RESULTS_PATH),
      lastModified: lastModified(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];
}

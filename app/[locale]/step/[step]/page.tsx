import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StepPage } from "@/components/flow/StepPage";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { getDictionary } from "@/lib/i18n";
import { LOCALES, isLocale } from "@/lib/locale";
import { SECTIONS } from "@/lib/presets";
import { STEP_BY_ID, isStepId } from "@/lib/steps/registry";

/**
 * One prerendered page per locale × step. Static generation keeps the flow
 * fast and lets every step carry its own localized title and description.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) =>
    SECTIONS.map((section) => ({ locale, step: section.id })),
  );
}

interface StepRouteProps {
  params: Promise<{ locale: string; step: string }>;
}

export async function generateMetadata({ params }: StepRouteProps): Promise<Metadata> {
  const { locale, step } = await params;
  if (!isLocale(locale) || !isStepId(step)) return {};
  const t = await getDictionary(locale);
  const index = STEP_BY_ID[step].index;
  return buildMetadata({
    title: `${String(index).padStart(2, "0")} · ${t.sectionMeta[step].title} — ${t.meta.title}`,
    description: t.sectionMeta[step].summary,
    path: STEP_BY_ID[step].path,
    locale,
  });
}

export default async function StepRoute({ params }: StepRouteProps) {
  const { locale, step } = await params;
  if (!isLocale(locale) || !isStepId(step)) notFound();
  return <StepPage stepId={step} />;
}

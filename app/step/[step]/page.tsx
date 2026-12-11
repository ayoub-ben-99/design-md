import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StepPage } from "@/components/flow/StepPage";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { getLocale } from "@/lib/seo/locale";
import { getDictionary } from "@/lib/i18n";
import { SECTIONS } from "@/lib/presets";
import { STEPS, STEP_BY_ID, isStepId } from "@/lib/steps/registry";

/**
 * One static route per step. Static generation keeps each page fast and lets
 * every step carry its own title and description for search engines.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ step: section.id }));
}

interface StepRouteProps {
  params: Promise<{ step: string }>;
}

export async function generateMetadata({ params }: StepRouteProps): Promise<Metadata> {
  const { step } = await params;
  if (!isStepId(step)) return {};
  const locale = await getLocale();
  const t = await getDictionary(locale);
  const index = STEP_BY_ID[step].index;
  return buildMetadata({
    title: `${String(index).padStart(2, "0")} · ${t.sectionMeta[step].title} — ${t.meta.title}`,
    description: t.sectionMeta[step].summary,
    path: STEPS[index - 1].path,
    locale,
  });
}

export default async function StepRoute({ params }: StepRouteProps) {
  const { step } = await params;
  if (!isStepId(step)) notFound();
  return <StepPage stepId={step} />;
}

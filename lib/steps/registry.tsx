import { SECTIONS, type SectionId } from "@/lib/presets";
import type { Locale } from "@/lib/locale";
import type { StepDescriptor } from "@/lib/steps/types";
import { FontsSample } from "@/components/steps/samples/FontsSample";
import { ColorsSample } from "@/components/steps/samples/ColorsSample";
import { ShadowsSample } from "@/components/steps/samples/ShadowsSample";
import { RadiiSample } from "@/components/steps/samples/RadiiSample";
import { SpacingSample } from "@/components/steps/samples/SpacingSample";
import { ButtonsSample } from "@/components/steps/samples/ButtonsSample";
import { MotionSample } from "@/components/steps/samples/MotionSample";
import { IconsSample } from "@/components/steps/samples/IconsSample";
import { LayoutSample } from "@/components/steps/samples/LayoutSample";

/** Ordered flow. `SECTIONS` stays the single source of truth for the ids. */
export const STEPS: readonly StepDescriptor[] = SECTIONS.map((section, position) => {
  const index = position + 1;
  const samples: Record<SectionId, () => React.ReactNode> = {
    fonts: () => <FontsSample />,
    colors: () => <ColorsSample />,
    shadows: () => <ShadowsSample />,
    radii: () => <RadiiSample />,
    spacing: () => <SpacingSample />,
    buttons: () => <ButtonsSample />,
    motion: () => <MotionSample />,
    icons: () => <IconsSample />,
    layout: () => <LayoutSample />,
  };
  return {
    id: section.id,
    index,
    path: `/step/${section.id}`,
    example: samples[section.id],
  };
});

export const STEP_COUNT = STEPS.length;

/** Locale-aware route for a step, e.g. `/en/step/fonts`. */
export function stepHref(step: StepDescriptor, locale: Locale): string {
  return `/${locale}${step.path}`;
}

/** Locale-aware route for a locale-free path, e.g. `/en/results`. */
export function href(locale: Locale, path = "/"): string {
  return `/${locale}${path === "/" ? "" : path}`;
}
export const FIRST_STEP = STEPS[0];
export const LAST_STEP = STEPS[STEPS.length - 1];
export const RESULTS_PATH = "/results";

export const STEP_BY_ID = STEPS.reduce(
  (acc, step) => {
    acc[step.id] = step;
    return acc;
  },
  {} as Record<SectionId, StepDescriptor>,
);

export function stepAt(index: number): StepDescriptor | null {
  return STEPS[index - 1] ?? null;
}

export function isStepId(value: unknown): value is SectionId {
  return typeof value === "string" && value in STEP_BY_ID;
}

/** Neighbours of a step, used by the footer navigation. */
export function stepNeighbours(id: SectionId): {
  previous: StepDescriptor | null;
  next: StepDescriptor | null;
  isLast: boolean;
} {
  const step = STEP_BY_ID[id];
  return {
    previous: stepAt(step.index - 1),
    next: stepAt(step.index + 1),
    isLast: step.index === STEP_COUNT,
  };
}

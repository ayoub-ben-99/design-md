"use client";

import { useDesign } from "@/context/DesignContext";
import type { SectionId } from "@/lib/presets";
import { FontsSection } from "@/components/sections/FontsSection";
import { ColorsSection } from "@/components/sections/ColorsSection";
import { ShadowsSection } from "@/components/sections/ShadowsSection";
import { RadiiSection } from "@/components/sections/RadiiSection";
import { SpacingSection } from "@/components/sections/SpacingSection";
import { ButtonsSection } from "@/components/sections/ButtonsSection";
import { MotionSection } from "@/components/sections/MotionSection";
import { IconsSection } from "@/components/sections/IconsSection";
import { LayoutSection } from "@/components/sections/LayoutSection";
import { STEP_BY_ID } from "@/lib/steps/registry";

/**
 * Renders exactly one section's controls. Exists so the step page can stay a
 * layout component and each section keeps owning its own markup.
 */
export function SectionPicker({ stepId }: { stepId: SectionId }) {
  const { state } = useDesign();
  const props = {
    index: STEP_BY_ID[stepId].index - 1,
    iconSize: state.iconSize,
    stroke: state.iconStroke,
  };

  switch (stepId) {
    case "fonts":
      return <FontsSection {...props} />;
    case "colors":
      return <ColorsSection {...props} />;
    case "shadows":
      return <ShadowsSection {...props} />;
    case "radii":
      return <RadiiSection {...props} />;
    case "spacing":
      return <SpacingSection {...props} />;
    case "buttons":
      return <ButtonsSection {...props} />;
    case "motion":
      return <MotionSection {...props} />;
    case "icons":
      return <IconsSection {...props} />;
    case "layout":
      return <LayoutSection {...props} />;
  }
}

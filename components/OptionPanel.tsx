"use client";

import { useMemo, useRef } from "react";
import { useDesign } from "@/context/DesignContext";
import { SECTIONS } from "@/lib/presets";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { FontsSection } from "@/components/sections/FontsSection";
import { ColorsSection } from "@/components/sections/ColorsSection";
import { ShadowsSection } from "@/components/sections/ShadowsSection";
import { RadiiSection } from "@/components/sections/RadiiSection";
import { SpacingSection } from "@/components/sections/SpacingSection";
import { ButtonsSection } from "@/components/sections/ButtonsSection";
import { MotionSection } from "@/components/sections/MotionSection";
import { IconsSection } from "@/components/sections/IconsSection";
import { LayoutSection } from "@/components/sections/LayoutSection";
import { ProjectNameField } from "@/components/ProjectNameField";
import { SectionNav } from "@/components/SectionNav";

const CARD_STAGGER_SECONDS = 0.08;

export function OptionPanel() {
  const { state } = useDesign();
  const scope = useRef<HTMLDivElement>(null);
  const sectionProps = useMemo(
    () => ({ iconSize: state.iconSize, stroke: state.iconStroke }),
    [state.iconSize, state.iconStroke],
  );
  const motionEnabled = state.motion !== "none";
  const stagger = CARD_STAGGER_SECONDS;

  // Entrance animation: the title, then the cards, with a 0.08s stagger.
  useGSAP(
    () => {
      if (!motionEnabled || !scope.current || prefersReducedMotion()) return;
      const title = scope.current.querySelectorAll<HTMLElement>("[data-reveal-title]");
      const cards = scope.current.querySelectorAll<HTMLElement>("[data-option-card]");
      const tween = gsap.timeline({ defaults: { ease: "power2.out" } });
      if (title.length > 0) {
        tween.from(title, {
          y: 12,
          opacity: 0,
          duration: 0.4,
          clearProps: "transform,opacity",
        });
      }
      if (cards.length > 0) {
        tween.from(
          cards,
          {
            y: 16,
            opacity: 0,
            duration: 0.45,
            stagger,
            clearProps: "transform,opacity",
          },
          "-=0.1",
        );
      }
      return () => {
        tween.kill();
      };
    },
    { scope, dependencies: [motionEnabled, stagger], revertOnUpdate: true },
  );

  return (
    <div ref={scope} id="options-panel" className="space-y-3">
      <ProjectNameField />
      <SectionNav iconSize={state.iconSize} />
      <div className="flex flex-col gap-3">
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <FontsSection index={0} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <ColorsSection index={1} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <ShadowsSection index={2} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <RadiiSection index={3} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <SpacingSection index={4} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <ButtonsSection index={5} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <MotionSection index={6} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <IconsSection index={7} {...sectionProps} />
        </div>
        <div data-option-card className="min-w-0 scroll-mt-16 lg:scroll-mt-4">
          <LayoutSection index={8} {...sectionProps} />
        </div>
      </div>
      <p className="px-1 pb-2 text-center text-[11px] text-app-muted">
        {SECTIONS.length} أقسام · الحالة تُحفظ تلقائيا في هذا المتصفح
      </p>
    </div>
  );
}

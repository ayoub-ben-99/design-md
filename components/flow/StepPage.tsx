"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { useDesign } from "@/context/DesignContext";
import type { SectionId } from "@/lib/presets";
import { StepProgress } from "@/components/flow/StepProgress";
import { StepNavigation } from "@/components/flow/StepNavigation";
import { SectionPicker } from "@/components/flow/SectionPicker";
import { StickySample } from "@/components/flow/StickySample";
import { MdExcerptPanel } from "@/components/flow/MdExcerptPanel";
import { STEP_BY_ID, STEP_COUNT } from "@/lib/steps/registry";

interface StepPageProps {
  stepId: SectionId;
}

/**
 * One step page. Layout follows one rule: the choices scroll, the result does
 * not. The options occupy a single column and the result column is pinned, so
 * every tweak is visible while you make it. On phones the result collapses to
 * one toggle above the options.
 */
export function StepPage({ stepId }: StepPageProps) {
  const { t } = useI18n();
  const { state } = useDesign();
  const step = STEP_BY_ID[stepId];
  const meta = t.sectionMeta[stepId];
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion() || state.motion === "none") return;
      const tween = gsap.from(scope.current.querySelectorAll("[data-step-reveal]"), {
        y: 10,
        opacity: 0,
        duration: 0.4,
        stagger: 0.06,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
      return () => {
        tween.kill();
      };
    },
    { scope, dependencies: [stepId], revertOnUpdate: true },
  );

  return (
    <div ref={scope} className="pb-4">
      <StepProgress current={step.index} />

      <header data-step-reveal className="mt-4 min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] text-app-muted" dir="ltr">
            {String(step.index).padStart(2, "0")} / {String(STEP_COUNT).padStart(2, "0")}
          </span>
          <h1 className="text-xl font-bold tracking-tight text-app-text sm:text-2xl">
            {meta.title}
          </h1>
        </div>
        <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-app-muted">
          {meta.summary}
        </p>
      </header>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-5">
        <div data-step-reveal className="min-w-0">
          <SectionPicker stepId={stepId} />
        </div>

        <StickySample stepId={stepId}>{step.example()}</StickySample>
      </div>

      <details data-step-reveal className="group mt-4 border-t border-app-border pt-3">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[11px] font-semibold text-app-muted hover:text-app-text">
          {t.steps.examplesTitle}
          <span className="font-mono text-app-muted" dir="ltr">
            design.md
          </span>
          <span className="ms-auto text-app-muted group-open:hidden">
            {t.preview.expand}
          </span>
          <span className="ms-auto hidden text-app-muted group-open:inline">
            {t.preview.collapse}
          </span>
        </summary>
        <div className="mt-2">
          <MdExcerptPanel stepId={stepId} />
        </div>
      </details>

      <div className="mt-5">
        <StepNavigation stepId={stepId} />
      </div>
    </div>
  );
}

"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { STEP_COUNT } from "@/lib/steps/registry";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";

interface StepProgressProps {
  /** 1-based index of the visible step. */
  current: number;
}

/**
 * Progress bar for the guided flow. GSAP animates the fill from the previous
 * step to the current one, so moving forward is felt as well as read.
 */
export function StepProgress({ current }: StepProgressProps) {
  const { t } = useI18n();
  const fillRef = useRef<HTMLSpanElement>(null);
  const percent = Math.round((current / STEP_COUNT) * 100);

  useGSAP(
    () => {
      if (!fillRef.current) return;
      if (prefersReducedMotion()) {
        gsap.set(fillRef.current, { width: `${percent}%` });
        return;
      }
      const tween = gsap.to(fillRef.current, {
        width: `${percent}%`,
        duration: 0.5,
        ease: "power2.out",
      });
      return () => {
        tween.kill();
      };
    },
    { dependencies: [percent], revertOnUpdate: true },
  );

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-semibold text-app-muted">
          {interpolate(t.steps.stepOf, { current, total: STEP_COUNT })}
        </span>
        <span className="font-mono text-[10px] text-app-muted" dir="ltr">
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={t.steps.progressLabel}
        aria-valuemin={0}
        aria-valuemax={STEP_COUNT}
        aria-valuenow={current}
        aria-valuetext={interpolate(t.steps.stepOf, { current, total: STEP_COUNT })}
        className="h-1.5 w-full overflow-hidden rounded-full bg-app-muted-bg"
      >
        <span
          ref={fillRef}
          className="block h-full rounded-full bg-app-primary"
          style={{ width: "0%" }}
        />
      </div>
      <ol className="mt-2 flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: STEP_COUNT }, (_, index) => (
          <li
            key={index}
            className={cn(
              "h-1 flex-1 rounded-full transition-colors duration-300",
              index < current ? "bg-app-primary" : "bg-app-border",
            )}
          />
        ))}
      </ol>
    </div>
  );
}

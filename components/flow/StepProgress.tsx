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
 * Segmented progress. One bar per step, so the run reads as nine discrete
 * decisions rather than a vague percentage. The most recent step lights up in
 * the accent; earlier steps settle to white so the eye never loses the frontier.
 */
export function StepProgress({ current }: StepProgressProps) {
  const { t } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  const percent = Math.round((current / STEP_COUNT) * 100);
  const label = interpolate(t.steps.stepOf, { current, total: STEP_COUNT });

  useGSAP(
    () => {
      if (!scope.current) return;
      const segments = scope.current.querySelectorAll<HTMLElement>("[data-segment]");
      if (prefersReducedMotion()) {
        gsap.set(segments, { scaleY: 1, opacity: 1 });
        return;
      }
      const tween = gsap.fromTo(
        segments,
        { scaleY: 0.35, opacity: 0.4 },
        { scaleY: 1, opacity: 1, duration: 0.35, stagger: 0.03, ease: "power2.out" },
      );
      return () => {
        tween.kill();
      };
    },
    { scope, dependencies: [current], revertOnUpdate: true },
  );

  return (
    <div ref={scope} className="min-w-0">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-medium text-muted">{label}</span>
        <span className="font-mono text-[10px] text-muted" dir="ltr">
          {percent}%
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={t.steps.progressLabel}
        aria-valuemin={0}
        aria-valuemax={STEP_COUNT}
        aria-valuenow={current}
        aria-valuetext={label}
        className="flex items-center gap-1"
      >
        {Array.from({ length: STEP_COUNT }, (_, index) => {
          const done = index + 1 < current;
          const active = index + 1 === current;
          return (
            <span
              key={index}
              data-segment
              aria-hidden="true"
              className={cn(
                "h-[3px] flex-1 origin-bottom rounded-full transition-colors duration-300",
                active && "bg-accent",
                done && "bg-foreground/55",
                !done && !active && "bg-border",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

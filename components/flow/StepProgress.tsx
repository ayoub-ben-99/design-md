"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { STEP_COUNT } from "@/lib/steps/registry";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";

interface StepProgressProps {
  /** 1-based index of the visible step. */
  current: number;
}

/**
 * Remembers where the reader was. The step page is a new route, so the
 * component remounts on every Next/Previous; a module-level value is the only
 * way for the new instance to know which bar just became active and can
 * therefore slide the highlight instead of fading it in at its destination.
 */
let lastIndex: number | null = null;

/**
 * Segmented progress. One bar per step, so the run reads as nine discrete
 * decisions rather than a vague percentage.
 *
 * Moving between steps animates the *frontier*: the highlight travels from the
 * old segment to the new one and the bars it passes fill in behind it. That
 * makes the top bars the one element that shows the direction of travel.
 */
export function StepProgress({ current }: StepProgressProps) {
  const { t } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const percent = Math.round((current / STEP_COUNT) * 100);
  const label = interpolate(t.steps.stepOf, { current, total: STEP_COUNT });
  const previous = lastIndex;
  lastIndex = current;

  useLayoutEffect(() => {
    const root = scope.current;
    const pin = marker.current;
    if (!root || !pin) return;
    const rail = root.querySelector<HTMLElement>("[data-rail]");
    const segments = Array.from(
      root.querySelectorAll<HTMLElement>("[data-segment]"),
    );
    if (!rail || segments.length === 0) return;

    /*
     * Physical geometry, not logical offsets. In RTL the visual order of the
     * segments is the reverse of the DOM order, so `offsetLeft` describes a
     * mirrored position and the highlight would land on the wrong end. A
     * bounding-box difference is the same number in both directions, and it
     * also survives the flex gap and the rounded corners.
     */
    const place = (index: number) => {
      const segment = segments[Math.max(0, Math.min(segments.length - 1, index - 1))];
      if (!segment) return { x: 0, width: 0 };
      const a = segment.getBoundingClientRect();
      const b = rail.getBoundingClientRect();
      return { x: a.left - b.left, width: a.width };
    };

    const target = place(current);
    const from = previous === null ? target : place(previous);
    const reduced = prefersReducedMotion();

    /* GSAP moves the marker with `translate` from its inline `left: 0`
       anchor, so RTL needs no special case: the placement math is physical
       and the transform is applied to whatever box the browser laid out. */
    gsap.set(pin, { width: target.width });

    if (reduced || previous === null || previous === current) {
      gsap.set(pin, { x: target.x, opacity: 1 });
      gsap.fromTo(
        segments,
        { scaleY: 0.4, opacity: 0.35 },
        {
          scaleY: 1,
          opacity: 1,
          duration: 0.35,
          stagger: 0.025,
          ease: "power2.out",
        },
      );
    } else {
      /* Park the highlight at its starting slot *now*, before the timeline
         runs, so the first painted frame is the old position and not the new
         one. Without this the bar blinks at its destination first. */
      gsap.set(pin, { x: from.x, width: from.width, opacity: 0.9 });
      /* Sweep the highlight across every bar it crosses, then settle. */
      const tl = gsap.timeline();
      tl.to(
        pin,
        {
          x: target.x,
          width: target.width,
          opacity: 1,
          duration: 0.46,
          ease: "power3.inOut",
        },
      );
      const lo = Math.min(previous, current);
      const hi = Math.max(previous, current);
      const crossed = segments
        .slice(lo - 1, hi)
        .filter((_, i) => lo - 1 + i !== current - 1);
      /* Bars the highlight sweeps past relight in travel order, so moving
         backwards the bars darken from the right rather than blinking. */
      const ordered = lo === previous ? crossed : [...crossed].reverse();
      tl.fromTo(
        ordered,
        { backgroundColor: "oklch(0.269 0 0)" },
        {
          backgroundColor: "oklch(1 0 0 / 0.55)",
          duration: 0.28,
          stagger: 0.05,
          ease: "power1.out",
        },
        0.04,
      );
      tl.fromTo(
        segments,
        { scaleY: 0.85 },
        { scaleY: 1, duration: 0.3, ease: "back.out(2)" },
        0.3,
      );
    }

    const observer = new ResizeObserver(() => {
      const next = place(current);
      gsap.set(pin, { x: next.x, width: next.width });
    });
    observer.observe(rail);
    return () => observer.disconnect();
  }, [current, previous]);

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
        className="relative"
      >
        <div data-rail className="relative flex items-center gap-1">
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

          {/*
           * The travelling highlight sits on top of the rail and is the only
           * element that moves; the bars underneath just light up as it
           * passes. It lives *inside* the rail so both share one coordinate
           * origin, and its inline inset is physical (`left`) because GSAP
           * writes `translate` on top of it — a logical inset would mirror in
           * RTL and put the highlight on the wrong end.
           */}
          <span
            ref={marker}
            aria-hidden="true"
            className="pointer-events-none absolute! bottom-0! left-0! h-[3px] rounded-full bg-accent text-accent"
            style={{
              top: "auto",
              right: "auto",
              boxShadow: "0 0 0 1px oklch(0.669 0.184 248.8 / 0.35)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

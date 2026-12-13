"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { STEP_BY_ID, STEP_COUNT, stepHref } from "@/lib/steps/registry";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";
import { SECTIONS } from "@/lib/presets";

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
 * Segmented progress — and the step switcher.
 *
 * One bar per step, so the run reads as nine discrete decisions rather than a
 * vague percentage. Each bar is a real link: the rail is the fastest way to
 * jump from step 3 to step 8 without walking the six in between, which is what
 * a builder with a finished design actually wants.
 *
 * Moving between steps animates the *frontier*: the highlight travels from the
 * old segment to the new one and the bars it passes fill in behind it. That
 * makes the top bars the one element that shows the direction of travel.
 */
export function StepProgress({ current }: StepProgressProps) {
  const { t, locale } = useI18n();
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
    const slots = Array.from(
      root.querySelectorAll<HTMLElement>("[data-segment]"),
    );
    /* Geometry comes from the link boxes (equal, flex-1); the visual tween
       goes on the hairlines inside them, so scaling never inflates the 24px
       hit area the reader is aiming at. */
    const bars = slots.map(
      (slot) => slot.querySelector<HTMLElement>("[data-segment-bar]") ?? slot,
    );
    if (!rail || slots.length === 0) return;

    /*
     * Physical geometry, not logical offsets. In RTL the visual order of the
     * segments is the reverse of the DOM order, so `offsetLeft` describes a
     * mirrored position and the highlight would land on the wrong end. A
     * bounding-box difference is the same number in both directions, and it
     * also survives the flex gap and the rounded corners.
     */
    const place = (index: number) => {
      const segment = slots[Math.max(0, Math.min(slots.length - 1, index - 1))];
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
        bars,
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
      tl.to(pin, {
        x: target.x,
        width: target.width,
        opacity: 1,
        duration: 0.46,
        ease: "power3.inOut",
      });
      const lo = Math.min(previous, current);
      const hi = Math.max(previous, current);
      const crossed = bars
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
        bars,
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
        {/*
         * The rail is a navigation list, not decoration: every bar is a link
         * to its step. The progress semantics stay on the wrapper above, so a
         * screen reader still announces "step 3 of 9" and then finds nine
         * links it can jump to.
         */}
        <div
          data-rail
          className="relative flex items-stretch gap-1"
          role="list"
          aria-label={t.nav.label}
        >
          {SECTIONS.map((section, index) => {
            const stepNumber = index + 1;
            const done = stepNumber < current;
            const active = stepNumber === current;
            const meta = t.sectionMeta[section.id];
            const step = STEP_BY_ID[section.id];
            return (
              <Link
                key={section.id}
                href={stepHref(step, locale)}
                role="listitem"
                aria-current={active ? "step" : undefined}
                aria-label={interpolate(t.nav.directLink, {
                  title: meta.title,
                })}
                title={`${stepNumber}. ${meta.title}`}
                data-segment
                data-step-link={section.id}
                className="group relative flex-1 rounded-full focus-visible:outline-none"
              >
                {/*
                 * A generous hit area (24px tall) around a 3px bar. The bar
                 * stays a hairline; the touch target does not have to be one,
                 * and a 3px link is impossible to hit with a thumb.
                 */}
                <span className="flex h-7 flex-col items-stretch justify-end gap-1.5">
                  {/*
                   * The number is the affordance. A row of hairlines reads as
                   * a divider (it did — people saw decoration, not links); a
                   * visible "3" over a bar reads as a destination, and it
                   * survives the 3px bar being nearly invisible on a dark
                   * canvas. Hidden on phones, where the tap target carries it.
                   */}
                  <span
                    className={cn(
                      "hidden text-center font-mono text-[10px] leading-none transition-colors duration-200 sm:block",
                      active
                        ? "text-accent"
                        : done
                          ? "text-foreground/60"
                          : "text-muted group-hover:text-foreground/70",
                    )}
                  >
                    {stepNumber}
                  </span>
                  <span
                    data-segment-bar
                    aria-hidden="true"
                    className={cn(
                      "h-[3px] w-full origin-bottom rounded-full transition-colors duration-300",
                      active && "bg-accent",
                      done && "bg-foreground/55",
                      !done &&
                        !active &&
                        "bg-border group-hover:bg-foreground/35",
                    )}
                  />
                </span>
              </Link>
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
            className="pointer-events-none absolute! left-0! h-[3px] rounded-full bg-accent text-accent"
            style={{
              top: "auto",
              bottom: "0px",
              right: "auto",
              boxShadow: "0 0 0 1px oklch(0.669 0.184 248.8 / 0.35)",
            }}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useRef } from "react";
import { useI18n } from "@/context/I18nContext";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import {
  AgentFigure,
  RulerFigure,
  SheetFigure,
  SourceFigure,
} from "@/components/home/explainFigures";

/**
 * What the file is, and why an agent follows it.
 *
 * This is not a scroll-through list. The section pins, and each *panel* is a
 * drawing and a paragraph that arrive together — the figure draws itself while
 * its text rises, then both leave as the next pair takes the stage. One idea on
 * screen at a time, which is the only way a 90-word paragraph survives next to
 * a 500px drawing.
 *
 * The drawings are hand-authored SVG, not icons: an icon can say "document",
 * it cannot say "a table a tool parses and a person reads". Every stroke that
 * should appear is marked `data-draw`, so the timeline measures the shape and
 * animates its own `stroke-dashoffset` without knowing what the shape is.
 *
 * Below `lg` nothing pins. The four pairs become a plain vertical read, in
 * order, with the figures at a sane size — a pinned stage on a phone traps the
 * scroll and a 500px drawing does not fit in a 360px column.
 *
 * Reduced motion never builds the timeline: the final state is the plain DOM.
 */
export function ExplainerSection() {
  const { t, locale } = useI18n();
  const scope = useRef<HTMLElement>(null);
  const rtl = locale === "ar";

  const panels = [
    {
      figure: <SheetFigure />,
      title: t.home.explainWhatTitle,
      body: t.home.explainWhatBody,
    },
    {
      figure: <AgentFigure />,
      title: t.home.explainAiTitle,
      body: t.home.explainAiBody,
    },
    {
      figure: <RulerFigure />,
      title: t.home.explainFixedTitle,
      body: t.home.explainFixedBody,
    },
    {
      figure: <SourceFigure />,
      title: t.home.explainHowTitle,
      body: t.home.explainHowBody,
    },
  ];

  useGSAP(
    () => {
      const root = scope.current;
      if (!root || prefersReducedMotion()) return;

      const stages = gsap.utils.toArray<HTMLElement>("[data-stage]");
      if (stages.length !== 4) return;

      const movie = gsap.matchMedia();

      movie.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          /*
           * Every drawable path in a stage is measured once. Doing it here, in
           * a layout pass, avoids a stroke measuring itself on every scrub tick.
           */
          const draws = stages.map((stage) =>
            Array.from(
              stage.querySelectorAll<SVGGeometryElement>("[data-draw]"),
            ).map((el) => {
              const length =
                typeof el.getTotalLength === "function"
                  ? el.getTotalLength()
                  : 0;
              gsap.set(el, {
                strokeDasharray: length,
                strokeDashoffset: length,
              });
              return { el, length };
            }),
          );
          const fills = stages.map((stage) =>
            Array.from(stage.querySelectorAll<SVGElement>("[data-fill]")),
          );

          /* Four equal slots: one panel (figure + paragraph) per slot. */
          const SLOT = 1 / 4;
          const FADE = 0.06;

          stages.forEach((stage, index) => {
            gsap.set(stage, { opacity: index === 0 ? 1 : 0 });
            /*
             * Each path resets to its OWN length. Using the first path's length
             * for the whole stage looks equivalent and is not: `stroke-dashoffset`
             * is taken modulo the dash period, so an oversized offset re-emerged
             * as a partial dash on the shorter shapes.
             */
            draws[index].forEach((d) => {
              gsap.set(d.el, { strokeDashoffset: index === 0 ? 0 : d.length });
            });
            gsap.set(fills[index], { opacity: index === 0 ? 1 : 0 });
          });

          const timeline = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "+=2600",
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          stages.forEach((stage, index) => {
            const at = index * SLOT;

            /*
             * Timing budget per slot, as fractions of SLOT:
             *   0.00 → 0.55  the pair arrives, draws, and its fills bloom
             *   0.55 → 0.89  a still hold — this is what a reader reads
             *   0.89 → 1.00  the crossfade into the next pair
             *
             * The hold is the point. An earlier pass let the staggered draw run
             * to ~0.70 of the slot with the fade-out starting at 0.72, so there
             * was no frame at all where a finished figure could be read.
             */
            if (index === 0) {
              timeline.to(
                draws[0].map((d) => d.el),
                {
                  strokeDashoffset: 0,
                  duration: SLOT * 0.28,
                  stagger: { amount: SLOT * 0.15 },
                },
                SLOT * 0.06,
              );
            } else {
              /* Straddles the boundary so the incoming pair is opaque exactly
                 as the outgoing one clears — the stage is never empty. */
              timeline.to(stage, { opacity: 1, duration: FADE }, at - FADE / 2);
              timeline.to(
                draws[index].map((d) => d.el),
                {
                  strokeDashoffset: 0,
                  duration: SLOT * 0.28,
                  stagger: { amount: SLOT * 0.15 },
                },
                at + SLOT * 0.06,
              );
              timeline.to(
                fills[index],
                { opacity: 1, duration: SLOT * 0.14 },
                at + SLOT * 0.42,
              );
            }

            if (index < stages.length - 1) {
              timeline.to(
                stage,
                { opacity: 0, duration: FADE },
                at + SLOT * 0.89,
              );
            }
          });

          /*
           * Pad to exactly 1.0.
           *
           * The scrubbed timeline is mapped across the whole pin, so its total
           * duration IS the unit the scroll positions are measured in. Left at
           * its natural length (~0.905 here) every beat sat ~10% off and the
           * "settled" offsets landed mid-crossfade, ghosting two panels over
           * each other. Padding makes slot i start at exactly i/4 of the pin.
           */
          const natural = timeline.duration();
          if (natural < 1) {
            timeline.to({}, { duration: 1 - natural }, natural);
          }

          return () => {
            gsap.set(
              draws.flat().map((d) => d.el),
              {
                clearProps: "strokeDasharray,strokeDashoffset",
              },
            );
            gsap.set(stages, { clearProps: "all" });
          };
        },
      );

      return () => movie.revert();
    },
    { scope, revertOnUpdate: true },
  );

  return (
    <section ref={scope} aria-labelledby="explain-heading">
      <div className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center">
        <div className="max-w-[46rem] lg:mx-auto lg:w-full">
          <h2
            id="explain-heading"
            className="text-[clamp(1.9rem,3.4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-foreground"
          >
            {t.home.explainTitle}
          </h2>
          <p className="mt-4 max-w-[40rem] text-[16px] leading-[1.6] text-body sm:text-[17px]">
            {t.home.explainLead}
          </p>
        </div>

        {/*
         * The stage. On desktop the four pairs share one grid cell, so a pair
         * can never push its neighbours and the section height is fixed for the
         * pin. Below `lg` the same markup becomes four stacked pairs.
         */}
        <div className="mt-12 grid lg:mx-auto lg:mt-10 lg:w-full lg:max-w-[68rem]">
          {panels.map(({ figure, title, body }, index) => (
            <div
              key={title}
              data-stage
              className="lg:col-start-1 lg:row-start-1 lg:grid lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(2rem,4.5vw,4.5rem)]"
            >
              <figure className="mb-6 lg:mb-0">
                <div
                  className="mx-auto aspect-[4/3] w-full max-w-[30rem] rounded-[var(--app-radius-panel)] border border-border bg-surface p-6 text-foreground sm:max-w-[34rem] lg:mx-0 lg:aspect-auto lg:h-[clamp(20rem,30vw,24rem)] lg:max-w-none lg:p-8"
                  /*
                   * The drawings are authored left-to-right because their
                   * direction carries meaning (guess → answer, source → screens).
                   * Flipping the box, not the SVG internals, means the whole
                   * figure reads the same way as the Arabic prose beside it while
                   * every path keeps its original coordinates for the draw-on.
                   */
                  style={rtl ? { transform: "scaleX(-1)" } : undefined}
                >
                  {figure}
                </div>
              </figure>

              <div className="min-w-0 max-w-[38rem]">
                <p
                  className="font-mono text-[12px] leading-none text-muted"
                  dir="ltr"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")} / 04
                </p>
                <h3 className="mt-3 text-[clamp(1.25rem,2vw,1.65rem)] font-semibold leading-[1.2] tracking-[-0.025em] text-foreground">
                  {title}
                </h3>
                <p className="mt-3 max-w-[34rem] text-[15px] leading-[1.7] text-body sm:text-[16px]">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

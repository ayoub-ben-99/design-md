"use client";

import { useRef } from "react";
import { useI18n } from "@/context/I18nContext";
import { gsap, useGSAP } from "@/lib/gsap";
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
 * Below `lg` nothing pins — a pinned stage on a phone traps the scroll and a
 * 500px drawing does not fit in a 360px column. The four pairs become a plain
 * vertical read, in order, and each figure draws itself in as it arrives.
 *
 * The layout does not know about the animation. The four panels are only put
 * into one shared grid cell while the pinned timeline exists, because that
 * timeline is the only thing that hides the other three. Gating the layering on
 * the timeline (instead of the other way round) is what keeps reduced motion
 * readable: with `prefers-reduced-motion: reduce` the panels are ordinary flow
 * content and cannot end up four paragraphs deep in the same box.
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
      if (!root) return;

      const stageWrap = root.querySelector<HTMLElement>("[data-stages]");
      const stages = gsap.utils.toArray<HTMLElement>("[data-stage]", root);
      if (!stageWrap || stages.length !== 4) return;

      /*
       * Every drawable path in a stage is measured once. Doing it here, in a
       * layout pass, avoids a stroke measuring itself on every scrub tick.
       * Each media branch primes its own copy because a rotation can tear one
       * branch down and build the other.
       */
      const primeDraws = () =>
        stages.map((stage) =>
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

      const collectFills = () =>
        stages.map((stage) =>
          Array.from(stage.querySelectorAll<SVGElement>("[data-fill]")).map(
            (el) => ({
              el,
              /* Fills are authored at 0.85 / 0.9, not 1. Blooming to 1 would
                 silently brighten the drawings past their design. */
              opacity: Number(el.getAttribute("opacity") ?? 1),
            }),
          ),
        );

      /* Restores a primed figure to its authored state. */
      const timelineCleanup = (
        draws: { el: SVGGeometryElement; length: number }[][],
      ) => {
        gsap.set(draws.flat().map((d) => d.el), {
          clearProps: "strokeDasharray,strokeDashoffset",
        });
        gsap.set(stages, { clearProps: "opacity,visibility" });
        stages.forEach((stage) =>
          gsap.set(stage.querySelectorAll("[data-fill]"), {
            clearProps: "opacity",
          }),
        );
      };

      const movie = gsap.matchMedia();

      movie.add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const draws = primeDraws();
          const fills = collectFills();

          /* Four equal slots: one panel (figure + paragraph) per slot. */
          const SLOT = 1 / 4;
          const FADE = 0.06;

          /*
           * Stacks the four panels into one grid cell. Set here and only here:
           * the CSS that layers them is inert until this runs, so a reader who
           * never gets a timeline — reduced motion, no JS — reads four ordinary
           * paragraphs in flow instead of four paragraphs on top of each other.
           */
          stageWrap.dataset.layered = "true";

          stages.forEach((stage, index) => {
            /*
             * `visibility` rides with the opacity. It is what keeps a parked
             * panel out of the text selection and the accessibility tree;
             * `inherit` makes the one on stage selectable again immediately.
             */
            gsap.set(stage, {
              opacity: index === 0 ? 1 : 0,
              visibility: index === 0 ? "inherit" : "hidden",
            });
            /*
             * Each path resets to its OWN length. Using the first path's length
             * for the whole stage looks equivalent and is not: `stroke-dashoffset`
             * is taken modulo the dash period, so an oversized offset re-emerged
             * as a partial dash on the shorter shapes.
             */
            draws[index].forEach((d) => {
              gsap.set(d.el, { strokeDashoffset: index === 0 ? 0 : d.length });
            });
            /* Stage 0 arrives already drawn at its authored fill strength; the
               rest wait at zero for their slot's bloom. */
            fills[index].forEach((f) =>
              gsap.set(f.el, { opacity: index === 0 ? f.opacity : 0 }),
            );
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
              timeline.set(stage, { visibility: "inherit" }, at - FADE / 2);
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
              /*
               * Bloom to each fill's own authored strength, not to 1.
               *
               * These are the printed values (`#0099FF`, `16px`, `248px`) and
               * the data chips — the half of the drawing that carries the
               * meaning. They were scheduled at 0.42 of the slot, after the
               * strokes had already finished, so a reader scrolling at any
               * normal pace reached a figure with every line drawn and every
               * value still invisible: the exact "it's a wireframe" impression
               * the values exist to kill. They now ride just behind the strokes
               * (0.10) and finish well before the hold.
               */
              fills[index].forEach((fill, n) => {
                timeline.to(
                  fill.el,
                  { opacity: fill.opacity, duration: SLOT * 0.16 },
                  at + SLOT * 0.1 + n * 0.002,
                );
              });
            }

            if (index < stages.length - 1) {
              timeline.to(
                stage,
                { opacity: 0, duration: FADE },
                at + SLOT * 0.89,
              );
              /* Parked only after it is fully faded, so it never blinks out
                 early — but from then on it is not selectable. */
              timeline.set(
                stage,
                { visibility: "hidden" },
                at + SLOT * 0.89 + FADE,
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
            timelineCleanup(draws);
            /*
             * Un-layer before the next branch builds. Rotating a tablet down to
             * portrait runs this teardown; if the attribute survived, the four
             * panels would fall back into the shared cell with nothing hiding
             * three of them — the exact stack this attribute exists to prevent.
             */
            delete stageWrap.dataset.layered;
          };
        },
      );

      /*
       * Below `lg` there is no pin, so there is no timeline to swap pairs. Each
       * panel instead draws itself in as it scrolls into view: the strokes are
       * primed hidden, then released once when the figure arrives. This is the
       * phone/tablet path — before it existed, the whole draw-on and fill bloom
       * lived inside the desktop query and mobile readers got four static
       * figures with no motion at all.
       */
      movie.add(
        "(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)",
        () => {
          const draws = primeDraws();
          const fills = collectFills();

          /* Start hidden, and stay hidden if nothing ever releases them. */
          fills.forEach((group) =>
            gsap.set(
              group.map((f) => f.el),
              { opacity: 0 },
            ),
          );

          const triggers = stages.map((stage, index) => {
            const timeline = gsap.timeline({
              scrollTrigger: {
                trigger: stage,
                start: "top 82%",
                once: true,
              },
            });

            timeline.to(
              draws[index].map((d) => d.el),
              {
                strokeDashoffset: 0,
                duration: 0.9,
                ease: "power1.inOut",
                stagger: { amount: 0.55 },
              },
              0,
            );
            timeline.to(
              fills[index].map((f) => f.el),
              {
                opacity: (n: number) => fills[index][n].opacity,
                duration: 0.5,
                ease: "power1.out",
                stagger: 0.04,
              },
              0.35,
            );
            return timeline;
          });

          const release = () => {
            /*
             * A panel already on screen when this builds — a reload partway
             * down the page — is drawn at once instead of waiting for a scroll
             * that will never come.
             */
            triggers.forEach((timeline, index) => {
              const stage = stages[index];
              const box = stage.getBoundingClientRect();
              if (box.top < window.innerHeight * 0.82) {
                timeline.progress(1);
              }
            });
          };
          const raf = requestAnimationFrame(release);

          return () => {
            cancelAnimationFrame(raf);
            triggers.forEach((timeline) => timeline.scrollTrigger?.kill());
            timelineCleanup(draws);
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
         * The stage. While the pinned timeline is alive the four pairs share one
         * grid cell, so a pair can never push its neighbours and the section
         * height holds still for the pin. Without the timeline — reduced motion,
         * no JS — `data-layered` is absent and the same markup is four stacked
         * pairs in flow.
         */}
        <div
          data-stages
          className="mt-12 grid gap-y-14 lg:mx-auto lg:mt-10 lg:w-full lg:max-w-[68rem] lg:gap-y-0"
        >
          {panels.map(({ figure, title, body }, index) => (
            <div
              key={title}
              data-stage
              className="lg:grid lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:items-center lg:gap-[clamp(2rem,4.5vw,4.5rem)]"
            >
              <figure className="mb-6 lg:mb-0">
                <div
                  /*
                   * The SVG owns the single card now. Keeping another bordered
                   * surface and padding around it would produce the old double
                   * frame, so the wrapper is only a sizing and mirroring box.
                   */
                  className="mx-auto aspect-[5/4] w-full max-w-[30rem] text-foreground sm:max-w-[34rem] lg:mx-0 lg:aspect-[5/4] lg:h-auto lg:max-w-none"
                  /*
                   * Mirror the card for Arabic so its reading order follows the
                   * prose beside it. The SVG's text counter-flips itself, while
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

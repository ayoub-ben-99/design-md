"use client";

import { useRef } from "react";
import { BookOpen, Bot, FileCode2, ShieldCheck } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";

/**
 * What the file is, and why an agent follows it.
 *
 * On desktop the section pins and the argument is *drawn*: a wire runs through
 * four stations as you scroll, and each station's explanation arrives as the
 * wire reaches it. That is the idea the section is making — one file threading
 * through a project — so the scroll position is doing the same work the
 * sentence is doing, instead of merely moving boxes.
 *
 * Below `lg` there is no pin and no wire: a pinned viewport on a phone is a
 * trap, and a four-station track does not survive a 360px column. The content
 * is identical, revealed plainly.
 *
 * Reduced motion is a real branch, not a zero duration — the timeline is never
 * built, so the final state is the plain DOM and nothing is left half-drawn.
 */
export function ExplainerSection() {
  const { t, locale } = useI18n();
  /*
   * The wire must be drawn in the reader's direction. `stroke-dashoffset`
   * reduces along the path's OWN direction, and station 01 sits on the right in
   * Arabic — so an `M0 … H1000` line would reach station 04 first. The path is
   * therefore reversed for RTL instead of mirroring the whole SVG, which would
   * also flip the dashes.
   */
  const wirePath = locale === "ar" ? "M1000 16 H0" : "M0 16 H1000";
  const scope = useRef<HTMLElement>(null);

  const points = [
    {
      icon: FileCode2,
      title: t.home.explainWhatTitle,
      body: t.home.explainWhatBody,
    },
    {
      icon: Bot,
      title: t.home.explainAiTitle,
      body: t.home.explainAiBody,
    },
    {
      icon: ShieldCheck,
      title: t.home.explainFixedTitle,
      body: t.home.explainFixedBody,
    },
    {
      icon: BookOpen,
      title: t.home.explainHowTitle,
      body: t.home.explainHowBody,
    },
  ];

  useGSAP(
    () => {
      const root = scope.current;
      if (!root || prefersReducedMotion()) return;

      const wire = root.querySelector<SVGPathElement>("[data-wire]");
      const nodes = gsap.utils.toArray<HTMLElement>("[data-station]");
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      if (!wire || nodes.length !== 4 || cards.length !== 4) return;

      const movie = gsap.matchMedia();

      /*
       * Pinning starts at `lg` only. The media query is GSAP's own, so the
       * ScrollTrigger is created and reverted with the breakpoint rather than
       * leaking a pin into a layout that cannot scroll it.
       */
      movie.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const length = wire.getTotalLength();

        gsap.set(wire, { strokeDasharray: length, strokeDashoffset: length });
        gsap.set(cards, { opacity: 0.42, y: 16 });
        gsap.set(nodes, { scale: 0.82, opacity: 0.45, transformOrigin: "50% 50%" });

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "+=1600",
            pin: true,
            scrub: 0.7,
            // The pin is created after fonts settle; anticipating it stops the
            // one-frame jump when the browser first snaps the section into place.
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        /* The wire draws across the whole pinned stretch. */
        timeline.to(wire, { strokeDashoffset: 0 }, 0);

        /*
         * Every station lights up as the wire passes it, and its explanation
         * follows. The offsets are the wire's own fractions along the track, so
         * the light and the line cannot drift apart if the copy gets longer.
         */
        nodes.forEach((node, index) => {
          const at = index * 0.25;
          timeline.to(node, { scale: 1, opacity: 1, duration: 0.1 }, at);
          timeline.to(
            cards[index],
            { opacity: 1, y: 0, duration: 0.16 },
            at + 0.03,
          );
        });

        /* A held beat at the end, so the last card is read before it unpins. */
        timeline.to({}, { duration: 0.12 });

        return () => {
          gsap.set(wire, { clearProps: "strokeDasharray,strokeDashoffset" });
          gsap.set([...nodes, ...cards], { clearProps: "all" });
        };
      });

      return () => movie.revert();
    },
    { scope, revertOnUpdate: true },
  );

  return (
    <section ref={scope} aria-labelledby="explain-heading">
      <div className="lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center">
        <div className="max-w-[46rem]">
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
         * The wire. Dashed where it has not been drawn yet, solid accent once
         * it has — so the track reads as "not wired" before you scroll and
         * "wired" after. `vector-effect` keeps the stroke 1px however the
         * viewBox is stretched to the container width.
         */}
        <div
          aria-hidden="true"
          dir="ltr"
          className="relative mt-14 hidden h-8 items-center lg:flex"
        >
          <svg
            /*
             * Deliberately NOT mirrored in RTL. `stroke-dashoffset` reduces
             * along the path's own direction, and an `H` command always runs
             * left to right — so flipping the SVG made the wire draw backwards
             * from the last station. The stations below already mirror with the
             * grid, which is the part a reader actually perceives.
             */
            className="h-8 w-full overflow-visible text-border"
            viewBox="0 0 1000 32"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d={wirePath}
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="2 8"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              data-wire
              d={wirePath}
              className="text-accent"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            {[125, 375, 625, 875].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="16"
                r="3"
                stroke="currentColor"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
        </div>

        {/*
         * Four stations across the wire on desktop; two columns of cards below
         * it. The station row carries the numerals and glyphs; the cards carry
         * the words — nothing is printed twice.
         */}
        <ol className="mt-10 hidden grid-cols-4 gap-6 lg:grid">
          {points.map(({ icon: Icon }, index) => (
            <li key={index} className="flex flex-col items-center gap-3">
              <span
                data-station
                className="flex size-12 items-center justify-center rounded-full border border-border bg-surface text-foreground"
              >
                <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <span className="font-mono text-[12px] leading-none text-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:mt-10">
          {points.map(({ title, body }, index) => (
            <article
              key={title}
              data-card
              className="border-t border-border pt-5"
            >
              <div className="flex items-baseline gap-3">
                <span
                  className="font-mono text-[12px] leading-none text-muted lg:hidden"
                  aria-hidden="true"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[16px] font-semibold leading-snug tracking-[-0.01em] text-foreground sm:text-[17px]">
                  {title}
                </h3>
              </div>
              <p className="mt-2.5 max-w-[32rem] text-[14.5px] leading-[1.65] text-body sm:text-[15px]">
                {body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

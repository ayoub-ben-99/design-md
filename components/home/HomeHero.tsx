"use client";

import { useRef } from "react";
import { ArrowRight, Download } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { FIRST_STEP, stepHref } from "@/lib/steps/registry";

/**
 * Framer-style hero: one oversized statement on a black artboard, white pill
 * CTA, and a thin meta row. The words rise in one by one, the way Framer's
 * display type lands.
 */
export function HomeHero() {
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const words = scope.current.querySelectorAll<HTMLElement>("[data-word]");
      const rest = scope.current.querySelectorAll<HTMLElement>("[data-hero-item]");

      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });
      timeline
        .from(scope.current.querySelector("[data-hero-badge]"), {
          y: -8,
          opacity: 0,
          duration: 0.4,
        })
        .from(
          words,
          { yPercent: 110, opacity: 0, duration: 0.7, stagger: 0.05 },
          "-=0.25",
        )
        .from(
          rest,
          { y: 14, opacity: 0, duration: 0.5, stagger: 0.07 },
          "-=0.4",
        );

      return () => {
        timeline.kill();
      };
    },
    { scope, revertOnUpdate: true },
  );

  const words = t.header.title.trim().split(" ");

  return (
    <div ref={scope} className="relative pt-6">
      {/* Two spotlight tiles, per the Framer spec: never more than a pair. */}
      <div
        data-hero-item
        aria-hidden="true"
        className="pointer-events-none absolute end-0 top-2 hidden w-[26%] max-w-[250px] flex-col gap-3 lg:flex"
      >
        <span className="spotlight block h-[104px] [background-color:var(--spotlight-violet)]" />
        <span className="spotlight ms-8 block h-[104px] [background-color:var(--spotlight-magenta)]" />
      </div>

      <span
        data-hero-badge
        className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-2.5 py-1 text-[12px] font-medium text-muted"
      >
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
        {t.header.badge}
      </span>

      {/* display-xxl: 500 weight, 0.85 leading, -5.5% tracking at poster size */}
      <h1 className="mt-8 max-w-[46rem] lg:max-w-[70%] text-[clamp(2.5rem,6.4vw,4.6rem)] font-medium leading-[0.92] tracking-[-0.05em] text-foreground">
        <span className="block overflow-hidden">
          {words.map((word, index) => (
            <span key={`${word}-${index}`} data-word className="inline-block">
              {word}
              {"\u00A0"}
            </span>
          ))}
        </span>
        <span className="block overflow-hidden">
          <span
            data-word
            className="inline-block font-mono text-accent"
            dir="ltr"
          >
            {t.header.titleAccent}
          </span>
        </span>
      </h1>

      <p
        data-hero-item
        className="mt-6 max-w-xl text-[17px] leading-[1.35] tracking-[-0.01em] text-muted"
      >
        {t.header.subtitle}
      </p>

      <div data-hero-item className="mt-8 flex flex-wrap items-center gap-3">
        <AppLinkButton
          href={stepHref(FIRST_STEP, locale)}
          variant="primary"
          icon={<Download size={16} strokeWidth={2} aria-hidden="true" />}
          iconAfter={
            <ArrowRight
              size={15}
              strokeWidth={2}
              aria-hidden="true"
              className="rtl:-scale-x-100"
            />
          }
          className="h-11 px-5 text-[14px]"
        >
          {t.home.start}
        </AppLinkButton>
        <span className="text-[13px] text-muted">{t.home.startHint}</span>
      </div>

      <div
        data-hero-item
        className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-separator pt-5 text-[12px] font-medium text-muted"
      >
        {t.header.checks.map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-muted" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

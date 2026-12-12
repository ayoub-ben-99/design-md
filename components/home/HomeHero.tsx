"use client";

import { useRef } from "react";
import { ArrowRight, Download, Sparkles } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { FIRST_STEP, stepHref } from "@/lib/steps/registry";
import { SITE } from "@/constants/site";

/**
 * Home hero: an intro that animates once with GSAP, ending in the primary
 * "design the design.md" call to action that starts the step flow.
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
          {
            yPercent: 108,
            opacity: 0,
            duration: 0.62,
            stagger: 0.055,
          },
          "-=0.24",
        )
        .from(
          rest,
          {
            y: 14,
            opacity: 0,
            duration: 0.5,
            stagger: 0.07,
          },
          "-=0.34",
        )
        .from(
          scope.current.querySelectorAll("[data-hero-line]"),
          { scaleX: 0, transformOrigin: "start center", duration: 0.55 },
          "-=0.35",
        );

      return () => {
        timeline.kill();
      };
    },
    { scope, revertOnUpdate: true },
  );

  const titleLead = t.header.title.trim();
  const titleAccent = t.header.titleAccent;

  return (
    <div ref={scope} className="relative">
      <span
        data-hero-badge
        className="inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-surface px-2.5 py-1 text-[11px] font-semibold text-app-muted"
      >
        <Sparkles size={12} strokeWidth={1.75} aria-hidden="true" className="text-app-primary" />
        {t.header.badge}
      </span>

      <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-[1.15] tracking-tight text-app-text sm:text-4xl lg:text-[2.85rem]">
        <span className="block overflow-hidden">
          {titleLead.split(" ").map((word, index) => (
            <span key={`${word}-${index}`} data-word className="inline-block">
              {word}
              {"\u00A0"}
            </span>
          ))}
        </span>
        <span className="block overflow-hidden">
          <span data-word className="inline-block font-mono text-app-primary-ink" dir="ltr">
            {titleAccent}
          </span>
        </span>
      </h1>

      <p
        data-hero-item
        className="mt-4 max-w-xl text-sm leading-relaxed text-app-muted sm:text-[15px]"
      >
        {t.header.subtitle}
      </p>

      <div data-hero-item className="mt-6 flex flex-wrap items-center gap-3">
        <AppLinkButton
          href={stepHref(FIRST_STEP, locale)}
          variant="primary"
          icon={<Download size={17} strokeWidth={1.9} aria-hidden="true" />}
          iconAfter={
            <ArrowRight
              size={16}
              strokeWidth={1.9}
              aria-hidden="true"
              className="rtl:-scale-x-100"
            />
          }
        >
          {t.home.start}
        </AppLinkButton>
        <span className="text-[11px] text-app-muted">{t.home.startHint}</span>
      </div>

      <div
        data-hero-item
        className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-app-muted"
      >
        {t.header.checks.map((item) => (
          <span key={item} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-app-primary"
            />
            {item}
          </span>
        ))}
        <span className="font-mono text-[10px] uppercase tracking-wide" dir="ltr">
          {SITE.shortName}
        </span>
      </div>

      <hr data-hero-line className="mt-8 border-app-border" />
    </div>
  );
}

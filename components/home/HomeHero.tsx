"use client";

import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { FIRST_STEP, stepHref } from "@/lib/steps/registry";

/**
 * The whole home page is one statement and one button.
 *
 * Earlier versions stacked a hero, a nine-row list, an output preview and two
 * explanation cards — four competing subjects. This is deliberately quieter:
 * the words arrive, the button follows, and the steps sit underneath as a
 * compact grid. Nothing else is on the page.
 */
export function HomeHero() {
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;

      const lines = scope.current.querySelectorAll<HTMLElement>("[data-line]");
      const rest = scope.current.querySelectorAll<HTMLElement>("[data-hero-item]");

      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        delay: 0.05,
      });

      timeline
        .from(lines, {
          yPercent: 115,
          opacity: 0,
          duration: 0.72,
          stagger: 0.07,
        })
        .from(rest, { y: 12, opacity: 0, duration: 0.45, stagger: 0.06 }, "-=0.45");

      return () => {
        timeline.kill();
      };
    },
    { scope, revertOnUpdate: true },
  );

  const words = t.header.title.trim().split(" ");

  return (
    <div ref={scope} className="pt-10 sm:pt-16">
      <span
        data-hero-item
        className="inline-flex items-center gap-2 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted"
      >
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-success" />
        {t.header.badge}
      </span>

      {/* Display: tight tracking, tight leading, two lines at most. */}
      <h1 className="mt-6 max-w-[52rem] text-[clamp(2.4rem,6.2vw,4.4rem)] font-medium leading-[0.94] tracking-[-0.05em] text-foreground">
        <span className="block overflow-hidden pb-1">
          <span data-line className="block">
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                {word}
                {index < words.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </span>
        </span>
        <span className="block overflow-hidden pb-1">
          <span data-line className="block font-mono text-accent" dir="ltr">
            {t.header.titleAccent}
          </span>
        </span>
      </h1>

      <p
        data-hero-item
        className="mt-5 max-w-[34rem] text-[16px] leading-[1.4] tracking-[-0.01em] text-muted"
      >
        {t.header.subtitle}
      </p>

      <div data-hero-item className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
        <AppLinkButton
          href={stepHref(FIRST_STEP, locale)}
          variant="primary"
          size="lg"
          iconAfter={
            <ArrowRight
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="rtl:-scale-x-100"
            />
          }
        >
          {t.home.start}
        </AppLinkButton>
        <span className="text-[13px] text-muted">{t.home.startHint}</span>
      </div>
    </div>
  );
}

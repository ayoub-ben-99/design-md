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

      const root = scope.current;
      const badge = root.querySelector<HTMLElement>("[data-hero-badge]");
      const words = root.querySelectorAll<HTMLElement>("[data-word]");
      const accent = root.querySelector<HTMLElement>("[data-hero-accent]");
      const rest = root.querySelectorAll<HTMLElement>("[data-hero-item]");
      const glow = root.querySelector<HTMLElement>("[data-hero-glow]");

      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        delay: 0.05,
      });

      /*
       * Word-by-word, not line-by-line. The heading is one sentence that wraps
       * differently at every breakpoint; animating per word means the reveal
       * is identical at 390px and 1440px without measuring anything.
       */
      if (badge) {
        timeline.from(badge, { autoAlpha: 0, y: -8, duration: 0.4 });
      }
      timeline
        .from(
          words,
          {
            yPercent: 120,
            autoAlpha: 0,
            duration: 0.62,
            stagger: 0.045,
          },
          0.06,
        )
        .from(
          accent,
          { autoAlpha: 0, scale: 0.92, duration: 0.5, ease: "back.out(2)" },
          "-=0.28",
        )
        .from(
          rest,
          { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.07 },
          "-=0.34",
        );

      /*
       * A slow, non-repeating drift on the accent word's glow. Deliberately a
       * one-shot ease rather than an infinite loop: a pulsing halo on a page
       * someone reads for a minute becomes a blinking light in their eye, and
       * "animate everything" is not "loop everything".
       */
      const drift = glow
        ? gsap.fromTo(
            glow,
            { scale: 0.8, autoAlpha: 0 },
            {
              scale: 1,
              autoAlpha: 1,
              duration: 1.4,
              ease: "power2.out",
              delay: 0.2,
            },
          )
        : null;

      return () => {
        timeline.kill();
        drift?.kill();
      };
    },
    { scope, revertOnUpdate: true },
  );

  const words = t.header.title.trim().split(" ");

  return (
    <div ref={scope} className="pt-10 sm:pt-16">
      <span
        data-hero-badge
        className="inline-flex items-center gap-2 rounded-full border border-border px-2.5 py-1 text-[12.5px] font-medium text-muted"
      >
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-success"
        />
        {t.header.badge}
      </span>

      {/*
       * One sentence, not a heading with a caption under it.
       *
       * This used to be two block lines: the sentence, then `design.md` alone on
       * its own line in a mono face. Set at the same font-size, a monospace face
       * is optically much larger than the sans beside it — so the accent read as
       * a separate, heavier slab hanging under the heading rather than the end of
       * the sentence, and in RTL it detached to the far edge.
       *
       * It now flows inline at 0.78em, which is where mono and this sans first
       * look like the same size; the file name keeps its monospace voice — it is
       * a file, and the code face says so — without changing the sentence's
       * scale. `dir="ltr"` stays on the accent alone so the `.md` dot and letter
       * order survive inside an RTL sentence.
       *
       * The mask is padded and pulled back by the same amount: the slide-up
       * reveal needs a clip box, but a flush one cuts the descenders of `g` —
       * which this line now contains. Both values are em-based so they track the
       * clamp() above instead of being tuned to one breakpoint.
       */}
      <h1 className="mt-6 max-w-[52rem] text-[clamp(2.4rem,6.2vw,4.4rem)] font-medium leading-[1.02] tracking-[-0.045em] text-foreground">
        <span
          className="block overflow-hidden"
          style={{ paddingBottom: "0.2em", marginBottom: "-0.2em" }}
        >
          <span data-line className="block">
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                {/* The mask is inline-block so it clips only its own word; the
                    inner span is what rises. An inline mask would clip nothing,
                    and putting the whole sentence in a block mask would cut its
                    descenders at the bottom edge. */}
                <span className="inline-block overflow-hidden align-bottom">
                  <span data-word className="inline-block">
                    {word}
                  </span>
                </span>
                {index < words.length - 1 ? " " : ""}
              </span>
            ))}
            {/* Spaces, not `\u00A0`, between the words above and before the
             * accent. No-break spaces were gluing the whole sentence into one
             * unbreakable run: at 390px the run measured 376px inside a 358px
             * mask and `overflow-hidden` ate the tail ("...decisions int").
             * Normal spaces give the sentence wrap points at every word; the
             * mask still clips vertically for the slide-up reveal, which is
             * what it is there for. */}{" "}
            <span
              data-hero-accent
              className="relative inline-block font-mono text-[0.78em] tracking-[-0.02em] text-accent"
              dir="ltr"
            >
              {/* A soft halo behind the file name — the one bit of light on an
                  otherwise black page, so the eye lands on `design.md` first. */}
              <span
                data-hero-glow
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-14 -inset-y-8 -z-10"
                style={{
                  /* A radial gradient, not a blurred box: the blur of a
                     rounded rect still has a visible edge where the box ends,
                     which read as a grey smudge behind the word. */
                  background:
                    "radial-gradient(closest-side, oklch(0.669 0.184 248.8 / 0.34), transparent)",
                }}
              />
              {t.header.titleAccent}
            </span>
          </span>
        </span>
      </h1>

      <p
        data-hero-item
        className="mt-5 max-w-[36rem] text-[17px] leading-[1.55] tracking-[-0.01em] text-muted sm:text-[18px]"
      >
        {t.header.subtitle}
      </p>

      <div
        data-hero-item
        className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3"
      >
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
        <span className="text-[14px] text-muted">{t.home.startHint}</span>
      </div>
    </div>
  );
}

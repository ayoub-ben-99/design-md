"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { useDesign } from "@/context/DesignContext";
import type { SectionId } from "@/lib/presets";
import { StepProgress } from "@/components/flow/StepProgress";
import { StepNavigation } from "@/components/flow/StepNavigation";
import { SectionPicker } from "@/components/flow/SectionPicker";
import { StickySample } from "@/components/flow/StickySample";
import { MdExcerptPanel } from "@/components/flow/MdExcerptPanel";
import { STEP_BY_ID, STEP_COUNT } from "@/lib/steps/registry";
import { cn } from "@/lib/cn";
import { useFlowKeyboard } from "@/hooks/useFlowKeyboard";
import { FlowKeyboardHint } from "@/components/flow/FlowKeyboardHint";

interface StepPageProps {
  stepId: SectionId;
}

/**
 * One step page. Two rules hold the layout together: choices scroll while the
 * sample stays pinned, and the eye in the sample's own toolbar can hide it so
 * the options get the full width. Typography follows Framer's display scale — a
 * tight headline over a quiet 13px body.
 */
export function StepPage({ stepId }: StepPageProps) {
  const { t } = useI18n();
  /*
   * The result panel can be hidden by the eye in its own toolbar, and hiding it
   * hands its whole column to the options. That is the direction the space
   * should move: the list is what the reader is working in, and someone part-way
   * down nine steps of choices wants the choices wider, not the sample bigger.
   * The flag is per page, so nothing persists across steps.
   *
   * It starts hidden on phones, where the result would otherwise sit above the
   * options and push them below the fold. The breakpoint has to be read in JS
   * rather than left to CSS, because `aria-expanded` must describe what is
   * actually on screen.
   */
  const [sampleOpen, setSampleOpen] = useState<boolean | null>(null);
  const [isWide, setIsWide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const previewOpen = sampleOpen ?? isWide;
  const { state } = useDesign();
  const step = STEP_BY_ID[stepId];
  const meta = t.sectionMeta[stepId];
  const scope = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useFlowKeyboard(stepId);

  /*
   * Steps always advance to the next route in the same order, so the browser
   * cannot tell us whether the reader went forward or back. The step index
   * can: a rise from below reads as moving on, a settle from above as
   * returning, and the eye gets the direction before the headline is read.
   */
  const previousIndex = useRef<number | null>(null);
  const fromBelow =
    previousIndex.current === null || step.index >= previousIndex.current;

  /*
   * A step change is a context switch, not a page load, so the transition is
   * deliberately short: one quick lift of the whole column. Animating four
   * separate blocks over 450ms with a stagger made every Next click feel like
   * waiting, which is the opposite of what this is meant to communicate.
   */
  useGSAP(
    () => {
      const root = scope.current;
      if (!root || prefersReducedMotion() || state.motion === "none") return;
      const blocks = root.querySelectorAll<HTMLElement>("[data-step-reveal]");

      const ctx = gsap.context(() => {
        /* The blocks rise in reading order. The offset is small and staggered
           tightly so nine files of chrome never feel like a slideshow. */
        gsap.fromTo(
          blocks,
          { y: fromBelow ? 14 : -10, opacity: 0.3 },
          {
            y: 0,
            opacity: 1,
            duration: 0.34,
            stagger: 0.045,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
        );
        /* The headline arrives a touch later than its number, which is what
           makes the top of the page feel assembled rather than stamped. */
        const title = root.querySelector<HTMLElement>("[data-step-title]");
        if (title) {
          gsap.fromTo(
            title,
            { y: fromBelow ? 10 : -6, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.4,
              delay: 0.05,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
          );
        }
      }, root);

      previousIndex.current = step.index;
      return () => ctx.revert();
    },
    { scope, dependencies: [pathname, step.index], revertOnUpdate: true },
  );

  return (
    <div ref={scope} className="pb-8">
      <div className="mt-6">
        <StepProgress current={step.index} />
      </div>

      <header data-step-reveal className="mt-7 max-w-3xl">
        <span
          className="font-mono text-[11.5px] tracking-[0.06em] text-muted"
          dir="ltr"
        >
          {String(step.index).padStart(2, "0")} /{" "}
          {String(STEP_COUNT).padStart(2, "0")}
        </span>
        {/* display-md: 32px / 500 / -1px tracking */}
        <h1
          data-step-title
          className="mt-2 text-[clamp(1.9rem,3.4vw,2rem)] font-medium leading-[1.08] tracking-[-0.045em] text-foreground"
        >
          {meta.title}
        </h1>
        <p className="mt-2.5 max-w-prose text-[14px] leading-[1.35] tracking-[-0.01em] text-muted">
          {meta.summary}
        </p>
      </header>

      <div className="mt-7">
        {/*
         * Two states on desktop: options beside the result, or options alone at
         * full width when the result is hidden. The column widths animate on a
         * grid-template-columns transition, which the browser interpolates for
         * us — no JS tween to drift out of sync with the layout.
         *
         * The hidden result keeps a narrow rail instead of disappearing: its
         * eye has to stay reachable, and a column that shrinks to zero would
         * take the only way back with it. That holds on phones too — a panel
         * hidden outright hides the only control that could reopen it.
         */}
        <div
          className={cn(
            /*
             * One column on phones, two from `lg`. The single column has to be
             * declared: with no template, `display:grid` falls back to an
             * implicit `auto` track, which shrink-wraps to the hidden panel's
             * 28px rail and squeezes the whole page into it.
             */
            /*
             * `items-start` on phones only. From `lg` the two cells must stretch
             * to the row's height: a cell that is only as tall as the panel
             * inside it gives `sticky` nowhere to travel, so a fixed-height
             * panel sits at the top of a short step and scrolls away with the
             * page — while on a long step it happens to look pinned. Stretching
             * the cell makes the behaviour identical on every step.
             */
            "grid grid-cols-1 items-start gap-4 lg:items-start lg:gap-5",
            "lg:transition-[grid-template-columns] lg:duration-400 lg:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            previewOpen
              ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
              : "lg:grid-cols-[minmax(0,1fr)_auto]",
          )}
        >
          <div id="step-options" data-step-reveal className="min-w-0">
            <SectionPicker stepId={stepId} />
          </div>

          {/*
           * The hidden result collapses to a rail rather than to nothing — see
           * the grid comment above. Deliberately *not* `inert`: the rail's eye
           * is the way back, and disabling the column would strand the reader
           * with a result they cannot reopen.
           */}
          {/*
           * Closed on a phone there is no second column to shrink, so the rail
           * parks itself at the inline end as a small handle instead of sitting
           * alone on a full-width line.
           */}
          <div
            className={cn(
              "min-w-0",
              /* The cell has to fill the row's height, otherwise a `sticky`
                 child inside it has no tall ancestor to travel within and it
                 scrolls away with the page instead of pinning. */
              /* Reserve the viewport height for the row so a fixed-height panel
                 always has a container tall enough to stick inside, even on a
                 step whose options column is only a few hundred pixels. */
              previewOpen && "lg:min-h-[calc(100dvh-6rem)]",
              !previewOpen &&
                "w-fit justify-self-end lg:w-auto lg:justify-self-auto",
            )}
          >
            <StickySample
              stepId={stepId}
              open={previewOpen}
              onToggle={() => setSampleOpen(!previewOpen)}
            >
              {step.example()}
            </StickySample>
          </div>
        </div>
      </div>

      <details
        data-step-reveal
        className="group mt-6 border-t border-border pt-3"
      >
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[11.5px] font-semibold text-muted transition-colors hover:text-foreground">
          {t.steps.examplesTitle}
          <span className="font-mono text-muted" dir="ltr">
            design.md
          </span>
          <span className="ms-auto text-muted group-open:hidden">
            {t.preview.expand}
          </span>
          <span className="ms-auto hidden text-muted group-open:inline">
            {t.preview.collapse}
          </span>
        </summary>
        <div className="mt-2">
          <MdExcerptPanel stepId={stepId} />
        </div>
      </details>

      {/* Sticky footer: "Next" is the one control used on every page, so it
          stays within reach instead of sitting below a long options column. */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-border bg-background/85 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
        <StepNavigation stepId={stepId} />
        <FlowKeyboardHint />
      </div>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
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
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { STEP_BY_ID, STEP_COUNT } from "@/lib/steps/registry";
import { cn } from "@/lib/cn";
import { useFlowKeyboard } from "@/hooks/useFlowKeyboard";
import { FlowKeyboardHint } from "@/components/flow/FlowKeyboardHint";

interface StepPageProps {
  stepId: SectionId;
}

/**
 * One step page. Two rules hold the layout together: choices scroll while the
 * sample stays pinned, and on phones the sample collapses to a toggle above the
 * options. Typography follows Framer's display scale — a tight headline over a
 * quiet 13px body.
 */
export function StepPage({ stepId }: StepPageProps) {
  const { t } = useI18n();
  /*
   * The options column can be folded away, which hands its whole width to the
   * result: the one thing a designer wants when judging a sample is more of it,
   * and the list is a menu, not the work. The flag is per page rather than
   * global — a reader who folded the list on the colors step still gets the
   * list first on the next one.
   */
  const [listOpen, setListOpen] = useState(true);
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
          className="font-mono text-[11px] tracking-[0.06em] text-muted"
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
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={() => setListOpen((value) => !value)}
            aria-expanded={listOpen}
            aria-controls="step-options"
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] border border-border bg-surface px-2 text-muted transition-colors hover:border-foreground/25 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            {listOpen ? (
              <PanelLeftClose
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className="rtl:-scale-x-100"
              />
            ) : (
              <PanelLeftOpen
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className="rtl:-scale-x-100"
              />
            )}
            <span className="text-[11px] font-semibold">
              {listOpen ? t.steps.hideList : t.steps.showList}
            </span>
          </button>
        </div>

        {/*
         * Three states, not two: list beside sample, sample alone at full
         * width, and (on phones) the sample stacked over the list.
         *
         * On desktop the list does not unmount — it slides shut on a width
         * transition, so the handle stays where the eye left it and no content
         * below jumps. On phones a collapsing 1.2fr column would squeeze the
         * text instead, so the list is simply hidden and the sample takes the
         * screen.
         */}
        <div
          className={cn(
            "grid items-start gap-4 lg:gap-5",
            "lg:transition-[grid-template-columns] lg:duration-400 lg:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            listOpen
              ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
              : "lg:grid-cols-[0fr_minmax(0,1fr)]",
          )}
        >
          <div
            id="step-options"
            data-step-reveal
            aria-hidden={!listOpen}
            inert={!listOpen}
            className={cn(
              "min-w-0",
              /* Phones: hidden outright, with no horizontal squeeze. */
              !listOpen && "hidden lg:block",
              /* Desktop: width-driven, with the inner panel kept at its
                 natural size so it does not reflow while the column shrinks. */
              "lg:overflow-hidden",
              !listOpen && "lg:opacity-0",
              "transition-opacity duration-200",
            )}
          >
            <div className="min-w-[18rem]">
              <SectionPicker stepId={stepId} />
            </div>
          </div>

          <StickySample stepId={stepId}>{step.example()}</StickySample>
        </div>
      </div>

      <details
        data-step-reveal
        className="group mt-6 border-t border-border pt-3"
      >
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[11px] font-semibold text-muted transition-colors hover:text-foreground">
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

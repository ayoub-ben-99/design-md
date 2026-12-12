"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Languages, MonitorPlay } from "lucide-react";
import type { SectionId } from "@/lib/presets";
import { useI18n } from "@/context/I18nContext";
import { usePreviewLanguage } from "@/context/PreviewLanguageContext";
import { ColorModeToggle } from "@/components/preview/ColorModeToggle";
import { PreviewStage } from "@/components/preview/PreviewStage";
import { cn } from "@/lib/cn";

interface StickySampleProps {
  stepId: SectionId;
  /** Rendered by the step (a per-step result sample). */
  children: React.ReactNode;
}

type SampleMode = "sample" | "live";

const iconButton =
  "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * The result column. On large screens it is pinned next to the options, so
 * scrolling the choices never scrolls the example away: the example stays put
 * and only the options move.
 *
 * The toolbar is icon-only and fits one line at the top of the panel: the live
 * switch, the example-language switch, the colour-mode switch and the eye that
 * collapses the body. The result is shown at its natural width — there is one
 * way the design is meant to be seen, so there is no width to choose.
 */
export function StickySample({ stepId, children }: StickySampleProps) {
  const { t } = useI18n();
  const { lang, setLang } = usePreviewLanguage();
  const [mode, setMode] = useState<SampleMode>("sample");
  /*
   * `null` is the un-decided state: the sample is open on large screens, where
   * it has its own column, and collapsed on phones, where it would otherwise
   * push the options below the fold. One tap decides it explicitly.
   *
   * The breakpoint has to be read in JS rather than left to CSS, because
   * `aria-expanded` must describe what is actually on screen — a toggle that
   * says "expanded" over a hidden body is a lie to screen readers and to the
   * tests that guard this.
   */
  const [open, setOpen] = useState<boolean | null>(null);
  const [isWide, setIsWide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const expanded = open ?? isWide;
  const surfaceRef = useRef<HTMLDivElement>(null);

  const live = mode === "live";

  return (
    <div
      data-step-reveal
      className="min-w-0 lg:sticky lg:top-3 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto lg:pb-1 scrollbar-slim"
    >
      <div className="overflow-hidden rounded-[var(--app-radius-panel)] border border-border bg-surface">
        <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
          <h2 className="min-w-0 flex-1 truncate ps-1 text-[12px] font-bold text-foreground">
            {live ? t.preview.liveLabel : t.sectionMeta[stepId].sample}
          </h2>

          <ColorModeToggle />

          {/* Live preview switch. */}
          <button
            type="button"
            onClick={() =>
              setMode((value) => (value === "live" ? "sample" : "live"))
            }
            aria-pressed={live}
            aria-label={t.preview.title}
            title={t.preview.title}
            className={cn(
              iconButton,
              live
                ? "border-foreground/30 bg-surface-secondary text-foreground"
                : "border-border bg-surface text-muted hover:text-foreground",
            )}
          >
            <MonitorPlay size={14} strokeWidth={1.9} aria-hidden="true" />
          </button>

          {/* Example language — the copy inside the sample, nothing else. */}
          <button
            type="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            aria-label={t.sections.layout.directionSample}
            title={t.sections.layout.directionSample}
            className={cn(
              iconButton,
              "gap-1 px-1.5",
              lang === "ar"
                ? "border-border bg-surface text-muted hover:text-foreground"
                : "border-foreground/30 bg-surface-secondary text-foreground",
            )}
          >
            <Languages size={14} strokeWidth={1.9} aria-hidden="true" />
            <span className="font-mono text-[9px] font-bold uppercase">
              {lang}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setOpen(!expanded)}
            aria-expanded={expanded}
            aria-controls="sticky-sample-body"
            aria-label={expanded ? t.preview.collapse : t.preview.expand}
            title={expanded ? t.preview.collapse : t.preview.expand}
            className={cn(
              iconButton,
              open === true
                ? "border-foreground/30 bg-surface-secondary text-foreground"
                : "border-border bg-surface text-muted hover:text-foreground",
            )}
          >
            {expanded ? (
              <Eye size={14} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <EyeOff size={14} strokeWidth={1.9} aria-hidden="true" />
            )}
          </button>
        </div>

        {/*
         * Collapsing by max-height (rather than unmounting) keeps the sample
         * state — a running animation, a playing hover — intact through the
         * fold, and gives the transition something to interpolate.
         */}
        <div
          id="sticky-sample-body"
          className={cn(
            "overflow-hidden transition-[max-height,opacity] duration-300 ease-out",
            expanded ? "max-h-[80rem] opacity-100" : "max-h-0 opacity-0",
          )}
          aria-hidden={!expanded}
          /* Collapsed content is still in the DOM, so it must also leave the
             tab order — otherwise Tab walks into a panel nobody can see. */
          inert={!expanded}
        >
          <div className="p-3">
            {live ? (
              <div className="overflow-hidden rounded-[calc(var(--app-radius-control)-2px)] border border-border bg-background">
                <PreviewStage surfaceRef={surfaceRef} />
              </div>
            ) : (
              children
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

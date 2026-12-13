"use client";

import { useRef, useState } from "react";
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
  /**
   * Whether the result is showing. Owned by the step page, because collapsing
   * the result does not just hide a box: it hands the whole column back to the
   * options, which is a layout decision the grid has to make.
   */
  open: boolean;
  onToggle: () => void;
}

type SampleMode = "sample" | "live";

/*
 * Every toolbar control is 28px tall. Icon-only controls are also 28px wide, so
 * the row reads as a run of equal squares — but anything carrying a label must
 * be allowed to *widen*. `w-7` was on the shared class, so the language button
 * was pinned at 28px, squeezed its `Languages` glyph down to 6px and pushed
 * "EN" out through its own border onto the eye button beside it.
 */
const iconButton =
  "inline-flex h-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
const iconOnly = cn(iconButton, "w-7");
const iconWithLabel = cn(iconButton, "gap-1 px-1.5");

/**
 * The result column. On large screens it is pinned next to the options, so
 * scrolling the choices never scrolls the example away: the example stays put
 * and only the options move.
 *
 * The toolbar is icon-only and fits one line at the top of the panel: the live
 * switch, the example-language switch, the colour-mode switch and the eye that
 * hides the result. The eye is the **only** way to hide it — hiding the result
 * gives its width to the options, which is the thing a reader wants when they
 * are working through a long list of choices. The result is shown at its
 * natural width: there is one way the design is meant to be seen, so there is
 * no width to choose.
 */
export function StickySample({
  stepId,
  children,
  open,
  onToggle,
}: StickySampleProps) {
  const { t } = useI18n();
  const { lang, setLang } = usePreviewLanguage();
  const [mode, setMode] = useState<SampleMode>("sample");
  const surfaceRef = useRef<HTMLDivElement>(null);

  const expanded = open;
  const live = mode === "live";

  return (
    /*
     * The panel is the one scroll container, not a stack of them.
     *
     * Previously the outer column scrolled (`lg:overflow-y-auto` + `max-h`) and
     * `PreviewStage` scrolled again inside it, so the live preview showed two
     * scrollbars and a wheel gesture could land on either. Now the column only
     * pins; the framed body below is the single scroller, and on large screens
     * the *panel* height is fixed so the toolbar and the frame stay put while
     * the result moves.
     */
    <div
      data-step-reveal
      className="flex min-w-0 flex-col lg:sticky lg:top-3 lg:self-start"
    >
      {/*
       * A frame that hugs its content. The toolbar and the frame edges stay
       * put; only the body inside moves. The panel takes the height of what it
       * holds, up to a ceiling (below) — so a short sample ends at its own last
       * pixel instead of sitting on a dead band, and a long one scrolls its
       * body rather than growing past the viewport.
       */}
      <div
        data-sample-panel
        className={cn(
          "flex min-h-0 flex-col overflow-hidden rounded-[var(--app-radius-panel)] border border-border bg-surface",
          /*
           * A *ceiling*, not a fixed height.
           *
           * The number is the space between the panel's pin offset and the
           * sticky footer (12px top, a 90px footer, 12px of room) — without
           * subtracting it the panel's bottom edge ran under the bar and hid the
           * last line and the only scrollbar.
           *
           * It used to be `h-`, which forced every sample to that exact height.
           * Short results — three cards under a shadow, five radius chips — then
           * sat on top of a large dead band, because the frame was tall whether
           * or not anything filled it. As `max-h-` the panel is exactly as tall
           * as its content up to that ceiling, and only the long samples scroll.
           */
          expanded && "lg:max-h-[calc(100dvh-7.25rem)]",
        )}
      >
        <div
          className={cn(
            "flex gap-1",
            /*
             * Open: a normal one-line toolbar across the panel. Closed: a
             * vertical strip, because the column is now only as wide as its
             * content and a horizontal row would reserve the width of the
             * controls it no longer shows.
             */
            expanded
              ? "items-center border-b border-border px-2 py-1.5"
              : "flex-col items-center px-1 py-1.5",
          )}
        >
          {expanded ? (
            <h2 className="min-w-0 flex-1 truncate ps-1 text-[12px] font-bold text-foreground">
              {live ? t.preview.liveLabel : t.sectionMeta[stepId].sample}
            </h2>
          ) : null}

          {/*
           * Closed, the panel is a rail whose only control is the eye. The
           * other buttons would have nothing to act on — a colour switch with
           * no surface in view, a language switch with no copy — and hiding
           * them keeps the rail narrow enough to sit beside the list instead of
           * eating it.
           */}
          {expanded ? (
            <>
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
                  iconOnly,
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
                  iconWithLabel,
                  lang === "ar"
                    ? "border-border bg-surface text-muted hover:text-foreground"
                    : "border-foreground/30 bg-surface-secondary text-foreground",
                )}
              >
                {/*
                 * 12px, not 14: at toolbar size the mirror-writing strokes of a
                 * 14px `Languages` glyph close up and read as a smudge. The
                 * label keeps a fixed width so switching ar↔en does not resize
                 * the row under the cursor.
                 */}
                <Languages size={12} strokeWidth={2} aria-hidden="true" />
                <span
                  className="inline-block w-4 text-center font-mono text-[11.5px] font-bold uppercase leading-none"
                  dir="ltr"
                >
                  {lang}
                </span>
              </button>
            </>
          ) : null}

          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls="sticky-sample-body"
            aria-label={expanded ? t.preview.collapse : t.preview.expand}
            title={expanded ? t.preview.collapse : t.preview.expand}
            className={cn(
              iconOnly,
              /* Lit while hidden: the button is the way back. */
              !expanded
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
         * Collapsing animation without the collapsed panel claiming width.
         *
         * A row-track transition (0fr → 1fr) gives an exact, symmetric curve,
         * but the content inside still lays out at its natural size — and since
         * the column is sized `auto`, that content decides the rail's width no
         * matter how tall the track is. So while closing, the body is taken out
         * of flow (`absolute`) and given a viewport-relative width to animate
         * against; the rail keeps only its toolbar. Both directions are
         * `opacity` + `translate` on a fixed interval, which is why the open
         * and close feel like the same movement.
         */}
        <div
          className={cn(
            "overflow-hidden transition-[max-height,opacity] duration-300 ease-out",
            expanded
              ? "relative flex min-h-0 flex-col opacity-100 lg:flex-1 lg:overflow-hidden"
              : "pointer-events-none absolute inset-x-0 top-full max-h-0 w-[min(24rem,80vw)] opacity-0",
          )}
          aria-hidden={!expanded}
          inert={!expanded}
        >
          {/*
           * The single scrolling body. `overflow-y-auto` only from `lg` up: on a
           * phone the panel grows with the page, which is the natural gesture
           * there — a fixed inner scroller inside a page scroller is exactly the
           * trap this change removes.
           */}
          <div
            id="sticky-sample-body"
            className="p-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto scrollbar-slim"
          >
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

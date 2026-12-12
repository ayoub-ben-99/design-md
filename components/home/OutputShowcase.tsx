"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Download, FileCode2 } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { generateDesignMd } from "@/lib/generateDesignMd";
import { designFileName } from "@/lib/download";
import { interpolate } from "@/lib/locale";
import { MarkdownDocument } from "@/components/flow/MarkdownDocument";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { RESULTS_PATH, href } from "@/lib/steps/registry";
import { FONT_BY_KEY, RADIUS_BY_KEY } from "@/lib/presets";
import { currentColors } from "@/lib/theme";

/*
 * How much of the file the markdown half shows. The document is ~600 lines; the
 * half exists to prove what the file *is*, so it shows the head — title,
 * summary, the at-a-glance table — and stops.
 */
const PREVIEW_CHARS = 1100;

/**
 * Readable ink for a filled swatch. The palette is user-authored and can be any
 * lightness, so a fixed white label would vanish on a pale accent.
 */
function contrastOn(hex: string): string {
  const value = (hex || "").replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  if (full.length !== 6) return "#ffffff";
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lin = (c: number) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return luminance > 0.45 ? "#0b0b0b" : "#ffffff";
}

type Side = 0 | 1;

/**
 * The same design, split down the middle: the file on one side, the interface it
 * builds on the other.
 *
 * Both halves are always visible — that is the whole point. A staggered
 * single-panel slideshow asks the reader to hold one state in memory while the
 * other animates in; two halves side by side let them compare without
 * remembering anything.
 *
 * The switch between them does not *hide* either half. It moves emphasis: one
 * side at full strength, the other stepped back. Dragging the knob moves the
 * emphasis with your hand, which makes the relationship between the two halves
 * feel like something you are holding rather than something you are being shown.
 *
 * Motion is small on purpose. The dim/undim is a 0.4s opacity and scale settle
 * with GSAP; nothing slides across the page, nothing changes height. Frame
 * height is fixed so the section never pushes the footer around.
 */
export function OutputShowcase() {
  const { state } = useDesign();
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [side, setSide] = useState<Side>(0);

  const full = generateDesignMd(state);

  /*
   * Cut at the last blank line before the limit. A character cut lands mid-table
   * and leaves a row with no header above it; trimming to the paragraph break
   * means the excerpt always ends on a complete block.
   */
  const excerpt = (limit: number): string => {
    const head = full.slice(0, limit);
    const boundary = head.lastIndexOf("\n\n");
    return boundary > limit * 0.5
      ? head.slice(0, boundary)
      : head.replace(/\n[^\n]*$/, "");
  };

  const preview = excerpt(PREVIEW_CHARS);
  const total = full.split("\n").length;

  const typeface = FONT_BY_KEY[state.font];
  const radius = RADIUS_BY_KEY[state.radius];
  const palette = currentColors(state);

  /* ---------------------------------------------------------------------- */
  /* Emphasis                                                                */
  /* ---------------------------------------------------------------------- */
  /*
   * `0.34` was the first value and it was a mistake: on a near-black surface it
   * made the secondary half unreadable, which defeats the whole point — you
   * cannot compare against something you cannot read. `0.55` still reads as
   * stepped back while keeping the text legible.
   */
  useGSAP(
    () => {
      if (!scope.current) return;
      const markdown =
        scope.current.querySelector<HTMLElement>("[data-half='0']");
      const applied =
        scope.current.querySelector<HTMLElement>("[data-half='1']");
      if (!markdown || !applied) return;

      /*
       * Only dim where both halves are actually on screen. Below `lg` the switch
       * shows one half at a time, so there is nothing to step back from — and
       * lowering the opacity of the visible half would just make it muddy.
       */
      const stacked =
        typeof window !== "undefined" &&
        window.matchMedia("(max-width: 1023px)").matches;

      const dim = (el: HTMLElement, amount: number) => {
        const emphasised = side === amount;
        const opacity = stacked || emphasised ? 1 : 0.55;
        if (prefersReducedMotion()) {
          gsap.set(el, { opacity, scale: 1 });
          return;
        }
        gsap.to(el, {
          opacity,
          scale: emphasised ? 1 : 0.994,
          duration: 0.4,
          ease: "power2.out",
        });
      };

      dim(markdown, 0);
      dim(applied, 1);
    },
    { scope, dependencies: [side], revertOnUpdate: true },
  );

  /* ---------------------------------------------------------------------- */
  /* The switch                                                              */
  /* ---------------------------------------------------------------------- */
  const knobRef = useRef<HTMLSpanElement>(null);
  const [dragging, setDragging] = useState(false);

  const setFromRatio = useCallback((ratio: number) => {
    const next: Side = ratio < 0.5 ? 0 : 1;
    setSide((current) => (current === next ? current : next));
  }, []);

  /*
   * Pointer drag. The knob follows the finger and the emphasis commits at the
   * midpoint, so the switch feels continuous rather than binary — you feel the
   * change happen under your hand instead of waiting for a tap to resolve.
   */
  useEffect(() => {
    if (!dragging) return;
    const track = trackRef.current;
    const knob = knobRef.current;
    if (!track || !knob) return;

    const onMove = (event: PointerEvent) => {
      const rect = track.getBoundingClientRect();
      if (rect.width === 0) return;
      const knobWidth = knob.getBoundingClientRect().width;
      const pad = 4; /* matches the track's 0.25rem padding */
      const span = Math.max(rect.width - knobWidth - pad * 2, 1);
      /*
       * Measure from the *inline start*, not from `rect.left`. The knob is
       * positioned with `insetInlineStart`, which resolves to `right` in RTL;
       * using the physical left there made the knob travel against the pointer.
       */
      const rtl = getComputedStyle(track).direction === "rtl";
      const inlineStart = rtl
        ? rect.left + rect.width - (event.clientX - rect.left)
        : event.clientX - rect.left;
      const ratio = Math.min(Math.max((inlineStart - pad) / span, 0), 1);
      knob.style.insetInlineStart = `calc(0.25rem + ${ratio * span}px)`;
      setFromRatio(ratio);
    };
    const onUp = () => {
      setDragging(false);
      /* Settle to the nearest end so the knob never rests half-way. */
      const settled = side === 0 ? 0 : 1;
      const percent = settled * 100;
      const knobWidth = knob.getBoundingClientRect().width;
      const travel =
        track.clientWidth - knobWidth - 8; /* 0.25rem left + right */
      const target = `calc(0.25rem + ${(percent / 100) * travel}px)`;
      if (prefersReducedMotion()) {
        knob.style.insetInlineStart = target;
      } else {
        gsap.to(knob, {
          insetInlineStart: target,
          duration: 0.28,
          ease: "power3.out",
        });
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, side, setFromRatio]);

  /*
   * The resting position has to be set imperatively because it is a percentage
   * of a track whose width is only known after layout — and because the drag
   * writes to it directly. Kept in sync with `side` so keyboard and tap moves
   * land in the same place as a drag would.
   */
  useEffect(() => {
    if (dragging) return;
    const track = trackRef.current;
    const knob = knobRef.current;
    if (!track || !knob) return;
    /*
     * `insetInlineStart` is logical: in LTR it resolves to `left`, in RTL to
     * `right`. So the same start/travel values work in both directions and the
     * side must NOT be mirrored here — doing that flipped it twice.
     */
    const knobWidth = knob.getBoundingClientRect().width;
    const travel = track.clientWidth - knobWidth - 8; /* 0.25rem each side */
    const percent = side * 100;
    const target = `calc(0.25rem + ${(percent / 100) * travel}px)`;
    if (prefersReducedMotion()) {
      knob.style.insetInlineStart = target;
      return;
    }
    gsap.to(knob, {
      insetInlineStart: target,
      duration: 0.34,
      ease: "power3.out",
    });
  }, [side, dragging]);

  const sides = [t.home.stageDocument, t.home.stageApplied];

  return (
    <section ref={scope} aria-labelledby="showcase-heading">
      {/* ------------------------------------------------------------------ */}
      {/* Header: what this is, and the switch that moves emphasis.           */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p
          id="showcase-heading"
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
        >
          {t.home.showcaseTitle}
        </p>

        <div
          ref={trackRef}
          role="radiogroup"
          aria-label={t.home.showcaseTitle}
          onKeyDown={(event) => {
            /*
             * The hint under the panel tells people they can use the arrow keys,
             * so the arrows have to work. RTL matters: in a right-to-left layout
             * the *next* option is to the left, so ArrowLeft must advance and
             * ArrowRight must go back, or the control fights the reader's eye.
             */
            const rtl =
              getComputedStyle(event.currentTarget).direction === "rtl";
            const forward = rtl ? "ArrowLeft" : "ArrowRight";
            const back = rtl ? "ArrowRight" : "ArrowLeft";
            if (event.key === forward) {
              event.preventDefault();
              setSide(1);
            } else if (event.key === back) {
              event.preventDefault();
              setSide(0);
            } else if (event.key === "Home") {
              event.preventDefault();
              setSide(0);
            } else if (event.key === "End") {
              event.preventDefault();
              setSide(1);
            }
          }}
          onPointerDown={() => setDragging(true)}
          className="relative flex w-[13.5rem] shrink-0 cursor-grab touch-none items-center rounded-full border border-border bg-surface p-1 active:cursor-grabbing"
        >
          {/* The travelling knob. Decorative to assistive tech — the two radio
              options below carry the semantics and the keyboard path. */}
          <span
            ref={knobRef}
            aria-hidden="true"
            className="absolute top-1 bottom-1 z-10 w-[calc(50%-0.375rem)] rounded-full bg-foreground shadow-sm"
            style={{ insetInlineStart: "0.25rem" }}
          />

          {sides.map((label, index) => (
            <button
              key={label}
              type="button"
              role="radio"
              aria-checked={side === index}
              tabIndex={side === index ? 0 : -1}
              onClick={() => setSide(index as Side)}
              className="relative z-20 flex-1 rounded-full py-1.5 text-center text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              style={{
                color:
                  side === index
                    ? "var(--color-background)"
                    : "var(--color-muted)",
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* The panel. Fixed height, two halves, one seam.                      */}
      {/* ------------------------------------------------------------------ */}
      <div
        className="relative mt-3 w-full overflow-hidden border border-border bg-surface"
        style={{ borderRadius: "var(--app-radius-panel)" }}
      >
        <div className="grid h-[22rem] sm:h-[24rem] lg:h-[26rem] lg:grid-cols-2">
          {/* --------------------------------------------------------- */}
          {/* Half one: the file                                        */}
          {/* --------------------------------------------------------- */}
          <div
            data-half="0"
            className="hidden min-h-0 flex-col overflow-hidden border-b border-border data-[on=true]:flex lg:flex lg:border-b-0 lg:border-e"
            data-on={side === 0}
          >
            <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5">
              <FileCode2
                size={13}
                strokeWidth={1.75}
                aria-hidden="true"
                className="shrink-0 text-muted"
              />
              <span
                className="truncate font-mono text-[10px] text-muted"
                dir="ltr"
              >
                {designFileName(state.projectName, "md")}
              </span>
              <span className="ms-auto shrink-0 font-mono text-[10px] text-muted">
                {interpolate(t.md.linesCount, { count: total })}
              </span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 scrollbar-slim">
              <MarkdownDocument source={preview} />
            </div>
          </div>

          {/* --------------------------------------------------------- */}
          {/* Half two: the interface it builds                          */}
          {/* --------------------------------------------------------- */}
          <div
            data-half="1"
            className="hidden min-h-0 flex-col overflow-hidden data-[on=true]:flex lg:flex"
            data-on={side === 1}
          >
            <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: palette.primary }}
                aria-hidden="true"
              />
              <span className="truncate text-[10px] font-medium text-muted">
                {t.home.appliedBadge}
              </span>
              <span
                className="ms-auto shrink-0 font-mono text-[10px] text-muted"
                dir="ltr"
              >
                {state.colorMode}
              </span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 scrollbar-slim">
              <p
                className="text-[19px] font-semibold leading-tight tracking-[-0.02em]"
                style={{ fontFamily: typeface.family }}
              >
                {t.home.appliedHeading}
              </p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">
                {t.home.appliedBody}
              </p>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold"
                  style={{
                    borderRadius: radius.px === 9999 ? "9999px" : radius.value,
                    background: "var(--color-foreground)",
                    color: "var(--color-background)",
                  }}
                >
                  {t.home.start}
                  <ArrowRight size={10} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <span
                  className="inline-flex items-center px-3 py-1.5 text-[11px] font-medium"
                  style={{
                    borderRadius: radius.px === 9999 ? "9999px" : radius.value,
                    border: "1px solid var(--color-border)",
                    background: "var(--color-surface-secondary)",
                    color: "var(--color-surface-secondary-foreground)",
                  }}
                >
                  {t.home.appliedSecondary}
                </span>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                {(
                  ["primary", "accent", "success", "warning", "error"] as const
                ).map((role) => (
                  <span
                    key={role}
                    title={role}
                    className="grid h-6 w-6 place-items-center font-mono text-[9px] font-semibold uppercase"
                    style={{
                      borderRadius:
                        radius.px === 9999
                          ? "9999px"
                          : `calc(${radius.value} * 0.6)`,
                      background: palette[role],
                      color: contrastOn(palette[role]),
                    }}
                  >
                    {role[0]}
                  </span>
                ))}
              </div>

              <dl className="mt-3.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-border pt-3 font-mono text-[10px]">
                <dt className="text-muted">font</dt>
                <dd className="truncate text-foreground/80" dir="ltr">
                  {typeface.label}
                </dd>
                <dt className="text-muted">radius</dt>
                <dd className="text-foreground/80" dir="ltr">
                  {radius.value}
                </dd>
                <dt className="text-muted">scale</dt>
                <dd className="truncate text-foreground/80" dir="ltr">
                  {state.typeScale}
                </dd>
                <dt className="text-muted">mode</dt>
                <dd className="truncate text-foreground/80" dir="ltr">
                  {state.colorMode}
                </dd>
              </dl>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] leading-relaxed text-muted">
          {t.home.showcaseHint}
        </p>
        <AppLinkButton
          href={href(locale, RESULTS_PATH)}
          variant="secondary"
          size="sm"
          className="shrink-0"
          iconAfter={<Download size={13} strokeWidth={2} aria-hidden="true" />}
        >
          {t.home.openResult}
        </AppLinkButton>
      </div>
    </section>
  );
}

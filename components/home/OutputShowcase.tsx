"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Download, GripVertical } from "lucide-react";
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
import { buildSurfaceMap, mutedTextColor } from "@/lib/theme";
import { mixHex } from "@/lib/contrast";

/* How much of the document the markdown layer shows. */
const PREVIEW_CHARS = 1100;

/* The showcase always renders the dark half of the palette — see the comment
   where the palette is chosen. Named so the readouts can agree with the paint. */
const SHOWCASE_MODE = "dark";

/**
 * Readable ink for a filled swatch. User palettes can be any lightness, so a
 * fixed white label would vanish on a pale accent.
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

/**
 * The comparison wipe: the markdown underneath, the interface on top, and a
 * handle in the middle that slides to reveal either one.
 *
 * This is the familiar before/after pattern, and it is the right one here for a
 * specific reason: the two things being compared occupy the *same* rectangle.
 * The file and the interface it generates are the same object described two
 * ways, so wiping between them reads as one surface changing its nature rather
 * than two panels sitting next to each other.
 *
 * Both layers are laid out identically and stacked. Only `clip-path` on the top
 * layer moves — no width changes, no reflow, so the text inside never reflows
 * mid-drag, which is what makes these sliders feel cheap when done with widths.
 */
export function OutputShowcase() {
  const { state, varsStyle } = useDesign();
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  /* 50 = the seam is in the middle. 0 = all markdown. 100 = all applied. */
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const positionRef = useRef(50);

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
  /*
   * The market animation of this page is "your file becomes your interface" —
   * and a file preview reads best on dark. So this one panel deliberately shows
   * the DARK half of the chosen palette even when the visitor has picked light
   * mode for the product itself: the contrast between a black markdown editor
   * and a lit-up interface is the whole comparison, and it is what the eye
   * expects from a diff. The chosen light/dark choice still governs every real
   * preview inside the steps; only this showcase is pinned.
   */
  const palette = state.colors.dark;
  const surfaces = buildSurfaceMap(palette);
  /* Same derivations the theme writes into --color-*, so this half matches
     the samples in the steps instead of inventing its own neutrals. */
  const tones = {
    background: surfaces.background,
    surface: surfaces.surface,
    text: palette.text,
    muted: mutedTextColor(palette),
    border: mixHex(surfaces.background, palette.text, 0.16),
    borderStrong: mixHex(surfaces.background, palette.text, 0.32),
  };

  /* ---------------------------------------------------------------------- */
  /* Dragging                                                                */
  /* ---------------------------------------------------------------------- */
  /*
   * A single commit function used by pointer, keyboard and click so every input
   * path lands in exactly the same place. `rtl` matters: the seam is a physical
   * position, but the *reading* of "more applied" is toward the inline end.
   */
  /*
   * Set the moment a human touches the control — drag, key, or click. The intro
   * tween checks it before every frame. Without it, a visitor who pressed an
   * arrow key during the 1.2s entrance saw their input overwritten: the tween
   * kept writing its own value and then parked the seam back at 50, so the
   * slider looked broken for exactly the first second it was on screen.
   */
  const userTookOver = useRef(false);

  const commit = useCallback((value: number) => {
    const clamped = Math.min(Math.max(value, 0), 100);
    positionRef.current = clamped;
    setPosition(clamped);
  }, []);

  const claim = useCallback(() => {
    userTookOver.current = true;
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const frame = frameRef.current;
    if (!frame) return;

    const onMove = (event: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      if (rect.width === 0) return;
      const ratio = (event.clientX - rect.left) / rect.width;
      commit(Math.round(ratio * 100));
    };
    const onUp = () => setDragging(false);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [dragging, commit]);

  /* ---------------------------------------------------------------------- */
  /* Intro gesture                                                           */
  /* ---------------------------------------------------------------------- */
  /*
   * One short sweep on first paint so the interaction advertises itself: the
   * handle travels a little and settles back to the middle. Without it the panel
   * looks like a still image with a dot on it.
   */
  /*
   * Runs ONCE, on mount. It must not depend on `dragging`: that made the effect
   * re-run every time a drag started or ended, so the gesture would restart
   * after the reader had already positioned the seam and snap it back to the
   * middle. A one-shot guard is the only correct thing here — an intro
   * animation gets exactly one chance.
   */
  const introDone = useRef(false);
  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion() || introDone.current) return;
      introDone.current = true;

      const proxy = { value: 50 };
      let cancelled = false;
      const tween = gsap.to(proxy, {
        value: 62,
        duration: 0.5,
        delay: 0.7,
        ease: "power2.inOut",
        yoyo: true,
        repeat: 1,
        onUpdate: () => {
          /* Never fight the pointer or a key. */
          if (dragging || cancelled || userTookOver.current) return;
          commit(Math.round(proxy.value));
        },
        onComplete: () => {
          /* Land exactly on centre, whatever frame it stopped on — unless the
             reader has already chosen a position, in which case leave it. */
          if (!cancelled && !userTookOver.current) commit(50);
        },
      });
      return () => {
        cancelled = true;
        tween.kill();
      };
    },
    { scope },
  );

  const sides = [t.home.stageDocument, t.home.stageApplied];

  return (
    <section ref={scope} aria-labelledby="showcase-heading">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p
          id="showcase-heading"
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
        >
          {t.home.showcaseTitle}
        </p>
        <p className="font-mono text-[10px] text-muted" aria-hidden="true">
          {position > 50
            ? t.home.stageDocument
            : position < 50
              ? t.home.stageApplied
              : `${t.home.stageDocument} / ${t.home.stageApplied}`}
        </p>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* The comparison surface. One box, two stacked layers, one seam.      */}
      {/* ------------------------------------------------------------------ */}
      <div
        ref={frameRef}
        onPointerDown={() => {
          claim();
          setDragging(true);
        }}
        className="group relative mt-3 w-full touch-none select-none overflow-hidden border border-border bg-surface"
        style={{
          borderRadius: "var(--app-radius-panel)",
          cursor: dragging ? "grabbing" : "grab",
        }}
      >
        {/* ------------------------------------------------------------ */}
        {/* Base layer: the file. Always visible; the top layer wipes it.  */}
        {/* ------------------------------------------------------------ */}
        <div className="flex h-[26rem] flex-col">
          <div className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-2.5">
            <span
              className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em] text-muted"
              aria-hidden="true"
            >
              {t.home.stageDocument}
            </span>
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

        {/* ------------------------------------------------------------ */}
        {/* Top layer: the interface. Clipped from the seam rightward.     */}
        {/* ------------------------------------------------------------ */}
        <div
          className="absolute inset-0"
          style={{
            /* Painted with the chosen tokens, not the builder's dark chrome —
               the whole point of this half is "this is your interface". */
            ...varsStyle,
            backgroundColor: palette.background,
            color: tones.text,
            fontFamily: typeface.family,
            clipPath: `inset(0 0 0 ${position}%)`,
            /* The clip must not animate via CSS — the pointer sets it every
               frame, and a transition would lag behind the hand. */
            willChange: "clip-path",
          }}
        >
          <div className="flex h-full flex-col">
            <div
              className="flex shrink-0 items-center gap-2 border-b px-4 py-2.5"
              style={{ borderColor: tones.border }}
            >
              <span
                className="shrink-0 font-mono text-[10px] uppercase tracking-[0.12em]"
                style={{ color: tones.muted }}
                aria-hidden="true"
              >
                {t.home.stageApplied}
              </span>
              <span
                className="truncate text-[10px] font-medium"
                style={{ color: tones.muted }}
              >
                {state.projectName || t.home.appliedBadge}
              </span>
              <span
                className="ms-auto shrink-0 font-mono text-[10px]"
                style={{ color: tones.muted }}
                dir="ltr"
              >
                {SHOWCASE_MODE}
              </span>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto scrollbar-slim">
              {/*
               * Two columns that fill the frame, not a left-aligned block. A
               * wipe reveals the right-hand region of this layer, so content
               * that hugged the left edge would show as empty panel the moment
               * the seam moved past the middle.
               */}
              {/*
               * A wipe clips this layer from the left, so content has to be
               * spread across the FULL width — a left-aligned block vanishes the
               * moment the seam passes the middle and leaves a near-empty
               * panel. This is a screen-like composition: a header band, a
               * control band, a palette band, and a values band, each spanning
               * the width so any slice of it still reads as an interface.
               */}
              {/*
               * A wipe clips this layer from the left, so BOTH halves of this
               * composition need real content — otherwise the moment the seam
               * passes the middle the revealed side is an empty panel. Two
               * columns, each with its own heading and body, means any
               * horizontal slice reads as an interface rather than a gap.
               */}
              <div className="grid gap-8 px-6 py-6 sm:grid-cols-2 sm:px-8 lg:h-full lg:content-between">
                <div className="flex flex-col justify-between gap-6">
                  <p
                    className="text-[23px] font-semibold leading-tight tracking-[-0.025em]"
                    style={{ fontFamily: typeface.family }}
                  >
                    {t.home.appliedHeading}
                  </p>
                  <p
                    className="mt-2 text-[12px] leading-relaxed"
                    style={{ color: tones.muted }}
                  >
                    {t.home.appliedBody}
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11.5px] font-semibold"
                      style={{
                        borderRadius:
                          radius.px === 9999 ? "9999px" : radius.value,
                        background: palette.primary,
                        color: contrastOn(palette.primary),
                      }}
                    >
                      {t.home.start}
                      <ArrowRight
                        size={11}
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    </span>
                    <span
                      className="inline-flex items-center px-3.5 py-2 text-[11.5px] font-medium"
                      style={{
                        borderRadius:
                          radius.px === 9999 ? "9999px" : radius.value,
                        border: `1px solid ${tones.border}`,
                        background: surfaces.surface,
                        color: tones.text,
                      }}
                    >
                      {t.home.appliedSecondary}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {(
                      [
                        "primary",
                        "secondary",
                        "accent",
                        "success",
                        "warning",
                        "error",
                      ] as const
                    ).map((role) => (
                      <span
                        key={role}
                        title={role}
                        className="grid h-9 w-9 place-items-center font-mono text-[9px] font-semibold uppercase"
                        style={{
                          borderRadius:
                            radius.px === 9999
                              ? "9999px"
                              : `calc(${radius.value} * 0.75)`,
                          background: palette[role],
                          color: contrastOn(palette[role]),
                        }}
                      >
                        {role[0]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right column: a specimen card, so this side is never blank. */}
                <div
                  className="flex flex-col justify-between border-t pt-5 sm:border-s sm:border-t-0 sm:ps-8 sm:pt-0"
                  style={{ borderColor: tones.border }}
                >
                  <span
                    className="font-mono text-[9.5px] uppercase tracking-[0.12em]"
                    style={{ color: tones.muted }}
                  >
                    {t.home.appliedSample}
                  </span>
                  <div
                    className="border p-3.5"
                    style={{
                      borderRadius:
                        radius.px === 9999 ? "9999px" : radius.value,
                      borderColor: tones.border,
                      background: surfaces.surface,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-7 w-7 shrink-0 rounded-full"
                        style={{ background: palette.accent }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-medium">
                          {state.projectName || t.home.appliedBadge}
                        </p>
                        <p
                          className="truncate text-[10px]"
                          style={{ color: tones.muted }}
                        >
                          {typeface.label}
                        </p>
                      </div>
                    </div>

                    <div
                      className="mt-3 border px-2.5 py-2 font-mono text-[10px]"
                      style={{
                        borderColor: tones.border,
                        background: tones.background,
                        color: tones.muted,
                        borderRadius:
                          radius.px === 9999
                            ? "9999px"
                            : `calc(${radius.value} * 0.75)`,
                      }}
                      dir="ltr"
                    >
                      {radius.value} · {state.typeScale}
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[10.5px]">
                    <dt style={{ color: tones.muted }}>font</dt>
                    <dd
                      className="truncate"
                      dir="ltr"
                      style={{ color: tones.text }}
                    >
                      {typeface.label}
                    </dd>
                    <dt style={{ color: tones.muted }}>mode</dt>
                    <dd
                      className="truncate"
                      dir="ltr"
                      style={{ color: tones.text }}
                    >
                      {SHOWCASE_MODE}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>

            {/* A closing band so the panel is filled top to bottom — and so a
                wipe past the middle never uncovers bare canvas. */}
            <div
              className="flex shrink-0 flex-wrap items-center gap-2 border-t px-6 py-3 sm:px-8"
              style={{ borderColor: tones.border }}
            >
              <span
                className="rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em]"
                style={{
                  background: surfaces.surface,
                  color: tones.muted,
                  borderRadius: "var(--radius-pill)",
                }}
              >
                {state.paletteId}
              </span>
              <span
                className="rounded-full px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.1em]"
                style={{
                  background: surfaces.surface,
                  color: tones.muted,
                  borderRadius: "var(--radius-pill)",
                }}
              >
                {SHOWCASE_MODE}
              </span>
              <span
                className="ms-auto font-mono text-[10px]"
                style={{ color: tones.muted }}
                dir="ltr"
              >
                {state.paletteId} · {radius.value}
              </span>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------------------ */}
        {/* The seam and its handle.                                       */}
        {/* ------------------------------------------------------------ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-20 w-px bg-accent"
          style={{ left: `${position}%` }}
        />

        <div
          role="slider"
          tabIndex={0}
          aria-label={t.home.showcaseTitle}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={position}
          aria-valuetext={
            position >= 50
              ? `${t.home.stageDocument} ${position}%`
              : `${t.home.stageApplied} ${100 - position}%`
          }
          onKeyDown={(event) => {
            claim();
            /*
             * A slider must move with the arrows. RTL is the subtle part: the
             * seam is physical, so "toward the applied side" is leftward in
             * Arabic — ArrowLeft has to reveal more interface, not less.
             */
            const rtl =
              getComputedStyle(event.currentTarget).direction === "rtl";
            const towardsApplied = rtl ? "ArrowLeft" : "ArrowRight";
            const towardsDocument = rtl ? "ArrowRight" : "ArrowLeft";
            const step = event.shiftKey ? 10 : 2;
            if (event.key === towardsApplied) {
              event.preventDefault();
              commit(positionRef.current + step);
            } else if (event.key === towardsDocument) {
              event.preventDefault();
              commit(positionRef.current - step);
            } else if (event.key === "Home") {
              event.preventDefault();
              commit(0);
            } else if (event.key === "End") {
              event.preventDefault();
              commit(100);
            }
          }}
          className="absolute top-0 bottom-0 z-30 flex w-11 -translate-x-1/2 cursor-grab touch-none items-center justify-center outline-none active:cursor-grabbing"
          style={{ left: `${position}%` }}
        >
          {/* Hit area is 44px wide for the pointer; the visible knob is smaller. */}
          <span className="grid h-9 w-9 place-items-center rounded-full border border-border bg-surface shadow-lg ring-1 ring-accent/30 transition-transform group-hover:scale-105 focus-visible:ring-2 focus-visible:ring-accent">
            <GripVertical
              size={14}
              strokeWidth={2}
              aria-hidden="true"
              className="text-foreground"
            />
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {sides.map((label, index) => {
            /*
             * `inset(0 0 0 X%)` clips X% off the *left*, so the applied layer
             * survives on the right: 0 shows all interface, 100 all markdown.
             * These targets follow that physical mapping — getting it backwards
             * made "Markdown" fill the panel with the interface.
             */
            const target = index === 0 ? 100 : 0;
            const active = index === 0 ? position > 50 : position < 50;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  claim();
                  commit(target);
                }}
                aria-pressed={active}
                className="rounded-full px-2.5 py-1 text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                style={{
                  color: active
                    ? "var(--color-foreground)"
                    : "var(--color-muted)",
                  background: active
                    ? "var(--color-surface-secondary)"
                    : "transparent",
                }}
              >
                {label}
              </button>
            );
          })}
          <span className="text-[11px] text-muted">{t.home.showcaseHint}</span>
        </div>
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

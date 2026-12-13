"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Palette,
  Shuffle,
  Sparkles,
  Type,
} from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { dirForLocale } from "@/lib/locale";

import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { FIRST_STEP, stepHref } from "@/lib/steps/registry";
import {
  PALETTES,
  RADII,
  SHADOWS,
  FONT_BY_KEY,
  scaleRadius,
} from "@/lib/presets";
import { buildSurfaceMap, mutedTextColor } from "@/lib/theme";
import { mixHex } from "@/lib/contrast";
import type { DesignState } from "@/types/design";
import type { FontKey, PaletteId } from "@/types/design";

/*
 * A short list, not the full registry. The home page is a taste; nine families
 * is already more than anyone samples. These four are the ones that change the
 * *voice* of a design most visibly, one per category.
 */
const FONT_SHOWCASE: FontKey[] = [
  "cairo",
  "inter",
  "playfairDisplay",
  "jetBrainsMono",
];

const PALETTE_SHOWCASE: PaletteId[] = ["ocean", "violet", "sunset", "forest"];

/*
 * Four decisions, one dimension. Every published theme playground we looked at
 * (token-playground, design-tokener, Material Theme Builder) does the same
 * thing: it never shows you four groups of controls at once. It asks for one
 * decision, shows the result, then asks for the next. Eleven chips in four
 * stacked groups is a settings page; four tabs with four chips each is a toy
 * you can understand in one glance.
 */
const AXES = [
  { id: "font", icon: Type },
  { id: "color", icon: Palette },
  { id: "shape", icon: Sparkles },
] as const;

type AxisId = (typeof AXES)[number]["id"];

/**
 * Readable ink for a filled swatch. Palettes can be any lightness, so a fixed
 * white label vanishes on a pale accent.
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
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return luminance > 0.34 ? "#0b0b0c" : "#ffffff";
}

/* The chosen palette's own colours, dark half — what the colour axis edits. */
function paletteColor(state: DesignState, role: "primary" | "text" | "accent") {
  return state.colors.dark[role];
}

/**
 * The "try it" block: a real specimen driven by real state, with one decision
 * on screen at a time.
 *
 * This is the piece the page was missing. The wipe above proves what the file
 * *is*; this proves what making decisions *feels* like before someone commits
 * to nine steps. Every control writes to the same store the builder uses, so
 * anything picked here is still picked when they open step one — it is a
 * shortcut into the flow, not a demo that throws the work away.
 *
 * The layout is deliberately lopsided: the specimen is large and never moves,
 * the controls are a narrow rail beside it. That is the whole trick — the
 * result stays put while your hand moves, so you are comparing states rather
 * than hunting for what changed.
 */
export function DesignPlayground() {
  const { state, dispatch } = useDesign();
  const { t, locale } = useI18n();
  const specimenDir = dirForLocale(locale);
  const scope = useRef<HTMLDivElement>(null);
  const [pulse, setPulse] = useState(0);
  const [axis, setAxis] = useState<AxisId>("font");

  /*
   * The specimen's *chrome* is the site's own theme — Tajawal, the app rail
   * tokens — and only the axis being edited is drawn from the store. Dressing
   * the whole card in the visitor's palette made the specimen change twice for
   * every choice (once for the chip they touched, once because the palette
   * moved underneath it), and the causal link between a chip and the result
   * became unreadable. The one exception is a faint wash keyed to the chosen
   * primary, so the colour axis still has presence.
   */
  const surfaces = useMemo(
    () => buildSurfaceMap(state.colors.dark),
    [state.colors.dark],
  );
  const tones = useMemo(
    () => ({
      muted: mutedTextColor(state.colors.dark),
      border: mixHex(surfaces.background, state.colors.dark.text, 0.16),
    }),
    [surfaces.background, state.colors.dark],
  );

  /*
   * The specimen renders `t.home.applied*` — the *interface* dictionary, not
   * the preview samples. So its direction has to follow that same dictionary.
   *
   * It used to come from `usePreviewDirection()`, which follows the pinned
   * preview language. Pinning the example to Arabic while reading the site in
   * English then gave an `rtl` box full of English text: the sentence ended
   * with its period on the left and every line started on the right. Direction
   * and copy have to come from the same source.
   */
  const typeface = FONT_BY_KEY[state.font];
  const radius = RADII.find((r) => r.key === state.radius) ?? RADII[2];
  const shadow = SHADOWS.find((s) => s.key === state.shadow) ?? SHADOWS[1];
  /* The step a card uses: derived from the base, but a pill is capped. */
  const cardRadius = radius.px === 9999 ? "30px" : scaleRadius(radius.key, 2.5);
  const paletteName =
    PALETTES.find((p) => p.id === state.paletteId)?.name ?? state.paletteId;

  /* Re-play the specimen whenever a choice lands. */
  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const card = scope.current.querySelector<HTMLElement>("[data-specimen]");
      if (!card) return;
      const pieces = card.querySelectorAll<HTMLElement>("[data-piece]");

      const tl = gsap.timeline();
      tl.fromTo(
        card,
        { scale: 0.99, y: 8, opacity: 0.55 },
        { scale: 1, y: 0, opacity: 1, duration: 0.4, ease: "power3.out" },
      ).fromTo(
        pieces,
        { y: 8, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.34,
          stagger: 0.035,
          ease: "power2.out",
        },
        0.06,
      );

      return () => {
        tl.kill();
      };
    },
    { scope, dependencies: [pulse], revertOnUpdate: true },
  );

  const touch = () => setPulse((n) => n + 1);

  /*
   * One button that makes a whole design. Published pattern again: the thing
   * people ask a generator for first is "just show me something". It picks one
   * value from every axis at random, avoiding the current value so the result
   * is always visibly different, and animates the specimen once at the end
   * rather than four times as each dispatch lands.
   */
  const surprise = () => {
    const pick = <T,>(list: readonly T[], current: T): T => {
      const others = list.filter((item) => item !== current);
      return others[Math.floor(Math.random() * others.length)] ?? current;
    };
    dispatch({ type: "setFont", value: pick(FONT_SHOWCASE, state.font) });
    dispatch({
      type: "applyPalette",
      value: pick<PaletteId>(
        PALETTE_SHOWCASE,
        (PALETTE_SHOWCASE as readonly string[]).includes(state.paletteId)
          ? (state.paletteId as PaletteId)
          : PALETTE_SHOWCASE[0],
      ),
    });
    dispatch({ type: "setRadius", value: pick(RADII, radius).key });
    dispatch({ type: "setShadow", value: pick(SHADOWS, shadow).key });
    touch();
  };

  /* Tab switching is an animation too — the rail slides, it does not blink. */
  const railRef = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!railRef.current || prefersReducedMotion()) return;
      const tween = gsap.fromTo(
        railRef.current,
        { autoAlpha: 0, x: -6 },
        { autoAlpha: 1, x: 0, duration: 0.28, ease: "power2.out" },
      );
      return () => tween.kill();
    },
    { dependencies: [axis], revertOnUpdate: true },
  );

  const chip = (active: boolean) => ({
    borderColor: active ? "var(--color-foreground)" : "var(--color-border)",
    background: active ? "var(--color-surface-secondary)" : "transparent",
  });

  return (
    <section ref={scope} aria-labelledby="playground-heading">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2
            id="playground-heading"
            className="text-[clamp(1.35rem,2.4vw,1.75rem)] font-semibold leading-tight tracking-[-0.03em]"
          >
            {t.home.playgroundTitle}
          </h2>
          <p className="mt-1.5 max-w-[34rem] text-[13px] leading-relaxed text-muted">
            {t.home.playgroundBody}
          </p>
        </div>
        <AppLinkButton
          href={stepHref(FIRST_STEP, locale)}
          variant="secondary"
          size="sm"
          className="shrink-0"
          iconAfter={
            <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
          }
        >
          {t.home.playgroundCta}
        </AppLinkButton>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-6">
        {/* ---------------------------------------------------------------- */}
        {/* The rail: one axis at a time                                        */}
        {/* ---------------------------------------------------------------- */}
        <div className="flex flex-col gap-4">
          <div
            role="tablist"
            aria-label={t.home.playgroundTitle}
            className="flex gap-1 rounded-[var(--app-radius-control)] border border-border p-1"
          >
            {AXES.map(({ id, icon: Icon }) => {
              const selected = axis === id;
              const label =
                id === "font"
                  ? t.home.playgroundFont
                  : id === "color"
                    ? t.home.playgroundPalette
                    : t.home.playgroundShape;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`playground-panel-${id}`}
                  id={`playground-tab-${id}`}
                  data-axis-tab={id}
                  onClick={() => setAxis(id)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-[calc(var(--app-radius-control)-4px)] px-2 py-1.5 text-[12.5px] font-medium transition-colors"
                  style={{
                    background: selected
                      ? "var(--color-surface-secondary)"
                      : "transparent",
                    color: selected
                      ? "var(--color-foreground)"
                      : "var(--color-muted)",
                  }}
                >
                  <Icon size={12} strokeWidth={2} aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </div>

          <div ref={railRef} className="min-h-[8.5rem]">
            {/* Font ------------------------------------------------------ */}
            <div
              id="playground-panel-font"
              role="tabpanel"
              aria-labelledby="playground-tab-font"
              hidden={axis !== "font"}
            >
              <div className="grid grid-cols-2 gap-1.5">
                {FONT_SHOWCASE.map((key) => {
                  const option = FONT_BY_KEY[key];
                  const active = state.font === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        dispatch({ type: "setFont", value: key });
                        touch();
                      }}
                      className="truncate rounded-[var(--app-radius-control)] border px-2.5 py-2 text-start text-[12.5px] transition-colors"
                      style={{ ...chip(active), fontFamily: option.family }}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Colour ---------------------------------------------------- */}
            <div
              id="playground-panel-color"
              role="tabpanel"
              aria-labelledby="playground-tab-color"
              hidden={axis !== "color"}
            >
              <div className="grid grid-cols-2 gap-1.5">
                {PALETTE_SHOWCASE.map((id) => {
                  const palette = PALETTES.find((p) => p.id === id);
                  if (!palette) return null;
                  const active = state.paletteId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        dispatch({ type: "applyPalette", value: id });
                        touch();
                      }}
                      className="flex items-center gap-2 rounded-[var(--app-radius-control)] border px-2 py-2 text-[12.5px] transition-colors"
                      style={chip(active)}
                    >
                      <span
                        className="flex shrink-0 gap-0.5"
                        aria-hidden="true"
                      >
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ background: palette.light.primary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ background: palette.light.accent }}
                        />
                      </span>
                      <span className="truncate">{palette.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shape ----------------------------------------------------- */}
            <div
              id="playground-panel-shape"
              role="tabpanel"
              aria-labelledby="playground-tab-shape"
              hidden={axis !== "shape"}
            >
              <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-muted">
                {t.home.playgroundRadius}
              </p>
              <div className="mt-1.5 flex gap-1.5">
                {RADII.map((option) => {
                  const active = state.radius === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={active}
                      aria-label={`${t.home.playgroundRadius}: ${option.label}`}
                      data-radius-chip
                      onClick={() => {
                        dispatch({ type: "setRadius", value: option.key });
                        touch();
                      }}
                      className="flex h-8 flex-1 items-center justify-center border transition-colors"
                      style={{ ...chip(active), borderRadius: option.value }}
                      title={option.label}
                    >
                      <span className="h-2 w-2 rounded-full bg-current opacity-40" />
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-[12px] font-medium uppercase tracking-[0.1em] text-muted">
                {t.home.playgroundShadow}
              </p>
              <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                {SHADOWS.map((option) => {
                  const active = state.shadow === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={active}
                      aria-label={`${t.home.playgroundShadow}: ${option.label}`}
                      data-shadow-chip
                      onClick={() => {
                        dispatch({ type: "setShadow", value: option.key });
                        touch();
                      }}
                      className="grid h-8 place-items-center border transition-colors"
                      style={{
                        ...chip(active),
                        borderRadius: "var(--app-radius-control)",
                      }}
                      title={option.label}
                    >
                      <span
                        className="block h-3 w-4 rounded-[2px] bg-surface-secondary"
                        style={{ boxShadow: option.value }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* The one spontaneous action, deliberately isolated. */}
          <button
            type="button"
            onClick={surprise}
            data-surprise
            className="flex items-center justify-center gap-1.5 rounded-[var(--app-radius-control)] border border-dashed border-border px-3 py-2 text-[12.5px] font-medium text-muted transition-colors hover:border-accent hover:text-accent"
          >
            <Shuffle size={12} strokeWidth={2} aria-hidden="true" />
            {t.home.playgroundSurprise}
          </button>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* Specimen: the site's own frame, one axis in the visitor's hands    */}
        {/* ---------------------------------------------------------------- */}
        <div
          data-specimen
          dir={specimenDir}
          className="relative flex min-h-[19rem] flex-col justify-center gap-4 overflow-hidden border border-border bg-surface p-6 sm:p-8"
          style={{ borderRadius: "var(--app-radius-panel)" }}
        >
          {/*
           * One centred column, not a full-bleed stack. The specimen is a wide
           * card and its content is short; running it edge to edge left the
           * start side looking abandoned in RTL (the text hugs the inline end,
           * so the empty half is the *left* there). A capped, centred column
           * keeps equal margins in both directions.
           */}
          <div className="relative mx-auto flex w-full max-w-[42rem] flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                data-piece
                className="rounded-full border px-2.5 py-1 font-mono text-[12px] uppercase tracking-[0.1em]"
                style={{
                  borderColor: tones.border,
                  color: tones.muted,
                }}
                dir="ltr"
              >
                {paletteName}
              </span>
              <span
                data-piece
                className="rounded-full border px-2.5 py-1 font-mono text-[12px]"
                style={{
                  borderColor: tones.border,
                  color: tones.muted,
                }}
                dir="ltr"
              >
                {typeface.label}
              </span>
            </div>

            <p
              data-piece
              className="relative text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-[1.08] tracking-[-0.03em]"
              style={{ fontFamily: typeface.family }}
            >
              {t.home.appliedHeading}
            </p>

            <p
              data-piece
              className="relative max-w-[42rem] text-[13.5px] leading-relaxed text-body"
              style={{ fontFamily: typeface.family }}
            >
              {t.home.appliedBody}
            </p>

            <div
              data-piece
              className="relative flex flex-wrap items-center gap-2"
            >
              <span
                className="inline-flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold"
                style={{
                  background: paletteColor(state, "primary"),
                  color: contrastOn(paletteColor(state, "primary")),
                  borderRadius: radius.px === 9999 ? "9999px" : radius.value,
                  boxShadow: shadow.value,
                }}
              >
                {t.home.playgroundSampleCta}
                <ArrowRight size={12} strokeWidth={2.25} aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] text-success">
                <Check size={11} strokeWidth={2.5} aria-hidden="true" />
                {t.home.playgroundSampleOk}
              </span>
            </div>

            {/* Two cards so radius and depth are legible where they act. */}
            <div data-piece className="relative grid gap-3 sm:grid-cols-2">
              {[0, 1].map((index) => (
                <div
                  key={index}
                  data-mini-card
                  className="border border-border bg-background p-3.5"
                  style={{
                    borderRadius: cardRadius,
                    boxShadow: shadow.value,
                  }}
                >
                  <span className="block h-1.5 w-10 rounded-full bg-border-strong" />
                  <span className="mt-2 block h-1.5 w-2/3 rounded-full bg-border" />
                </div>
              ))}
            </div>

            <p
              data-piece
              className="relative mt-1 border-t pt-3 font-mono text-[12px] leading-relaxed"
              style={{ borderColor: tones.border, color: tones.muted }}
              dir="ltr"
            >
              {/*
               * The computed values, not the raw preset. A pill base is capped
               * at 30px for cards (an oval card is the bug that cap prevents),
               * so printing `9999px` here would describe something that is not
               * on screen.
               */}
              --radius-card: {cardRadius} · --shadow-card: {shadow.value}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

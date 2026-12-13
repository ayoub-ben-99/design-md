"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Palette, Type } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewDirection } from "@/hooks/usePreviewCopy";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { FIRST_STEP, stepHref } from "@/lib/steps/registry";
import { PALETTES, RADII, SHADOWS, FONT_BY_KEY } from "@/lib/presets";
import { buildThemeVars } from "@/lib/theme";
import type { FontKey, PaletteId } from "@/types/design";

/*
 * A short list, not the full registry. The home page is a taste, and nine
 * families is already more than anyone samples. These four are the ones that
 * change the *voice* of a design most visibly, one per category.
 */
const FONT_SHOWCASE: FontKey[] = [
  "cairo",
  "inter",
  "playfairDisplay",
  "jetBrainsMono",
];

const PALETTE_SHOWCASE: PaletteId[] = ["ocean", "violet", "sunset", "forest"];

/**
 * The "try it" block: a real specimen driven by real state, with a handful of
 * controls that actually change it.
 *
 * This is the piece the page was missing. The wipe above proves what the file
 * *is*; this proves what making decisions *feels* like before someone commits
 * to nine steps. Every control writes to the same store the builder uses, so
 * anything picked here is still picked when they open step one — it is a
 * shortcut into the flow, not a demo that throws the work away.
 *
 * Controls are deliberately few and each one visibly changes the specimen. A
 * playground whose switches do not produce an obvious difference teaches the
 * visitor nothing.
 */
export function DesignPlayground() {
  const { state, dispatch } = useDesign();

  /*
   * Same pinned dark palette as the showcase, built from the same builder — so
   * the specimen here is literally the interface the steps will render, just in
   * its dark half. `varsStyle` from the context would follow the visitor's
   * light/dark choice and this panel would flip colour the moment they touched
   * the mode control, which reads as a bug next to a pinned-dark showcase.
   */
  const specimenVars = useMemo(
    () => buildThemeVars({ ...state, colorMode: "dark", resolvedMode: "dark" }),
    [state],
  );
  const { t, locale } = useI18n();
  const specimenDir = usePreviewDirection();
  const scope = useRef<HTMLDivElement>(null);
  const [pulse, setPulse] = useState(0);

  const typeface = FONT_BY_KEY[state.font];

  /*
   * Every choice re-plays the specimen. Not a flash — a short rise and a soft
   * settle, plus the inner pieces in sequence, so the eye is told *which* part
   * changed. A single whole-card fade (the first version) made every control
   * look like it did the same thing, which is the opposite of what a playground
   * is for.
   */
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

  return (
    <section
      ref={scope}
      aria-labelledby="playground-heading"
      className="border-t border-border pt-10"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <p
            id="playground-heading"
            className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
          >
            {t.home.playgroundTitle}
          </p>
          <p className="mt-2 max-w-[38rem] text-[13px] leading-relaxed text-body">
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

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] lg:gap-6">
        {/* ---------------------------------------------------------------- */}
        {/* Controls                                                            */}
        {/* ---------------------------------------------------------------- */}
        <div className="flex flex-col gap-4">
          {/* Font */}
          <fieldset>
            <legend className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
              <Type size={11} strokeWidth={2} aria-hidden="true" />
              {t.home.playgroundFont}
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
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
                    className="truncate rounded-[var(--app-radius-control)] border px-2.5 py-1.5 text-start text-[11px] transition-colors"
                    style={{
                      fontFamily: option.family,
                      borderColor: active
                        ? "var(--color-foreground)"
                        : "var(--color-border)",
                      background: active
                        ? "var(--color-surface-secondary)"
                        : "transparent",
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Palette */}
          <fieldset>
            <legend className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
              <Palette size={11} strokeWidth={2} aria-hidden="true" />
              {t.home.playgroundPalette}
            </legend>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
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
                    className="flex items-center gap-2 rounded-[var(--app-radius-control)] border px-2 py-1.5 text-[11px] transition-colors"
                    style={{
                      borderColor: active
                        ? "var(--color-foreground)"
                        : "var(--color-border)",
                      background: active
                        ? "var(--color-surface-secondary)"
                        : "transparent",
                    }}
                  >
                    <span className="flex shrink-0 gap-0.5" aria-hidden="true">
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
          </fieldset>

          {/* Radius */}
          <fieldset>
            <legend className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
              {t.home.playgroundRadius}
            </legend>
            <div className="mt-2 flex gap-1.5">
              {RADII.map((option) => {
                const active = state.radius === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      dispatch({ type: "setRadius", value: option.key });
                      touch();
                    }}
                    data-radius-chip
                    className="flex h-8 flex-1 items-center justify-center border transition-colors"
                    aria-label={option.label}
                    style={{
                      borderRadius: option.value,
                      borderColor: active
                        ? "var(--color-foreground)"
                        : "var(--color-border)",
                      background: active
                        ? "var(--color-surface-secondary)"
                        : "transparent",
                    }}
                    title={option.label}
                  >
                    <span className="h-2 w-2 rounded-full bg-current opacity-40" />
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Shadow */}
          <fieldset>
            <legend className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
              {t.home.playgroundShadow}
            </legend>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {SHADOWS.map((option) => {
                const active = state.shadow === option.key;
                return (
                  <button
                    key={option.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      dispatch({ type: "setShadow", value: option.key });
                      touch();
                    }}
                    data-shadow-chip
                    className="grid h-8 place-items-center border transition-colors"
                    aria-label={option.label}
                    style={{
                      borderRadius: "var(--app-radius-control)",
                      borderColor: active
                        ? "var(--color-foreground)"
                        : "var(--color-border)",
                      background: active
                        ? "var(--color-surface-secondary)"
                        : "transparent",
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
          </fieldset>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* ---------------------------------------------------------------- */}
        {/* Specimen: a real preview surface, painted with the chosen tokens     */}
        {/* ---------------------------------------------------------------- */}
        <div
          data-specimen
          dir={specimenDir}
          className="flex flex-col justify-center gap-4 border p-5 sm:p-6"
          style={{
            ...specimenVars,
            backgroundColor: "var(--color-background)",
            color: "var(--color-text)",
            fontFamily: "var(--font-body)",
            borderColor: "var(--color-border)",
            borderRadius: "var(--app-radius-panel)",
          }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.1em]"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-muted)",
              }}
              dir="ltr"
            >
              {state.paletteId}
            </span>
            <span
              className="rounded-full border px-2 py-0.5 font-mono text-[9.5px]"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-muted)",
              }}
              dir="ltr"
            >
              {typeface.label}
            </span>
          </div>

          <p
            data-piece
            className="text-[clamp(1.4rem,2.6vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.03em]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {t.home.appliedHeading}
          </p>

          <p
            data-piece
            className="max-w-[34rem] text-[13px] leading-relaxed"
            style={{ color: "var(--color-muted)" }}
          >
            {t.home.appliedBody}
          </p>

          <div data-piece className="flex flex-wrap items-center gap-2">
            <a
              href={stepHref(FIRST_STEP, locale)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12px] font-medium no-underline"
              style={{
                background: "var(--color-primary)",
                color: "var(--color-on-primary)",
                borderRadius: "var(--radius-pill)",
              }}
            >
              {t.home.playgroundSampleCta}
              <ArrowRight size={12} strokeWidth={2.25} aria-hidden="true" />
            </a>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px]"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-success)",
              }}
            >
              <Check size={11} strokeWidth={2.5} aria-hidden="true" />
              {t.home.playgroundSampleOk}
            </span>
          </div>

          {/* Two mini cards so shadow and radius are legible where they act. */}
          <div data-piece className="flex flex-wrap gap-3">
            {[0, 1].map((index) => (
              <div
                key={index}
                data-mini-card
                className="w-[9.5rem] border p-3"
                style={{
                  background: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                  borderRadius: "var(--radius-card)",
                  boxShadow: "var(--shadow-card)",
                }}
              >
                <span
                  className="block h-1.5 w-10 rounded-full"
                  style={{ background: "var(--color-border-strong)" }}
                />
                <span
                  className="mt-2 block h-1.5 w-2/3 rounded-full"
                  style={{ background: "var(--color-border)" }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

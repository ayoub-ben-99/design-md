"use client";

import { useRef, useState } from "react";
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

/*
 * How much of the file each stage shows. Stage 1 is a code panel, so it gets
 * fewer lines than stage 2, which is a document and needs enough table rows to
 * look like one.
 */
const SOURCE_CHARS = 620;
const FORMATTED_CHARS = 1100;

type Stage = 0 | 1 | 2;

/**
 * The three faces of the same file, cross-fading in place.
 *
 * This replaces the nine step tiles. The tiles were a menu, and a menu is the
 * least interesting thing to show someone who has not tried the tool yet. The
 * claim worth making is narrower and more concrete: one set of decisions on the
 * left of the sentence becomes a file, and that file is enough to rebuild the
 * interface — three answers to "what do I actually get?".
 *
 *   1. **Source.** The raw markdown, monospace, with the generator's own lines.
 *   2. **Document.** The same bytes rendered — headings, a real table.
 *   3. **Applied.** Tokens from that file driving a real card: the chosen
 *      family as `--font-heading`, the radius scale as buttons, the palette as
 *      swatches.
 *
 * All three sit stacked in one grid cell, so the page does not jump as it
 * cycles. Only opacity and transform animate.
 */
export function OutputShowcase() {
  const { state, varsStyle } = useDesign();
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>(0);
  const [paused, setPaused] = useState(false);
  /*
   * Once someone clicks a stage they are reading it on purpose. The cycle must
   * not pull it out from under them three seconds later, so a manual choice
   * latches and the automatic advance stops for the rest of the visit.
   */
  const [manual, setManual] = useState(false);
  /*
   * Also mirrored into a ref, because the pending beat must consult the *live*
   * value at the moment it fires. React state can be one commit behind the
   * scheduled callback, and cleanup of a pending `delayedCall` did not reliably
   * run on the manual switch — the cycle won and yanked the stage away.
   */
  const autoStop = useRef(false);
  const pausedRef = useRef(false);

  const full = generateDesignMd(state);

  /*
   * Cut at the last blank line before the limit, not at the limit itself.
   * A character cut lands mid-table and leaves a row with no header above it
   * or a half-written sentence; trimming back to the previous paragraph break
   * means each excerpt ends on a complete block.
   */
  const excerpt = (limit: number): string => {
    const head = full.slice(0, limit);
    const boundary = head.lastIndexOf("\n\n");
    return boundary > limit * 0.5
      ? head.slice(0, boundary)
      : head.replace(/\n[^\n]*$/, "");
  };

  const source = excerpt(SOURCE_CHARS);
  const formatted = excerpt(FORMATTED_CHARS);
  const total = full.split("\n").length;

  /*
   * Real tokens, so stage 3 is the user's design and not a mock. The card reads
   * the app's own themed variables (`--color-*`, derived and contrast-checked in
   * `lib/theme.ts`) rather than re-mixing the raw palette: an ad-hoc
   * `color-mix()` of two stored colors rendered a washed-out grey instead of the
   * dark surface the rest of the interface uses.
   */
  const typeface = FONT_BY_KEY[state.font];
  const radius = RADIUS_BY_KEY[state.radius];

  /*
   * Cycle. GSAP drives it so the timing sits in the same system as every other
   * reveal on the page, and `prefers-reduced-motion` turns it off rather than
   * leaving a panel that silently changes under the reader.
   */
  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion() || paused || manual) return;
      const beat = gsap.delayedCall(4.2, () => {
        if (autoStop.current || pausedRef.current) return;
        setStage((current) => ((current + 1) % 3) as Stage);
      });
      return () => {
        beat.kill();
      };
    },
    /*
     * `stage` is a dependency on purpose. With only `paused` here the effect
     * runs once, advances to stage 1, and never schedules another beat — the
     * showcase froze on its second frame. Every stage change now arms the next.
     */
    { scope, dependencies: [paused, manual, stage] },
  );

  /* Cross-fade: the outgoing layer leaves, the incoming one settles in. */
  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const layers = gsap.utils.toArray<HTMLElement>(
        "[data-stage]",
        scope.current,
      );

      /*
       * The incoming layer fades in *from* the outgoing layer's last opacity
       * rather than from 0. A plain cross-fade dips to nothing in the middle:
       * both layers are half-transparent at the same moment, so the stage reads
       * as a flash of empty panel between frames. Sequencing the two halves —
       * kill anything in flight, drop the old layer under the new one, then bring
       * the new one to full — keeps at least one layer opaque at every frame.
       */
      layers.forEach((layer) => gsap.killTweensOf(layer));

      const incoming = layers[stage];
      const outgoing = layers.filter((_, index) => index !== stage);

      /* The old layer goes first and stays mounted, just behind. */
      gsap.to(outgoing, { opacity: 0, duration: 0.22, ease: "power1.in" });

      const tween = gsap.fromTo(
        incoming,
        { opacity: 0, y: 8, scale: 0.99 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.4,
          delay: 0.12,
          ease: "power2.out",
          clearProps: "transform",
        },
      );
      return () => {
        tween.kill();
      };
    },
    { scope, dependencies: [stage] },
  );

  const stages = [
    t.home.stageSource,
    t.home.stageDocument,
    t.home.stageApplied,
  ];

  return (
    <section
      ref={scope}
      aria-labelledby="showcase-heading"
      onMouseEnter={() => {
        pausedRef.current = true;
        setPaused(true);
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
        setPaused(false);
      }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p
          id="showcase-heading"
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted"
        >
          {t.home.showcaseTitle}
        </p>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {stages.map((_, index) => (
            <span
              key={index}
              className="h-1 rounded-full transition-all duration-300"
              style={{
                width: index === stage ? 18 : 6,
                background:
                  index === stage
                    ? "var(--color-accent)"
                    : "var(--color-border)",
              }}
            />
          ))}
        </div>
      </div>

      <div
        className="relative mt-3 grid"
        style={{ minHeight: "clamp(15rem, 34vw, 17.5rem)" }}
      >
        {/* ---------------------------------------------------------------- */}
        {/* 1. Source                                                        */}
        {/* ---------------------------------------------------------------- */}
        <div
          data-stage
          aria-hidden={stage !== 0}
          className="col-start-1 row-start-1"
          style={{
            visibility: stage === 0 ? "visible" : "hidden",
          }}
        >
          <div
            className="h-full overflow-hidden border border-border bg-surface"
            style={{ borderRadius: "var(--app-radius-panel)" }}
          >
            <div className="flex items-center gap-2 border-b border-border px-3 py-2">
              <span className="flex items-center gap-1" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-foreground/30" />
                <span className="h-2 w-2 rounded-full bg-foreground/30" />
                <span className="h-2 w-2 rounded-full bg-foreground/30" />
              </span>
              <FileCode2
                size={13}
                strokeWidth={1.75}
                aria-hidden="true"
                className="ms-1 shrink-0 text-muted"
              />
              <span
                className="truncate font-mono text-[10px] text-muted"
                dir="ltr"
              >
                {designFileName(state.projectName, "md")}
              </span>
              <span
                className="ms-auto shrink-0 font-mono text-[10px] text-muted"
                dir="ltr"
              >
                {interpolate(t.md.linesCount, { count: total })}
              </span>
            </div>
            <pre
              dir="ltr"
              aria-label={t.home.previewLabel}
              className="max-h-[12.5rem] overflow-y-auto px-3 py-3 font-mono text-[11px] leading-[1.75] scrollbar-slim"
            >
              <code>
                {source.split("\n").map((line, index) => (
                  <span
                    key={index}
                    className={
                      line.startsWith("#")
                        ? "block break-words font-semibold text-accent"
                        : "block whitespace-pre-wrap break-words text-foreground"
                    }
                  >
                    {line || "\u00A0"}
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* 2. Document                                                      */}
        {/* ---------------------------------------------------------------- */}
        <div
          data-stage
          aria-hidden={stage !== 1}
          className="col-start-1 row-start-1"
          style={{
            visibility: stage === 1 ? "visible" : "hidden",
          }}
        >
          <div
            className="h-full overflow-hidden border border-border bg-surface"
            style={{ borderRadius: "var(--app-radius-panel)" }}
          >
            <div className="flex items-center gap-2 border-b border-border px-3 py-2">
              <FileCode2
                size={13}
                strokeWidth={1.75}
                aria-hidden="true"
                className="shrink-0 text-muted"
              />
              <span className="text-[10px] font-medium text-muted">
                {t.home.stageDocument}
              </span>
              <span
                className="ms-auto shrink-0 font-mono text-[10px] text-muted"
                dir="ltr"
              >
                .md
              </span>
            </div>
            <div className="max-h-[12.5rem] overflow-y-auto px-4 py-3 scrollbar-slim">
              <MarkdownDocument source={formatted} />
            </div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* 3. Applied                                                       */}
        {/* ---------------------------------------------------------------- */}
        <div
          data-stage
          aria-hidden={stage !== 2}
          className="col-start-1 row-start-1"
          style={{
            visibility: stage === 2 ? "visible" : "hidden",
          }}
        >
          <div
            className="mx-auto flex h-full w-full max-w-[30rem] flex-col overflow-hidden border"
            style={{
              ...varsStyle,
              borderRadius: "var(--app-radius-panel)",
              borderColor: "var(--color-border)",
              background: "var(--color-surface)",
              color: "var(--color-text)",
              fontFamily: "var(--font-body)",
            }}
          >
            <div
              className="flex items-center justify-between gap-2 px-4 py-3"
              style={{ borderBottom: "1px solid var(--color-border)" }}
            >
              <span
                className="truncate text-[13px] font-semibold"
                style={{
                  fontFamily: typeface.family + ", " + typeface.webFallbacks[0],
                  color: "var(--color-text)",
                }}
              >
                {state.projectName || "My Project"}
              </span>
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[10px]"
                style={{
                  border: "1px solid var(--color-border)",
                  color: "var(--color-muted)",
                }}
              >
                {t.home.appliedBadge}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-center gap-3 px-4 py-3">
              <p
                className="text-[17px] font-semibold leading-tight"
                style={{
                  fontFamily: typeface.family + ", " + typeface.webFallbacks[0],
                  color: "var(--color-text)",
                }}
              >
                {t.home.appliedHeading}
              </p>
              <p
                className="mt-1 text-[11px] leading-snug"
                style={{ color: "var(--color-muted)" }}
              >
                {t.home.appliedBody}
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold"
                  style={{
                    borderRadius:
                      radius.value === "9999px" ? "9999px" : radius.value,
                    background: "var(--color-primary)",
                    color: "var(--color-on-primary)",
                  }}
                >
                  {t.home.start}
                  <ArrowRight size={11} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <span
                  className="inline-flex items-center px-3 py-1.5 text-[11px] font-medium"
                  style={{
                    borderRadius:
                      radius.value === "9999px" ? "9999px" : radius.value,
                    background: "var(--color-secondary)",
                    color: "var(--color-on-secondary)",
                  }}
                >
                  {t.home.appliedSecondary}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {(
                  ["primary", "accent", "success", "warning", "error"] as const
                ).map((role) => (
                  <span
                    key={role}
                    title={role}
                    className="h-5 w-5"
                    style={{
                      borderRadius:
                        radius.value === "9999px"
                          ? "9999px"
                          : `calc(${radius.value} * 0.6)`,
                      background: `var(--color-${role})`,
                    }}
                  />
                ))}
              </div>
            </div>

            <div
              className="flex items-center gap-2 px-4 py-2 font-mono text-[9.5px]"
              style={{
                borderTop: "1px solid var(--color-border)",
                color: "var(--color-muted)",
              }}
              dir="ltr"
            >
              <span className="truncate">--font-heading: {typeface.label}</span>
              <span className="ms-auto shrink-0">
                --radius-base: {radius.value}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {stages.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                autoStop.current = true;
                setManual(true);
                setStage(index as Stage);
              }}
              aria-pressed={stage === index}
              className="text-[11px] transition-colors"
              style={{
                color:
                  stage === index
                    ? "var(--color-foreground)"
                    : "var(--color-muted)",
              }}
            >
              {label}
            </button>
          ))}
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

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
import { currentColors } from "@/lib/theme";

/*
 * How much of the file each stage shows. The source stage is a code panel, so it
 * gets fewer lines than the document stage, which needs enough table rows to
 * read as one.
 */
const SOURCE_CHARS = 620;
const FORMATTED_CHARS = 1100;

type Stage = 0 | 1 | 2;

/**
 * Readable ink for a filled swatch. The palette is user-authored and can be any
 * lightness, so a fixed white label would vanish on a pale accent.
 */
function contrastOn(hex: string): string {
  const value = hex.replace("#", "");
  const full =
    value.length === 3
      ? value
          .split("")
          .map((c) => c + c)
          .join("")
      : value;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lin = (c: number) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return luminance > 0.45 ? "#0b0b0b" : "#ffffff";
}

/**
 * Three faces of the same file, transforming inside one fixed frame.
 *
 * The frame — border, radius, chrome bar — never moves. Only the *elements*
 * inside it change, each one staggering out and the next one staggering in.
 * That is deliberate: fading two whole panels over each other reads as page
 * navigation, like a slideshow, and the eye has to re-find the panel every
 * time. Keeping the shell still and animating its contents says "this is one
 * thing changing state", which is what is actually true — it is one file.
 *
 *  1. **Source.** The raw markdown, monospace, straight from the generator.
 *  2. **Markdown.** The same bytes rendered — headings, a real table.
 *  3. **Applied.** A full-width surface built from the file's own values: the
 *     chosen family, the radius scale on its controls, the palette as swatches.
 *     The *chrome* stays in this site's theme, because it is the site talking;
 *     the values inside are the reader's, because that is the information.
 */
export function OutputShowcase() {
  const { state } = useDesign();
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>(0);
  const [paused, setPaused] = useState(false);
  /*
   * Once someone picks a stage they are reading it on purpose. The cycle must
   * not pull it away three seconds later, so a manual choice latches and the
   * automatic advance stops for the rest of the visit.
   */
  const [manual, setManual] = useState(false);
  /*
   * Mirrored into refs because a pending beat must consult the *live* value when
   * it fires. React state can be one commit behind a scheduled callback, and
   * relying on cleanup to kill an in-flight `delayedCall` proved unreliable —
   * the cycle won and yanked the stage away.
   */
  const autoStop = useRef(false);
  const pausedRef = useRef(false);
  /* The stage currently painted, so the transition knows what it is leaving. */
  const painted = useRef<Stage>(0);

  const full = generateDesignMd(state);

  /*
   * Cut at the last blank line before the limit, not at the limit itself. A
   * character cut lands mid-table and leaves a row with no header above it or a
   * half-written sentence; trimming to the previous paragraph break means each
   * excerpt ends on a complete block.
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

  const typeface = FONT_BY_KEY[state.font];
  const radius = RADIUS_BY_KEY[state.radius];
  /*
   * The reader's actual palette, as literal values.
   *
   * `--color-*` and even the `--color-ds-*` aliases only resolve where
   * `varsStyle` is spread (the live preview and the step samples). This panel
   * deliberately does *not* spread it — the frame is site chrome — so the
   * swatches read the stored values directly instead of inheriting a theme the
   * surrounding page does not have.
   */
  const palette = currentColors(state);

  /* ---------------------------------------------------------------------- */
  /* Cycle                                                                   */
  /* ---------------------------------------------------------------------- */
  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion() || paused || manual) return;
      const beat = gsap.delayedCall(4.6, () => {
        if (autoStop.current || pausedRef.current) return;
        setStage((current) => ((current + 1) % 3) as Stage);
      });
      return () => {
        beat.kill();
      };
    },
    { scope, dependencies: [paused, manual, stage] },
  );

  /* ---------------------------------------------------------------------- */
  /* The transition                                                          */
  /* ---------------------------------------------------------------------- */
  useGSAP(
    () => {
      if (!scope.current) return;
      const layers = gsap.utils.toArray<HTMLElement>(
        "[data-stage]",
        scope.current,
      );
      const from = painted.current;

      /*
       * Park every layer first. `fromTo` on the incoming layer says nothing
       * about the other two, so without this they keep the opacity they were
       * born with — all three painted on top of each other, text over text.
       */
      layers.forEach((layer, index) => {
        if (index !== stage) gsap.set(layer, { autoAlpha: 0 });
      });
      gsap.set(layers[stage], { autoAlpha: 1 });

      /* Reduced motion: swap instantly, no stagger, no sweep. */
      if (prefersReducedMotion()) {
        layers.forEach((layer, index) => {
          gsap.set(layer, {
            autoAlpha: index === stage ? 1 : 0,
            clearProps: "transform",
          });
        });
        painted.current = stage;
        return;
      }

      const outgoing = layers[from];
      const incoming = layers[stage];
      const outEls = outgoing?.querySelectorAll<HTMLElement>("[data-el]");
      const inEls = incoming?.querySelectorAll<HTMLElement>("[data-el]");

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {
          painted.current = stage;
        },
      });

      /*
       * Elements leave one by one, top to bottom, then the incoming set arrives
       * the same way. A half-beat of overlap keeps the frame from ever looking
       * empty, which is the failure mode of a plain cross-fade: both sides sit
       * at 50% at the same instant and read as a flash.
       */
      if (from !== stage && outEls?.length) {
        tl.to(outEls, {
          opacity: 0,
          y: -8,
          duration: 0.22,
          stagger: 0.018,
        });
        tl.set(outgoing, { autoAlpha: 0 });
      }

      tl.set(incoming, { autoAlpha: 1 }, from !== stage ? ">-0.02" : 0);

      if (inEls?.length) {
        tl.fromTo(
          inEls,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.045,
            clearProps: "transform",
          },
          "<",
        );
      }

      /*
       * One sweep down the frame on every change: a thin accent line that
       * crosses the panel. It reads as the file being processed rather than as
       * a slide being replaced.
       */
      const sweep = scope.current.querySelector<HTMLElement>("[data-sweep]");
      if (sweep) {
        tl.fromTo(
          sweep,
          { yPercent: -100, opacity: 0 },
          {
            yPercent: 100,
            opacity: 1,
            duration: 0.55,
            ease: "power1.inOut",
            onComplete: () => gsap.set(sweep, { opacity: 0 }),
          },
          0,
        );
      }

      return () => {
        tl.kill();
      };
    },
    { scope, dependencies: [stage] },
  );

  const stages = [
    t.home.stageSource,
    t.home.stageDocument,
    t.home.stageApplied,
  ];
  const stageIndex = stage;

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
      onFocusCapture={() => {
        pausedRef.current = true;
        setPaused(true);
      }}
      onBlurCapture={() => {
        pausedRef.current = false;
        setPaused(false);
      }}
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
                width: index === stageIndex ? 18 : 6,
                background:
                  index === stageIndex
                    ? "var(--color-accent)"
                    : "var(--color-border)",
              }}
            />
          ))}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* The frame. This element is the anchor: it never animates, so the    */}
      {/* eye stays locked to one object while its contents change.           */}
      {/* ------------------------------------------------------------------ */}
      <div
        className="relative mt-3 w-full overflow-hidden border border-border bg-surface"
        style={{ borderRadius: "var(--app-radius-panel)" }}
      >
        {/* Progress hairline — the cycle's clock, and the only moving chrome. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-10 h-px bg-foreground/10"
        >
          <span
            className="block h-px origin-left bg-accent/70"
            style={{
              width:
                stageIndex === 0
                  ? "33.3%"
                  : stageIndex === 1
                    ? "66.6%"
                    : "100%",
              transition: "width 700ms cubic-bezier(0.16, 1, 0.3, 1)",
            }}
          />
        </span>

        {/* The sweep line that crosses the frame on each change. */}
        <span
          data-sweep
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-full opacity-0"
          style={{
            background:
              "linear-gradient(to bottom, transparent 0%, transparent 42%, var(--color-accent) 50%, transparent 58%, transparent 100%)",
            mixBlendMode: "screen",
            opacity: 0,
            maskImage:
              "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent, black 20%, black 80%, transparent)",
          }}
        />

        {/* Chrome bar — belongs to the frame, not to any stage. */}
        <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
          <span className="flex items-center gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-foreground/25" />
            <span className="h-2 w-2 rounded-full bg-foreground/25" />
            <span className="h-2 w-2 rounded-full bg-foreground/25" />
          </span>
          <FileCode2
            size={13}
            strokeWidth={1.75}
            aria-hidden="true"
            className="ms-1 shrink-0 text-muted"
          />
          <span className="truncate font-mono text-[10px] text-muted" dir="ltr">
            {designFileName(state.projectName, "md")}
          </span>
          <span
            className="ms-auto shrink-0 font-mono text-[10px] text-muted"
            dir="ltr"
          >
            {interpolate(t.md.linesCount, { count: total })}
          </span>
        </div>

        {/* The stack. All three are mounted in one cell so the frame's height
            is the tallest of them and nothing jumps between stages. */}
        <div className="relative grid w-full">
          {/* ----------------------------------------------------------- */}
          {/* 1. Source                                                    */}
          {/* ----------------------------------------------------------- */}
          <div
            data-stage
            aria-hidden={stage !== 0}
            className="col-start-1 row-start-1 w-full"
          >
            <pre
              dir="ltr"
              aria-label={t.home.previewLabel}
              className="max-h-[19rem] overflow-y-auto px-4 py-3.5 font-mono text-[11.5px] leading-[1.85] scrollbar-slim"
            >
              <code>
                {source.split("\n").map((line, index) => (
                  <span
                    key={index}
                    data-el
                    className={
                      line.startsWith("#")
                        ? "block break-words font-semibold text-accent"
                        : "block whitespace-pre-wrap break-words text-foreground/90"
                    }
                  >
                    {line || "\u00A0"}
                  </span>
                ))}
              </code>
            </pre>
          </div>

          {/* ----------------------------------------------------------- */}
          {/* 2. Markdown                                                  */}
          {/* ----------------------------------------------------------- */}
          <div
            data-stage
            aria-hidden={stage !== 1}
            className="col-start-1 row-start-1 w-full"
          >
            <div
              data-el
              className="max-h-[19rem] overflow-y-auto px-5 py-4 scrollbar-slim"
            >
              <MarkdownDocument source={formatted} />
            </div>
          </div>

          {/* ----------------------------------------------------------- */}
          {/* 3. Applied                                                   */}
          {/* ----------------------------------------------------------- */}
          <div
            data-stage
            aria-hidden={stage !== 2}
            className="col-start-1 row-start-1 flex w-full items-stretch"
          >
            <div className="grid w-full items-center gap-8 px-6 py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] sm:gap-10 sm:px-8">
              {/* Left: the specimen, built from the reader's own values. */}
              <div data-el className="flex flex-col gap-4">
                <div>
                  <p
                    className="text-[24px] font-semibold leading-[1.1] tracking-[-0.025em]"
                    style={{ fontFamily: typeface.family }}
                  >
                    {t.home.appliedHeading}
                  </p>
                  <p className="mt-1.5 max-w-[32rem] text-[12px] leading-relaxed text-muted">
                    {t.home.appliedBody}
                  </p>
                </div>

                {/* Field + controls: the two places a radius actually shows. */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[11.5px] font-semibold"
                    style={{
                      borderRadius:
                        radius.px === 9999 ? "9999px" : radius.value,
                      background: "var(--color-foreground)",
                      color: "var(--color-background)",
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
                      border: "1px solid var(--color-border)",
                      background: "var(--color-surface-secondary)",
                      color: "var(--color-surface-secondary-foreground)",
                    }}
                  >
                    {t.home.appliedSecondary}
                  </span>
                  <span
                    className="inline-flex h-8 items-center px-3 text-[11px] text-muted"
                    style={{
                      borderRadius:
                        radius.px === 9999 ? "9999px" : radius.value,
                      border: "1px dashed var(--color-border)",
                      background: "var(--color-background)",
                    }}
                    dir="ltr"
                  >
                    {designFileName(state.projectName, "md")}
                  </span>
                </div>

                {/* A row of the components the file specifies, side by side. */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold"
                    style={{
                      borderRadius:
                        radius.px === 9999 ? "9999px" : radius.value,
                      background: palette.primary,
                      color: contrastOn(palette.primary),
                    }}
                  >
                    {t.home.appliedChip}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold"
                    style={{
                      borderRadius:
                        radius.px === 9999 ? "9999px" : radius.value,
                      background: palette.accent,
                      color: contrastOn(palette.accent),
                    }}
                  >
                    {t.home.appliedChip}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-1 text-[10px] font-semibold"
                    style={{
                      borderRadius:
                        radius.px === 9999 ? "9999px" : radius.value,
                      background: palette.success,
                      color: contrastOn(palette.success),
                    }}
                  >
                    {t.home.appliedChip}
                  </span>
                  <span
                    className="text-[10px] text-muted"
                    style={{ fontFamily: typeface.family }}
                  >
                    {t.home.appliedSample}
                  </span>
                </div>
              </div>

              {/* Right: the table of values that produced all of it. */}
              <div
                data-el
                className="flex flex-col gap-3 border-t border-border pt-4 sm:border-s sm:border-t-0 sm:ps-8 sm:pt-0"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  {t.home.appliedTokens}
                </span>

                <div className="grid grid-cols-6 gap-1.5">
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
                      className="h-7 w-full"
                      style={{
                        borderRadius:
                          radius.px === 9999
                            ? "9999px"
                            : `calc(${radius.value} * 0.6)`,
                        background: palette[role],
                      }}
                    />
                  ))}
                </div>

                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 font-mono text-[10.5px]">
                  <dt className="text-muted/70">font</dt>
                  <dd className="truncate text-foreground/85" dir="ltr">
                    {typeface.label}
                  </dd>
                  <dt className="text-muted/70">radius</dt>
                  <dd className="text-foreground/85" dir="ltr">
                    {radius.value}
                  </dd>
                  <dt className="text-muted/70">scale</dt>
                  <dd className="truncate text-foreground/85" dir="ltr">
                    {state.typeScale}
                  </dd>
                  <dt className="text-muted/70">mode</dt>
                  <dd className="truncate text-foreground/85" dir="ltr">
                    {state.colorMode}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Stage switcher + the way out.                                       */}
      {/* ------------------------------------------------------------------ */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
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

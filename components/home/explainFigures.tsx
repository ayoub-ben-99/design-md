"use client";

import type { SVGProps } from "react";
import { useI18n } from "@/context/I18nContext";

/**
 * The four explainer figures.
 *
 * These are drawn, not borrowed: no icon library ships "a spec sheet that a
 * tool can parse", so each one is a hand-authored set of paths describing the
 * *idea* rather than illustrating a noun.
 *
 * The house style, applied to all four so they read as one family:
 *
 *   · a 240×180 grid, content filling it edge to edge — no floating islands
 *   · surfaces are a wash of `currentColor` at 5–7%, so a card reads as an
 *     object with weight instead of an empty outline
 *   · one hairline stroke weight, one accent per figure, nothing else
 *   · real values printed in the mono face — `#0099FF`, `16px`, `8px`.
 *     The prose promises "each decision has a value"; a drawing full of blank
 *     rules would contradict it.
 *
 * Every shape that should be drawn on is marked `data-draw`, so the section can
 * ask for its own length and animate `stroke-dashoffset` without knowing what
 * the shape is. Fills and type are marked `data-fill` and bloom in once the
 * strokes have landed — the values arrive last, the way a spec is read.
 *
 * Geometry note: each figure is authored on a 240×180 grid and scales with its
 * container, so the drawing keeps its proportion from 260px wide up to 620px.
 * Nothing here may use `vectorEffect="non-scaling-stroke"` — see `line`.
 */

const base: SVGProps<SVGSVGElement> = {
  viewBox: "0 0 240 180",
  fill: "none",
  "aria-hidden": true,
  className: "h-full w-full",
};

/**
 * Content is authored on the full grid; the group nudges it out to the edges so
 * a 4:3 box is not left with a margin of dead black on every side.
 *
 * Tuned by eye against the four drawings rather than derived: at 1.18 the
 * figures still sat in a visible ring of empty frame, which read as a small
 * picture inside a big box. At 1.3 the widest drawings ran their outer edges
 * out through the frame. 1.24 is the point where the padding is gone and every
 * figure still clears its own border.
 */
const ZOOM = 1.24;

function FigureShell({ children }: { children: React.ReactNode }) {
  return (
    <svg {...base} preserveAspectRatio="xMidYMid meet">
      <g transform={`translate(120 90) scale(${ZOOM}) translate(-120 -90)`}>
        {children}
      </g>
    </svg>
  );
}

/**
 * Shared stroke props.
 *
 * `vectorEffect="non-scaling-stroke"` was the obvious way to keep a true 1px
 * hairline, but it silently breaks the draw-on: dash lengths are then measured
 * in *screen* pixels while `getTotalLength()` reports *user* units, so every
 * shape drew only its first ~53% and the rest stayed a gap. The figures
 * rendered as a few stray dashes floating outside their own outline.
 *
 * Instead the stroke is declared in user units on the 240×180 grid, which
 * scales with the artwork — ~1.0 reads as a hairline at every size the section
 * renders at (the frame is ~450–620px wide).
 */
const line = {
  stroke: "currentColor",
  strokeWidth: 1.02,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

/**
 * The outline of a card.
 *
 * Same geometry as `line`, but held back to 82% strength. A card border drawn
 * at full `currentColor` is the brightest continuous line in the section and
 * it framed four drawings like a wireframe net — the eye went to the boxes
 * rather than to the values inside them. The hairlines that carry meaning are
 * left at full strength, so the hierarchy now reads: values, then structure,
 * then boxes.
 */
const cardLine = { ...line, opacity: 0.82 };

/** The wash that gives a card weight without drawing attention to itself. */
function Surface({
  x,
  y,
  width,
  height,
  rx,
  strength = 0.06,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
  strength?: number;
}) {
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={rx}
      fill="currentColor"
      opacity={strength}
    />
  );
}

type Anchor = "start" | "middle" | "end";

/**
 * A printed value.
 *
 * The whole panel is mirrored for Arabic by the section (`scaleX(-1)` on the
 * frame, so guess → answer still reads the way the prose does). Text must not
 * come along for that ride: a mirrored `#0099FF` is backwards. Flipping the
 * element about its own anchor cancels the frame's flip in place, so the glyphs
 * read correctly while still sitting where the mirrored layout puts them.
 *
 * It is a `data-fill`, never a `data-draw`: `<text>` has no `getTotalLength()`,
 * so it cannot be drawn on — the values bloom in behind the strokes instead.
 */
function Value({
  x,
  y,
  anchor = "start",
  size = 9,
  opacity,
  className,
  children,
}: {
  x: number;
  y: number;
  anchor?: Anchor;
  size?: number;
  opacity?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const rtl = useI18n().locale === "ar";

  /*
   * The whole frame is mirrored for Arabic (`scaleX(-1)` on the box, so that
   * guess -> answer still reads the way the prose does). Text has to survive
   * that with its glyphs the right way round, and the obvious fix — a
   * `translate(2x) scale(-1)` transform attribute — is wrong in a way that only
   * shows up once it is measured.
   *
   * That transform flips about the *anchor point*, so a start-anchored run that
   * occupied x..x+w is mapped to x-w..x: it keeps its right edge and grows
   * leftwards. The parent's mirror then sends the whole thing past the frame
   * edge. Measured in the Arabic locale, "design.md" reached 105.8% of the
   * frame width — a third of the sheet spilled out of the drawing.
   *
   * `transform-box: fill-box` with `transform-origin: center` is the fix that
   * does not need to know the text's width: it flips about the element's own
   * box, so glyphs un-mirror exactly in place and the layout position set by
   * the parent's mirror is preserved.
   *
   * `direction` is pinned to `ltr` as a CSS property: these labels are always
   * Latin or numeric, and without it an `rtl` page orders "4 keys" as "keys 4"
   * before any mirror reaches it.
   */
  return (
    <text
      data-fill
      className={className ? `font-mono ${className}` : "font-mono"}
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      fill="currentColor"
      opacity={opacity}
      style={
        rtl
          ? {
              direction: "ltr",
              transformBox: "fill-box",
              transformOrigin: "center",
              transform: "scaleX(-1)",
            }
          : { direction: "ltr" }
      }
    >
      {children}
    </text>
  );
}

/**
 * 01 — A spec sheet, not a mood board.
 *
 * A ruled table with a header and four decisions, each one a swatch, a name,
 * and the value written out. The values are the point: two hex codes and two
 * sizes, printed rather than implied. The second row is the accent, because a
 * spec's most consequential line is its accent role.
 */
export function SheetFigure() {
  const rows = [
    { key: "background", value: "#0E0E0E", accent: false },
    { key: "accent", value: "#0099FF", accent: true },
    { key: "body", value: "16px", accent: false },
    { key: "radius", value: "8px", accent: false },
  ];

  return (
    <FigureShell>
      <Surface x={24} y={20} width={192} height={144} rx={11} />
      <rect data-draw {...cardLine} x="24" y="20" width="192" height="144" rx="11" />
      {/* header */}
      <path data-draw {...line} d="M24 50 H216" opacity="0.45" />
      <Value x={36} y={41} size={8} opacity={0.38}>
        design.md
      </Value>
      <Value x={204} y={41} anchor="end" size={8} opacity={0.26}>
        4 keys
      </Value>

      {/* one decision per row: swatch, name, value */}
      {rows.map((row, i) => {
        /* 72 -> 68 and a 28-unit pitch instead of 24: at the frame's real scale
           the old spacing left only ~22px of air around a 21px-tall label, so a
           four-row table read as a solid block of text. */
        const cy = 68 + i * 28;
        return (
          <g key={row.value}>
            <rect
              data-fill
              x="38"
              y={cy - 4.5}
              width="9"
              height="9"
              rx="2.6"
              fill="currentColor"
              opacity="0.8"
              className={row.accent ? "text-accent" : undefined}
            />
            {/* The key, printed. A blank rule here left the middle of the
                table empty and made the whole sheet read as a wireframe. */}
            <Value x={56} y={cy + 3} size={8.5} opacity={0.5}>
              {row.key}
            </Value>
            {/*
             * 0.78, not 1. Pure white on near-black is the harshest contrast a
             * screen can produce and it made the value column shout louder than
             * the names beside it; the spec's own point is that the two sit on
             * equal footing. The accent row keeps full strength so the blue
             * stays the one element the eye lands on.
             */}
            <Value
              x={204}
              y={cy + 3}
              anchor="end"
              opacity={row.accent ? 1 : 0.78}
              className={row.accent ? "text-accent" : undefined}
            >
              {row.value}
            </Value>
          </g>
        );
      })}
    </FigureShell>
  );
}

/**
 * 02 — The agent stops guessing.
 *
 * Left: a scatter of mismatched hollow blobs, none the same size twice — the
 * model's guesses. Right: a card of identical chips, each captioned with the
 * *same* value. That repetition is the whole claim: the silence is gone because
 * the answer is no longer invented per use, it is read off the file.
 */
export function AgentFigure() {
  const guess = [
    { x: 44, y: 58, r: 7.5 },
    { x: 62, y: 78, r: 4 },
    { x: 38, y: 94, r: 9.5 },
    { x: 60, y: 114, r: 5 },
    { x: 46, y: 134, r: 3.5 },
  ];

  return (
    <FigureShell>
      {/* the guessing: hollow, unequal, no two answers alike */}
      {guess.map((p, i) => (
        <circle
          key={i}
          data-draw
          {...line}
          cx={p.x}
          cy={p.y}
          r={p.r}
          opacity="0.45"
        />
      ))}

      {/* the file handing over one checked value */}
      <path data-draw {...line} className="text-accent" d="M84 90 H108" />
      <path
        data-draw
        {...line}
        className="text-accent"
        d="M101 84 L109 90 L101 96"
      />

      {/* the answers: one card, one chip size, one value, repeated */}
      <Surface x={122} y={34} width={90} height={120} rx={10} strength={0.05} />
      <rect data-draw {...cardLine} x="122" y="34" width="90" height="120" rx="10" />
      {[50, 74, 98, 122, 146].map((cy) => (
        <g key={cy}>
          {/* 0.82: these chips ARE the answer the panel is about, so they must
              read as solid, not as a grey that dissolves into the card. */}
          <rect
            data-fill
            x="135"
            y={cy - 5}
            width="10"
            height="10"
            rx="3"
            fill="currentColor"
            opacity="0.82"
          />
          <Value x={202} y={cy + 3} anchor="end" opacity={0.62}>
            8px
          </Value>
        </g>
      ))}
    </FigureShell>
  );
}

/**
 * 03 — Exact values, so nothing drifts.
 *
 * An object under a dimension line: extension lines down from its two edges,
 * arrowheads at the stops, and the measured value printed beneath. The object
 * is deliberately plain — the measurement is the only colour in the figure,
 * because the claim is that the number, not the taste, is what travels.
 */
export function RulerFigure() {
  return (
    <FigureShell>
      {/* the thing being measured */}
      <Surface x={34} y={40} width={172} height={72} rx={10} strength={0.055} />
      <rect data-draw {...cardLine} x="34" y="40" width="172" height="72" rx="10" />
      <path data-draw {...line} d="M52 58 H150" opacity="0.55" />
      <path data-draw {...line} d="M52 72 H124" opacity="0.3" />
      <path data-draw {...line} d="M52 86 H162" opacity="0.3" />
      <path data-draw {...line} d="M52 100 H104" opacity="0.3" />

      {/* extension lines down to the dimension */}
      <path data-draw {...line} d="M34 112 V134" opacity="0.4" />
      <path data-draw {...line} d="M206 112 V134" opacity="0.4" />

      {/* the measurement: the only accent in the figure */}
      <path data-draw {...line} className="text-accent" d="M42 128 H198" />
      {/*
       * Dimension arrows point outward, into their own extension line — the
       * drafting convention. Written as chevrons they read fine left-to-right
       * and then pointed the wrong way once the Arabic frame mirrored them, so
       * they are drawn as closed triangular heads instead: a solid arrowhead is
       * symmetric about the line, and mirrors to a correct arrowhead either way.
       */}
      <path
        data-draw
        {...line}
        className="text-accent"
        d="M34 128 L42 122.6 L42 133.4 Z"
      />
      <path
        data-draw
        {...line}
        className="text-accent"
        d="M206 128 L198 122.6 L198 133.4 Z"
      />

      {/* the value it reads */}
      {/* 0.9 rather than full strength: the ruler's reading is accented, but at
          1 it was the single brightest thing on the whole page. */}
      <Value
        x={120}
        y={157}
        anchor="middle"
        size={10}
        opacity={0.9}
        className="text-accent"
      >
        248px
      </Value>
    </FigureShell>
  );
}

/**
 * 04 — One source, every screen.
 *
 * The file is the only accented object on the canvas, and it is the root of a
 * single bus. Three frames hang off that bus with genuinely different
 * proportions — wide, middling, narrow — so the point is made structurally:
 * one input, three unequal outputs, all fed by the same rule.
 */
export function SourceFigure() {
  /*
   * Line lengths are stored as fractions of each screen's own inner width, not
   * as absolute user units. Authored absolutely, the narrow 38-wide frame's
   * rules ran straight out through its right edge and crossed the border — the
   * one visibly broken thing in the first pass.
   */
  const screens = [
    { y: 26, w: 92, h: 36, lines: [1, 0.55] },
    { y: 72, w: 64, h: 36, lines: [0.78, 0.5] },
    { y: 118, w: 38, h: 36, lines: [0.85, 0.6] },
  ];
  const x = 120;

  return (
    <FigureShell>
      {/* the one file — the only accent object */}
      <Surface x={24} y={62} width={52} height={58} rx={8} strength={0.07} />
      <rect
        data-draw
        {...line}
        className="text-accent"
        x="24"
        y="62"
        width="52"
        height="58"
        rx="8"
      />
      <path data-draw {...line} d="M36 78 H64" opacity="0.5" />
      <path data-draw {...line} d="M36 90 H56" opacity="0.5" />
      <path data-draw {...line} d="M36 102 H60" opacity="0.5" />
      <Value x={36} y={116} size={7.5} opacity={0.5}>
        md
      </Value>

      {/* the fan: one trunk, a rail, then a branch per screen's own centre */}
      <path data-draw {...line} d="M76 91 H92" />
      <path data-draw {...line} d="M92 44 V136" />
      {screens.map((s) => (
        <path
          key={`c${s.y}`}
          data-draw
          {...line}
          d={`M92 ${s.y + s.h / 2} H${x}`}
        />
      ))}

      {/* three unequal screens, each fed by the same rule */}
      {screens.map((s) => (
        <g key={s.y}>
          <Surface
            x={x}
            y={s.y}
            width={s.w}
            height={s.h}
            rx={5}
            strength={0.05}
          />
          <rect
            data-draw
            {...cardLine}
            x={x}
            y={s.y}
            width={s.w}
            height={s.h}
            rx="5"
          />
          {s.lines.map((fraction, i) => (
            <path
              key={i}
              data-draw
              {...line}
              /* 8px of padding each side, then a fraction of what is left. */
              d={`M${x + 9} ${s.y + 13 + i * 11} H${x + 9 + (s.w - 18) * fraction}`}
              opacity={i === 0 ? 0.55 : 0.3}
            />
          ))}
        </g>
      ))}
    </FigureShell>
  );
}

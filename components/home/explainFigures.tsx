"use client";

import type { SVGProps } from "react";

/**
 * The four explainer figures.
 *
 * These are drawn, not borrowed: no icon library ships "a spec sheet that a
 * tool can parse", so each one is a hand-authored set of paths describing the
 * *idea* rather than illustrating a noun. Everything is hairline stroke in
 * `currentColor`, with the accent reserved for the one element that carries the
 * meaning of that panel.
 *
 * Every shape that should be drawn on is marked `data-draw`, so the section can
 * ask for its own length and animate `stroke-dashoffset` without knowing what
 * the shape is. Fills are marked `data-fill` and fade in behind the stroke.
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
 * Content sits inside a slightly padded 240×180 grid, which left the drawing
 * occupying barely half its frame. Scaling the group about the centre makes it
 * fill the box without touching a single authored coordinate — and because
 * `strokeDashoffset` is measured in user units, the draw-on is unaffected.
 */
const ZOOM = 1.18;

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
 * 01 — A spec sheet.
 * A ruled table: a header, four rows, and a swatch per row. The swatches are
 * the only colour, because the claim is "every decision has a value".
 */
export function SheetFigure() {
  return (
    <FigureShell>
      <rect data-draw {...line} x="24" y="30" width="192" height="120" rx="8" />
      {/* header rule */}
      <path data-draw {...line} d="M24 54 H216" />
      {/* four rows, each: swatch + label line + value line */}
      {[0, 1, 2, 3].map((i) => {
        const y = 74 + i * 20;
        return (
          <g key={i}>
            <rect
              data-fill
              x="36"
              y={y - 6}
              width="12"
              height="12"
              rx="2"
              fill="currentColor"
              opacity="0.85"
            />
            <path data-draw {...line} d={`M58 ${y} H140`} />
            <path data-draw {...line} d={`M162 ${y} H204`} opacity="0.45" />
          </g>
        );
      })}
      {/* the value that matters, called out */}
      <rect
        data-draw
        x="156"
        y="68"
        width="54"
        height="14"
        rx="7"
        className="text-accent"
        {...line}
      />
    </FigureShell>
  );
}

/**
 * 02 — The agent stops guessing.
 *
 * Left: a scatter of mismatched, hollow blobs — the model's guesses, none the
 * same size twice. Right: the file's values, drawn as identical filled squares
 * on one rail. A single accent arrow is the whole claim: the guesses collapse
 * into the given answers.
 */
export function AgentFigure() {
  const guess = [
    { x: 40, y: 54, r: 7 },
    { x: 62, y: 86, r: 4 },
    { x: 38, y: 108, r: 9 },
    { x: 66, y: 134, r: 5 },
    { x: 34, y: 78, r: 3 },
  ];
  return (
    <FigureShell>
      {/* the guessing: hollow, unequal, drifting off the rail */}
      {guess.map((p, i) => (
        <circle
          key={i}
          data-draw
          {...line}
          cx={p.x}
          cy={p.y}
          r={p.r}
          opacity="0.5"
        />
      ))}

      {/* the file handing over one checked value */}
      <path data-draw {...line} className="text-accent" d="M84 92 H116" />
      <path
        data-draw
        {...line}
        className="text-accent"
        d="M108 85 L116 92 L108 99"
      />

      {/* the answers: five identical filled squares, aligned on one column */}
      <path data-draw {...line} d="M150 40 V150" opacity="0.35" />
      {[48, 74, 100, 126, 152].map((y, i) => (
        <rect
          key={`a${i}`}
          data-fill
          x="164"
          y={y - 7}
          width="14"
          height="14"
          rx="3"
          fill="currentColor"
          opacity="0.9"
        />
      ))}
      <path data-draw {...line} d="M190 55 H206" opacity="0.4" />
      <path data-draw {...line} d="M190 81 H206" opacity="0.4" />
      <path data-draw {...line} d="M190 107 H206" opacity="0.4" />
      <path data-draw {...line} d="M190 133 H212" opacity="0.4" />
    </FigureShell>
  );
}

/**
 * 03 — Exact values, so nothing drifts.
 *
 * An object with a measured span beneath it: two accent end-stops, a tick
 * scale between them, and the dimension line reading the value out. The thing
 * being measured is deliberately plain; the measurement is the only colour.
 */
export function RulerFigure() {
  return (
    <FigureShell>
      {/* the unmeasured thing */}
      <rect data-draw {...line} x="54" y="40" width="132" height="58" rx="6" />
      <path data-draw {...line} d="M70 56 H150" opacity="0.55" />
      <path data-draw {...line} d="M70 68 H122" opacity="0.55" />
      <path data-draw {...line} d="M70 80 H138" opacity="0.55" />

      {/* extension lines down to the dimension */}
      <path data-draw {...line} d="M54 98 V124" opacity="0.45" />
      <path data-draw {...line} d="M186 98 V124" opacity="0.45" />

      {/* the measurement: the only accent in the figure */}
      <path data-draw {...line} className="text-accent" d="M54 116 H186" />
      <path
        data-draw
        {...line}
        className="text-accent"
        d="M60 110 L54 116 L60 122"
      />
      <path
        data-draw
        {...line}
        className="text-accent"
        d="M180 110 L186 116 L180 122"
      />

      {/* ticks between the stops */}
      {[78, 96, 114, 132, 150, 168].map((x, i) => (
        <path
          key={i}
          data-draw
          {...line}
          d={`M${x} 116 V${i === 2 || i === 3 ? 105 : 109}`}
          opacity="0.6"
        />
      ))}

      {/* the value it reads */}
      <path data-draw {...line} d="M88 140 H152" opacity="0.4" />
      <path data-draw {...line} d="M88 152 H134" opacity="0.4" />
    </FigureShell>
  );
}

/**
 * 04 — One source, every screen.
 *
 * The file sits at the root of a bracket that fans into three different frames.
 * Each frame has different proportions, so the point is made structurally: one
 * input, three unequal outputs, all fed by the same single line.
 */
export function SourceFigure() {
  const screens = [
    { x: 150, y: 26, w: 52, h: 38 },
    { x: 150, y: 78, w: 44, h: 30 },
    { x: 150, y: 122, w: 58, h: 34 },
  ];
  return (
    <FigureShell>
      {/* the one file */}
      <rect data-draw {...line} x="28" y="66" width="48" height="60" rx="5" />
      <path data-draw {...line} d="M40 82 H64" opacity="0.6" />
      <path data-draw {...line} d="M40 94 H64" opacity="0.6" />
      <path data-draw {...line} d="M40 106 H56" opacity="0.6" />
      {/* the one accent: the file itself is the source */}
      <path data-draw {...line} className="text-accent" d="M36 118 H62" />

      {/* the fan: one trunk, a rail, then a branch per screen's own centre */}
      <path data-draw {...line} d="M76 96 H96" />
      <path
        data-draw
        {...line}
        d={`M96 ${screens[0].y + screens[0].h / 2} V${screens[2].y + screens[2].h / 2}`}
      />
      {screens.map((s, i) => (
        <path
          key={`c${i}`}
          data-draw
          {...line}
          d={`M96 ${s.y + s.h / 2} H${s.x}`}
        />
      ))}

      {/* three unequal screens, each fed by the same rule */}
      {screens.map((s, i) => (
        <g key={i}>
          <rect
            data-draw
            {...line}
            x={s.x}
            y={s.y}
            width={s.w}
            height={s.h}
            rx="4"
          />
          <path
            data-draw
            {...line}
            d={`M${s.x + 8} ${s.y + 12} H${s.x + s.w - 8}`}
            opacity="0.5"
          />
          <path
            data-draw
            {...line}
            d={`M${s.x + 8} ${s.y + 22} H${s.x + s.w - 16}`}
            opacity="0.5"
          />
        </g>
      ))}
    </FigureShell>
  );
}

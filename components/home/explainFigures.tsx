"use client";

import type { SVGProps } from "react";
import { useI18n } from "@/context/I18nContext";

/**
 * The four explainer figures, drawn as one consistent set.
 *
 * Each drawing is a single flat card on the shared 600×480 grid: a #141414
 * surface, a #262626 hairline, a 72px header, and rows with an icon, a label,
 * and a right-aligned value. The drawings are hand-authored SVG, not an icon
 * library. Every stroke that should draw on is marked `data-draw`; fills and
 * type are marked `data-fill` so the section can bloom the values in after the
 * strokes have landed.
 *
 * The artwork is authored in user units and scales with its container. Do not
 * add `vectorEffect="non-scaling-stroke"`: dash lengths are measured in user
 * units, while non-scaling strokes make the browser measure dashes in screen
 * pixels and the draw-on breaks.
 */

const base: SVGProps<SVGSVGElement> = {
  viewBox: "0 0 600 480",
  fill: "none",
  className: "h-full w-full",
};

const C = {
  card: "#141414",
  border: "#262626",
  label: "#A1A1A1",
  value: "#EDEDED",
  meta: "#737373",
  accent: "#0099FF",
  iconStroke: "#404040",
} as const;

const CARD = { x: 32, y: 32, width: 536, height: 416, rx: 20 };
const HEADER_HEIGHT = 72;
const DIVIDER_Y = CARD.y + HEADER_HEIGHT;
const SIDE_PADDING = 32;
const CONTENT_X = CARD.x + SIDE_PADDING;
const CONTENT_RIGHT = CARD.x + CARD.width - SIDE_PADDING;
const ROW_HEIGHT = 72;
const ROWS_AREA_HEIGHT = CARD.y + CARD.height - DIVIDER_Y;

type Tone = "label" | "value" | "meta" | "accent";

const toneColor: Record<Tone, string> = {
  label: C.label,
  value: C.value,
  meta: C.meta,
  accent: C.accent,
};

/**
 * Classes are prefixed per figure because an SVG <style> element is not
 * scoped to that SVG once it is in an HTML document. The prefix also gives
 * each figure its own accessible title id.
 */
function figureStyles(prefix: string) {
  return `
    .${prefix}-mono { font-family: "JetBrains Mono", ui-monospace, monospace; }
    .${prefix}-label { fill: ${C.label}; }
    .${prefix}-value { fill: ${C.value}; }
    .${prefix}-meta { fill: ${C.meta}; }
    .${prefix}-accent { fill: ${C.accent}; }
    .${prefix}-card-fill { fill: ${C.card}; }
    .${prefix}-card-outline { fill: none; stroke: ${C.border}; stroke-width: 1; }
    .${prefix}-divider { fill: none; stroke: ${C.border}; stroke-width: 1; }
    .${prefix}-icon {
      fill: none; stroke: ${C.label}; stroke-width: 1.5;
      stroke-linecap: round; stroke-linejoin: round;
    }
    .${prefix}-icon-accent {
      fill: none; stroke: ${C.accent}; stroke-width: 1.5;
      stroke-linecap: round; stroke-linejoin: round;
    }
    .${prefix}-swatch { stroke: ${C.iconStroke}; stroke-width: 1; }
    .${prefix}-dimension {
      fill: none; stroke: ${C.accent}; stroke-width: 2;
      stroke-linecap: round; stroke-linejoin: round;
    }
  `;
}

function FigureShell({
  prefix,
  title,
  children,
}: {
  prefix: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <svg
      {...base}
      role="img"
      aria-labelledby={`${prefix}-title`}
      preserveAspectRatio="xMidYMid meet"
    >
      <title id={`${prefix}-title`}>{title}</title>
      <style>{figureStyles(prefix)}</style>
      {children}
    </svg>
  );
}

type Anchor = "start" | "middle" | "end";

/**
 * A printed value. The section mirrors the whole figure for Arabic; text flips
 * back about its own box so the glyphs remain readable without changing the
 * layout. `direction: ltr` also keeps strings such as "4 keys" in the right
 * order when the page itself is RTL.
 */
function Value({
  prefix,
  x,
  y,
  anchor = "start",
  size = 20,
  tone = "label",
  children,
}: {
  prefix: string;
  x: number;
  y: number;
  anchor?: Anchor;
  size?: number;
  tone?: Tone;
  children: React.ReactNode;
}) {
  const rtl = useI18n().locale === "ar";

  return (
    <text
      data-fill
      className={`${prefix}-mono ${prefix}-${tone}`}
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      fill={toneColor[tone]}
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

/* Icons are 20×20 and use the same stroke and corner language. */
function SwatchIcon({
  prefix,
  x,
  y,
  hex,
}: {
  prefix: string;
  x: number;
  y: number;
  hex: string;
}) {
  return (
    <rect
      data-fill
      className={`${prefix}-swatch`}
      x={x}
      y={y}
      width="20"
      height="20"
      rx="4"
      fill={hex}
    />
  );
}

function AaIcon({ prefix, x, y }: { prefix: string; x: number; y: number }) {
  return (
    <Value
      prefix={prefix}
      x={x + 10}
      y={y + 15}
      anchor="middle"
      size={16}
      tone="label"
    >
      Aa
    </Value>
  );
}

function RadiusIcon({
  prefix,
  x,
  y,
}: {
  prefix: string;
  x: number;
  y: number;
}) {
  return (
    <path
      data-draw
      className={`${prefix}-icon`}
      d={`M${x + 3} ${y + 17} V${y + 8} Q${x + 3} ${y + 3} ${x + 8} ${y + 3} H${x + 17}`}
    />
  );
}

function DimensionIcon({
  prefix,
  x,
  y,
}: {
  prefix: string;
  x: number;
  y: number;
}) {
  return (
    <path
      data-draw
      className={`${prefix}-icon ${prefix}-icon-accent`}
      d={`M${x + 2} ${y + 10} H${x + 18} M${x + 2} ${y + 6} V${y + 14} M${x + 18} ${y + 6} V${y + 14}`}
    />
  );
}

function FileIcon({
  prefix,
  x,
  y,
  accent = false,
}: {
  prefix: string;
  x: number;
  y: number;
  accent?: boolean;
}) {
  return (
    <path
      data-draw
      className={`${prefix}-icon${accent ? ` ${prefix}-icon-accent` : ""}`}
      d={`M${x + 5} ${y + 2} H${x + 13} L${x + 17} ${y + 6} V${y + 18} H${x + 5} Z M${x + 13} ${y + 2} V${y + 6} H${x + 17}`}
    />
  );
}

function ScreenIcon({
  prefix,
  x,
  y,
}: {
  prefix: string;
  x: number;
  y: number;
}) {
  return (
    <g>
      <rect
        data-draw
        className={`${prefix}-icon`}
        x={x + 2}
        y={y + 3}
        width="16"
        height="12"
        rx="1"
      />
      <path
        data-draw
        className={`${prefix}-icon`}
        d={`M${x + 8} ${y + 18} H${x + 12} M${x + 10} ${y + 15} V${y + 18}`}
      />
    </g>
  );
}

/** One visual card: a fill, a hairline outline, and the header divider. */
function CardFrame({ prefix }: { prefix: string }) {
  return (
    <g>
      <rect
        data-fill
        className={`${prefix}-card-fill`}
        x={CARD.x}
        y={CARD.y}
        width={CARD.width}
        height={CARD.height}
        rx={CARD.rx}
      />
      <rect
        data-draw
        className={`${prefix}-card-outline`}
        x={CARD.x}
        y={CARD.y}
        width={CARD.width}
        height={CARD.height}
        rx={CARD.rx}
      />
      <path
        data-draw
        className={`${prefix}-divider`}
        d={`M${CARD.x} ${DIVIDER_Y} H${CARD.x + CARD.width}`}
      />
    </g>
  );
}

function Header({
  prefix,
  title,
  meta,
}: {
  prefix: string;
  title: string;
  meta: string;
}) {
  return (
    <g>
      <Value prefix={prefix} x={CONTENT_X} y={77} size={18} tone="value">
        {title}
      </Value>
      <Value
        prefix={prefix}
        x={CONTENT_RIGHT}
        y={77}
        anchor="end"
        size={16}
        tone="meta"
      >
        {meta}
      </Value>
    </g>
  );
}

type IconRenderer = (x: number, y: number) => React.ReactNode;

/** One row: 20px icon, label, and a right-aligned value. */
function Row({
  prefix,
  cy,
  icon,
  label,
  value,
  valueTone = "value",
}: {
  prefix: string;
  cy: number;
  icon: IconRenderer;
  label: string;
  value: string;
  valueTone?: Tone;
}) {
  return (
    <g>
      {icon(CONTENT_X, cy - 10)}
      <Value prefix={prefix} x={CONTENT_X + 32} y={cy + 7} tone="label">
        {label}
      </Value>
      <Value
        prefix={prefix}
        x={CONTENT_RIGHT}
        y={cy + 7}
        anchor="end"
        tone={valueTone}
      >
        {value}
      </Value>
    </g>
  );
}

/**
 * Equal row pitch, centred in the space below the header. Four rows use the
 * requested 72px pitch exactly. Five rows cannot fit five 72px rows in the
 * specified 416px card, so the five-row drawing uses the largest equal pitch
 * that fits rather than overflowing the card.
 */
function rowCentres(count: number) {
  const pitch = Math.min(ROW_HEIGHT, ROWS_AREA_HEIGHT / count);
  const groupHeight = pitch * count;
  const top = DIVIDER_Y + (ROWS_AREA_HEIGHT - groupHeight) / 2;
  return Array.from({ length: count }, (_, i) => top + pitch * (i + 0.5));
}

/** 01 — The original spec sheet, with one consistent row system. */
export function SheetFigure() {
  const prefix = "sheet";
  const rows = [
    {
      icon: (x: number, y: number) => (
        <SwatchIcon prefix={prefix} x={x} y={y} hex="#0E0E0E" />
      ),
      label: "background",
      value: "#0E0E0E",
    },
    {
      icon: (x: number, y: number) => (
        <SwatchIcon prefix={prefix} x={x} y={y} hex="#0099FF" />
      ),
      label: "accent",
      value: "#0099FF",
      valueTone: "accent" as const,
    },
    {
      icon: (x: number, y: number) => <AaIcon prefix={prefix} x={x} y={y} />,
      label: "body",
      value: "16px",
    },
    {
      icon: (x: number, y: number) => <RadiusIcon prefix={prefix} x={x} y={y} />,
      label: "radius",
      value: "8px",
    },
  ];
  const centres = rowCentres(rows.length);

  return (
    <FigureShell prefix={prefix} title="design.md specification">
      <CardFrame prefix={prefix} />
      <Header prefix={prefix} title="design.md" meta="4 keys" />
      {rows.map((row, i) => (
        <Row key={row.label} prefix={prefix} cy={centres[i]} {...row} />
      ))}
    </FigureShell>
  );
}

/** 02 — The same checked value, repeated instead of invented each time. */
export function AgentFigure() {
  const prefix = "agent";
  const rows = Array.from({ length: 5 }, () => ({
    icon: (x: number, y: number) => <RadiusIcon prefix={prefix} x={x} y={y} />,
    label: "radius",
    value: "8px",
  }));
  const centres = rowCentres(rows.length);

  return (
    <FigureShell prefix={prefix} title="The agent stops guessing">
      <CardFrame prefix={prefix} />
      <Header prefix={prefix} title="agent" meta="1 value" />
      {rows.map((row, i) => (
        <Row key={i} prefix={prefix} cy={centres[i]} {...row} />
      ))}
    </FigureShell>
  );
}

/** 03 — A dimension line and the exact reading, with no drift. */
export function RulerFigure() {
  const prefix = "ruler";
  const lineY = 220;
  const cy = 300;

  return (
    <FigureShell prefix={prefix} title="Exact values, so nothing drifts">
      <CardFrame prefix={prefix} />
      <Header prefix={prefix} title="measure" meta="exact" />
      <path
        data-draw
        className={`${prefix}-dimension`}
        d={`M${CONTENT_X} ${lineY} H${CONTENT_RIGHT} M${CONTENT_X} ${lineY - 8} V${lineY + 8} M${CONTENT_RIGHT} ${lineY - 8} V${lineY + 8}`}
      />
      <Row
        prefix={prefix}
        cy={cy}
        icon={(x, y) => <DimensionIcon prefix={prefix} x={x} y={y} />}
        label="width"
        value="248px"
        valueTone="accent"
      />
    </FigureShell>
  );
}

/** 04 — One source, repeated for every screen. */
export function SourceFigure() {
  const prefix = "source";
  const rows = [
    {
      icon: (x: number, y: number) => (
        <FileIcon prefix={prefix} x={x} y={y} accent />
      ),
      label: "file",
      value: "md",
      valueTone: "accent" as const,
    },
    ...Array.from({ length: 3 }, () => ({
      icon: (x: number, y: number) => <ScreenIcon prefix={prefix} x={x} y={y} />,
      label: "screen",
      value: "md",
    })),
  ];
  const centres = rowCentres(rows.length);

  return (
    <FigureShell prefix={prefix} title="One source, every screen">
      <CardFrame prefix={prefix} />
      <Header prefix={prefix} title="source" meta="3 screens" />
      {rows.map((row, i) => (
        <Row key={i} prefix={prefix} cy={centres[i]} {...row} />
      ))}
    </FigureShell>
  );
}

import {
  BORDER_BY_KEY,
  FONT_BY_KEY,
  MOTION_BY_KEY,
  RADIUS_BY_KEY,
  SHADOW_BY_KEY,
  SPACING_BY_KEY,
  MUTED_MIX_WEIGHT,
  STATE_STYLES,
  SURFACE_LEVELS,
  SURFACE_BLEND_MIX,
  buildTypeSystem,
  fontStack,
  formatPx,
  scaleRadius,
} from "@/lib/presets";
import {
  CONTRAST_THRESHOLD_AA,
  getContrastReport,
  hexToRgba,
  mixHex,
  readableTextColor,
  type ContrastResult,
} from "@/lib/contrast";
import type {
  ColorMode,
  ColorValues,
  CssVars,
  DesignState,
} from "@/types/design";

export interface RoleColorTokens {
  base: string;
  hover: string;
  active: string;
  soft: string;
  foreground: string;
}

export type ContrastPairId =
  | "text-background"
  | "text-surface"
  | "on-primary"
  | "on-secondary"
  | "on-accent"
  | "muted-background";

export interface ContrastPair {
  id: ContrastPairId;
  /** English label written into design.md. */
  label: string;
  foreground: string;
  background: string;
  report: ContrastResult;
  required: number;
}

export const CONTRAST_PAIRS_CONFIG = [
  {
    id: "text-background",
    label: "Text / background",
    fg: "text",
    bg: "background",
  },
  { id: "text-surface", label: "Text / surface", fg: "text", bg: "surface" },
  {
    id: "on-primary",
    label: "Text on primary",
    fg: "onPrimary",
    bg: "primary",
  },
  {
    id: "on-secondary",
    label: "Text on secondary",
    fg: "onSecondary",
    bg: "secondary",
  },
  { id: "on-accent", label: "Text on accent", fg: "onAccent", bg: "accent" },
  {
    id: "muted-background",
    label: "Muted text / background",
    fg: "muted",
    bg: "background",
  },
] as const;

/**
 * The half of the palette to paint and edit.
 *
 * A single-mode design always shows its own half. A "both" design shows
 * `resolvedMode`, so the same document can be inspected on a dark page without
 * changing what the file promises. Reading `colorMode` directly here is what
 * would break as soon as "both" exists — it is not a key of `colors`.
 */
export function activeMode(state: DesignState): ColorMode {
  return state.colorMode === "both" ? state.resolvedMode : state.colorMode;
}

export function currentColors(state: DesignState): ColorValues {
  return state.colors[activeMode(state)];
}

/**
 * A tinted level *between* the surface and the canvas — chips, nested panels
 * and the active segment all need a step that is neither. Exported so the
 * theme can use one consistent value.
 */
export function surfaceSecondaryColor(colors: ColorValues): string {
  return mixHex(colors.surface, colors.background, 0.55);
}

/**
 * The two surface modes.
 *
 * - `blend` — canvas and cards are pulled toward the primary, so a red brand
 *   ships a page that is visibly red. The mix is a few percent, deliberately
 *   small: the neutral roles (text, muted, border) stay legible, and the
 *   exported design.md agrees with what is on screen.
 * - `solid` — no primary anywhere in the surfaces. The canvas and cards are
 *   neutral greys: `#fff`, `#f4f4f5`, `#000`, `#333`, `#444`. Palette tints are
 *   removed, not merely left alone, because most palettes pre-tint their
 *   background.
 */
export function tintedColors(state: DesignState): ColorValues {
  const colors = currentColors(state);

  if (state.surfaceTint === "solid") {
    const mono = neutralizeSurface(colors);
    return { ...colors, ...mono };
  }

  const background = mixHex(
    colors.background,
    colors.primary,
    SURFACE_BLEND_MIX.background,
  );
  const surface = mixHex(
    colors.surface,
    colors.primary,
    SURFACE_BLEND_MIX.surface,
  );

  return {
    ...colors,
    background,
    surface,
  };
}

/**
 * Drops the hue out of the canvas and card colors while keeping their
 * lightness, then re-derives a card step that is always distinct from the
 * canvas. Both stay within the neutral greys the mode promises.
 */
function neutralizeSurface(colors: ColorValues): {
  background: string;
  surface: string;
} {
  /* The canvas keeps its brightness but loses its hue, so the page reads as
     the same value — just grey. The card then steps away from the canvas
     (darker on light pages, lighter on dark ones), which is how a neutral
     system separates a card from its page. */
  const base = luminance(colors.surface);
  const step = luminance(colors.background) > 0.5 ? -0.035 : 0.06;
  return {
    background: toGrey(colors.background),
    surface: toGreyValue(base + step),
  };
}

function luminance(hex: string): number {
  const channel = (index: number) =>
    parseInt(hex.slice(index, index + 2), 16) / 255;
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function toGrey(hex: string): string {
  return toGreyValue(luminance(hex));
}

function toGreyValue(value: number): string {
  const channel = Math.round(Math.min(1, Math.max(0, value)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `#${channel}${channel}${channel}`;
}

/**
 * Resolves the "site default" direction into a concrete one. A site default
 * mirrors whatever language the reader is in; every other choice is explicit
 * and identical for everyone.
 */
export function resolveDirection(
  direction: DesignState["direction"],
  locale: "ar" | "en",
): "rtl" | "ltr" {
  if (direction === "auto") return locale === "ar" ? "rtl" : "ltr";
  return direction;
}

export function buildRoleTokens(
  color: string,
  colors: ColorValues,
): RoleColorTokens {
  return {
    base: color,
    hover: mixHex(color, colors.text, 0.08),
    active: mixHex(color, colors.text, 0.16),
    soft: mixHex(color, colors.surface, 0.86),
    foreground: readableTextColor(color),
  };
}

export function buildSurfaceMap(colors: ColorValues) {
  return {
    background: colors.background,
    surface: colors.surface,
    overlay: mixHex(colors.surface, colors.background, 0.35),
    elevated: mixHex(colors.surface, colors.text, 0.035),
    sunken: mixHex(colors.surface, colors.text, 0.07),
  };
}

export function mutedTextColor(colors: ColorValues): string {
  return mixHex(colors.text, colors.background, MUTED_MIX_WEIGHT);
}

export function buildContrastPairs(colors: ColorValues): ContrastPair[] {
  const primary = buildRoleTokens(colors.primary, colors);
  const secondary = buildRoleTokens(colors.secondary, colors);
  const accent = buildRoleTokens(colors.accent, colors);

  const resolved: Record<string, string> = {
    ...colors,
    onPrimary: primary.foreground,
    onSecondary: secondary.foreground,
    onAccent: accent.foreground,
    muted: mutedTextColor(colors),
  };

  return CONTRAST_PAIRS_CONFIG.map((pair) => ({
    id: pair.id,
    label: pair.label,
    foreground: resolved[pair.fg],
    background: resolved[pair.bg],
    report: getContrastReport(resolved[pair.fg], resolved[pair.bg]),
    required: CONTRAST_THRESHOLD_AA,
  }));
}

export function buildThemeVars(state: DesignState): CssVars {
  const colors = tintedColors(state);
  const stored = currentColors(state);
  const primary = buildRoleTokens(colors.primary, colors);
  const secondary = buildRoleTokens(colors.secondary, colors);
  const accent = buildRoleTokens(colors.accent, colors);
  const success = buildRoleTokens(colors.success, colors);
  const warning = buildRoleTokens(colors.warning, colors);
  const error = buildRoleTokens(colors.error, colors);
  const surfaces = buildSurfaceMap(colors);
  const type = buildTypeSystem(state.typeScale);
  const shadow = SHADOW_BY_KEY[state.shadow];
  const radius = RADIUS_BY_KEY[state.radius];
  const border = BORDER_BY_KEY[state.borderWidth];
  const spacing = SPACING_BY_KEY[state.spacing];
  const motion = MOTION_BY_KEY[state.motion];
  const typeface = FONT_BY_KEY[state.font];

  const vars: CssVars = {
    "--font-heading": fontStack(typeface.key),
    "--font-body": fontStack(typeface.key),

    "--color-primary": primary.base,
    "--color-primary-hover": primary.hover,
    "--color-primary-active": primary.active,
    "--color-primary-soft": primary.soft,
    "--color-on-primary": primary.foreground,
    "--color-secondary": secondary.base,
    "--color-secondary-hover": secondary.hover,
    "--color-secondary-active": secondary.active,
    "--color-secondary-soft": secondary.soft,
    "--color-on-secondary": secondary.foreground,
    "--color-accent": accent.base,
    "--color-accent-hover": accent.hover,
    "--color-accent-active": accent.active,
    "--color-accent-soft": accent.soft,
    "--color-on-accent": accent.foreground,
    "--color-background": surfaces.background,
    "--color-surface": surfaces.surface,
    "--color-surface-overlay": surfaces.overlay,
    "--color-surface-elevated": surfaces.elevated,
    "--color-surface-sunken": surfaces.sunken,
    "--color-text": stored.text,
    /* Muted is derived from the stored background so it keeps its AA ratio. */
    "--color-muted": mutedTextColor(stored),
    "--color-success": success.base,
    "--color-success-soft": success.soft,
    "--color-on-success": success.foreground,
    "--color-warning": warning.base,
    "--color-warning-soft": warning.soft,
    "--color-on-warning": warning.foreground,
    "--color-error": error.base,
    "--color-error-soft": error.soft,
    "--color-on-error": error.foreground,
    "--color-border": mixHex(colors.background, stored.text, 0.16),
    "--color-border-strong": mixHex(colors.background, stored.text, 0.32),
    "--color-focus-ring": mixHex(accent.base, colors.background, 0.2),
    "--color-scrim": hexToRgba(
      "#000000",
      activeMode(state) === "dark" ? 0.6 : 0.5,
    ),

    "--font-weight-regular": "400",
    "--font-weight-medium": "500",
    "--font-weight-semibold": "600",
    "--font-weight-bold": "700",

    "--leading-tight": "1.15",
    "--leading-snug": "1.3",
    "--leading-normal": "1.6",

    "--tracking-tight": "-0.01em",
    "--tracking-normal": "0em",
    "--tracking-wide": "0.02em",

    /*
     * Only the *base* radius can become a true pill. When it does, the derived
     * steps must stay finite: a card at 9999px turns into an oval, which is
     * exactly the bug this guards against. So the family caps at a large but
     * finite value and the pill is opt-in through --radius-pill alone.
     */
    "--radius-xs": scaleRadius(state.radius, 0.5),
    "--radius-sm": scaleRadius(state.radius, 0.75),
    "--radius-base": radius.value,
    "--radius-lg": scaleRadius(state.radius, 1.5),
    "--radius-xl": scaleRadius(state.radius, 2),
    "--radius-card":
      radius.key === "full" ? "30px" : scaleRadius(state.radius, 2.5),
    "--radius-pill": "9999px",

    "--border-width": border.value,
    "--card-border-width":
      border.px === 0 && shadow.key !== "none"
        ? "0px"
        : border.px === 0
          ? "1px"
          : border.value,
    "--shadow": shadow.value,
    /*
     * The card alias the samples and components read. It was missing, so
     * `box-shadow: var(--shadow-card)` resolved to nothing and every shadow
     * choice looked identical — as if the step did not work.
     */
    "--shadow-card": shadow.value,
    "--shadow-dialog": shadow.value,

    "--duration": `${motion.duration}ms`,
    "--ease": motion.ease,
    "--motion-stagger": `${motion.stagger}s`,

    "--icon-size": `${state.iconSize}px`,
    "--icon-stroke": String(state.iconStroke),

    "--container-width": `${state.container}px`,
    "--grid-columns": String(state.columns),
    "--gutter": `${spacing.scale[6].px}px`,
  };

  for (const size of type.sizes) {
    vars[`--text-${size.token}`] = formatPx(size.px);
  }

  for (const step of spacing.scale) {
    vars[`--space-${step.token}`] = `${step.px}px`;
  }

  return vars;
}

export function varsToCss(vars: CssVars, selector: string): string {
  const body = Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join("\n");
  return `${selector} {\n${body}\n}`;
}

/** Surfaces derived from surface + background/text, as documented in design.md. */
export function surfaceRows(state: DesignState): {
  token: string;
  label: string;
  usage: string;
  value: string;
}[] {
  const colors = currentColors(state);
  const surfaces = buildSurfaceMap(colors);
  return SURFACE_LEVELS.map((level) => ({
    token: level.token,
    label: level.label,
    usage: level.usage,
    value:
      level.token === "overlay"
        ? surfaces.overlay
        : level.token === "elevated"
          ? surfaces.elevated
          : surfaces.sunken,
  }));
}

/** Hover/active/soft states for a role, as documented in design.md. */
export function stateRows(colors: ColorValues): {
  token: string;
  label: string;
  value: string;
}[] {
  return [colors.primary, colors.secondary, colors.accent].flatMap((color) => {
    const tokens = buildRoleTokens(color, colors);
    return STATE_STYLES.map((style) => {
      const map: Record<string, string> = {
        hover: tokens.hover,
        active: tokens.active,
        "soft-tint": tokens.soft,
      };
      return {
        token: style.token,
        label: style.label,
        value: map[style.token] ?? tokens.base,
      };
    });
  });
}

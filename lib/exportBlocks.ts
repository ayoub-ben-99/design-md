import {
  BORDER_BY_KEY,
  BUTTON_SIZE_BY_KEY,
  BUTTON_STYLES,
  COLOR_ROLE_DESCRIPTIONS,
  COLOR_ROLES,
  FONT_BY_KEY,
  GRID_BREAKPOINTS,
  MOTION_BY_KEY,
  PALETTE_BY_ID,
  RADIUS_BY_KEY,
  SHADOW_BY_KEY,
  SPACING_BY_KEY,
  buildTypeSystem,
  formatNumber,
  literalFontStack,
  sanitizeFileBase,
} from "@/lib/presets";
import { hexToOklch, contrastRatio } from "@/lib/contrast";
import { tintedColors } from "@/lib/theme";
import type { DesignState } from "@/types/design";

const camel = (value: string) =>
  value.replace(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());

/** Ready-to-paste CSS variables block for the app's global stylesheet. */
export function buildCssVariablesBlock(state: DesignState): string {
  /*
   * "Both" ships two palettes: light is the base the stylesheet assumes, dark
   * arrives as an override. A single-mode design keeps its one set of colors
   * on `:root` and gets no extra blocks.
   */
  const shipsBoth = state.colorMode === "both";
  const baseState = shipsBoth
    ? { ...state, colorMode: "light" as const, resolvedMode: "light" as const }
    : state;
  const colors = tintedColors(baseState);
  const darkColors = shipsBoth
    ? tintedColors({
        ...state,
        colorMode: "dark" as const,
        resolvedMode: "dark" as const,
      })
    : null;
  const type = buildTypeSystem(state.typeScale);
  const spacing = SPACING_BY_KEY[state.spacing];
  const shadow = SHADOW_BY_KEY[state.shadow];
  const radius = RADIUS_BY_KEY[state.radius];
  const border = BORDER_BY_KEY[state.borderWidth];
  const motion = MOTION_BY_KEY[state.motion];
  const typeface = FONT_BY_KEY[state.font];
  const shadowCss = shadow.key === "none" ? "none" : shadow.value;

  const lines: string[] = [];
  lines.push(":root {");
  lines.push("  /* Typography */");
  lines.push(`  --font-heading: ${literalFontStack(typeface.key)};`);
  lines.push(`  --font-body: ${literalFontStack(typeface.key)};`);
  lines.push("  --font-weight-regular: 400;");
  lines.push("  --font-weight-medium: 500;");
  lines.push("  --font-weight-semibold: 600;");
  lines.push("  --font-weight-bold: 700;");
  for (const size of type.sizes) {
    lines.push(`  --text-${size.token}: ${formatNumber(size.px)}px;`);
  }
  lines.push("  --leading-tight: 1.15;");
  lines.push("  --leading-snug: 1.3;");
  lines.push("  --leading-normal: 1.6;");
  lines.push("  --tracking-tight: -0.01em;");
  lines.push("  --tracking-normal: 0em;");
  lines.push("  --tracking-wide: 0.02em;");
  lines.push("");
  const colorLines = (values: typeof colors, label: string) => {
    lines.push(`  /* Colors (${label}) */`);
    for (const role of COLOR_ROLES) {
      lines.push(`  --color-${camel(role)}: ${values[role]};`);
    }
    lines.push("");
    lines.push("  /* Surfaces, borders, states */");
    lines.push(
      "  --color-border: color-mix(in srgb, var(--color-text) 16%, var(--color-background));",
    );
    lines.push(
      "  --color-muted: color-mix(in srgb, var(--color-text) 55%, var(--color-background));",
    );
    lines.push("  --color-focus-ring: var(--color-accent);");
    lines.push("  --color-scrim: rgba(0, 0, 0, 0.5);");
    lines.push("");
  };

  colorLines(colors, shipsBoth ? "light" : state.colorMode);
  lines.push("  /* Radius */");
  lines.push(`  --radius-base: ${radius.value};`);
  lines.push(`  --radius-xs: ${scaledRadius(state, 0.5)};`);
  lines.push(`  --radius-sm: ${scaledRadius(state, 0.75)};`);
  lines.push(`  --radius-lg: ${scaledRadius(state, 1.5)};`);
  lines.push(`  --radius-xl: ${scaledRadius(state, 2)};`);
  lines.push("  --radius-pill: 9999px;");
  lines.push("");
  lines.push("  /* Borders and elevation */");
  lines.push(`  --border-width: ${border.value};`);
  lines.push(`  --shadow-card: ${shadowCss};`);
  lines.push(
    `  --shadow-dialog: ${shadow.key === "none" ? "0 10px 30px rgba(0, 0, 0, 0.25)" : shadowCss};`,
  );
  lines.push("");
  lines.push(`  /* Spacing (${spacing.label}) */`);
  for (const step of spacing.scale) {
    lines.push(`  --space-${step.token}: ${step.px}px;`);
  }
  lines.push("");
  lines.push("  /* Motion */");
  lines.push(`  --duration: ${motion.duration}ms;`);
  lines.push(`  --ease: ${motion.ease};`);
  lines.push("");
  lines.push("  /* Icons */");
  lines.push(`  --icon-size: ${state.iconSize}px;`);
  lines.push(`  --icon-stroke: ${state.iconStroke};`);
  lines.push("");
  lines.push("  /* Layout */");
  lines.push(`  --container-width: ${state.container}px;`);
  lines.push(`  --grid-columns: ${state.columns};`);
  lines.push("  /* END design.md tokens */");
  lines.push("}");

  /*
   * The dark half is emitted twice on purpose: once for the system preference,
   * once for an explicit switch. Both resolve the same names, so components
   * never branch on the mode.
   */
  if (darkColors) {
    lines.push("");
    lines.push("@media (prefers-color-scheme: dark) {");
    lines.push("  :root {");
    colorLines(darkColors, "dark — system preference");
    lines.push("  }");
    lines.push("}");
    lines.push("");
    lines.push('[data-theme="dark"] {');
    colorLines(darkColors, "dark — explicit switch");
    lines.push("}");
  }

  return lines.join("\n");
}

/**
 * A step of the radius scale for *surfaces*. A 9999px base is a capsule: right
 * for buttons, wrong for cards, so derived surface steps stay finite.
 */
function scaledRadius(state: DesignState, factor: number): string {
  const { px } = RADIUS_BY_KEY[state.radius];
  if (px === 0) return "0px";
  if (px === 9999) return `${Math.min(30, Math.round(40 * factor))}px`;
  return `${Math.max(0, Math.round(px * factor * 100) / 100)}px`;
}

/** Ready-to-paste Tailwind config (v3-compatible while the site runs Tailwind v4). */
export function buildTailwindConfigBlock(state: DesignState): string {
  const colors = tintedColors(state);
  const type = buildTypeSystem(state.typeScale);
  const spacing = SPACING_BY_KEY[state.spacing];
  const shadow = SHADOW_BY_KEY[state.shadow];
  const radius = RADIUS_BY_KEY[state.radius];
  const border = BORDER_BY_KEY[state.borderWidth];
  const motion = MOTION_BY_KEY[state.motion];
  const typeface = FONT_BY_KEY[state.font];
  const button = BUTTON_SIZE_BY_KEY[state.buttonSize];
  const palette =
    state.paletteId === "custom" ? null : PALETTE_BY_ID[state.paletteId];

  const colorEntries = COLOR_ROLES.map((role) => {
    const comment = COLOR_ROLE_DESCRIPTIONS[role];
    return `        // ${comment}\n        '${role}': 'var(--color-${camel(role)})',`;
  }).join("\n");

  const spacingEntries = spacing.scale
    .map((step) => `        '${step.token}': 'var(--space-${step.token})',`)
    .join("\n");

  const fontSizeEntries = type.sizes
    .map(
      (size) =>
        `        '${size.token}': ['var(--text-${size.token})', { lineHeight: 'var(--leading-normal)' }],`,
    )
    .join("\n");

  const shadowValue = shadow.key === "none" ? "none" : shadow.value;

  return [
    "/** @type {import('tailwindcss').Config} */",
    "// Generated by Design MD Builder — values come from design.md only.",
    "module.exports = {",
    "  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],",
    "  theme: {",
    "    extend: {",
    "      colors: {",
    colorEntries,
    "      },",
    "      fontFamily: {",
    `        heading: ['var(--font-heading)'],`,
    `        body: ['var(--font-body)'],`,
    "      },",
    "      fontSize: {",
    fontSizeEntries,
    "      },",
    "      spacing: {",
    spacingEntries,
    "      },",
    "      borderRadius: {",
    `        base: '${radius.value}',`,
    `        lg: '${scaledRadius(state, 1.5)}',`,
    `        xl: '${scaledRadius(state, 2)}',`,
    "        pill: '9999px',",
    "      },",
    "      borderWidth: {",
    `        base: '${border.value}',`,
    "      },",
    "      boxShadow: {",
    `        card: ${JSON.stringify(shadowValue)},`,
    `        dialog: ${JSON.stringify(shadow.key === "none" ? "0 10px 30px rgba(0, 0, 0, 0.25)" : shadowValue)},`,
    "      },",
    "      transitionDuration: {",
    `        base: '${motion.duration}ms',`,
    "      },",
    "      transitionTimingFunction: {",
    `        base: '${motion.ease}',`,
    "      },",
    "      minHeight: {",
    `        button: '${button.height}px',`,
    "      },",
    "      maxWidth: {",
    `        container: '${state.container}px',`,
    "      },",
    "    },",
    "  },",
    "  plugins: [],",
    "};",
    "",
    `// Palette: ${palette ? `${palette.name} (${palette.id})` : "custom"}`,
    `// Typeface (headings and body): ${typeface.family}`,
    `// Button: ${BUTTON_STYLES.find((style) => style.key === state.buttonStyle)?.label ?? "Solid"} / ${state.buttonSize}`,
    `// Contrast text/background: ${contrastRatio(colors.text, colors.background).toFixed(2)}:1`,
    `// Grid: ${state.columns} columns at ${GRID_BREAKPOINTS[GRID_BREAKPOINTS.length - 1].token} (${GRID_BREAKPOINTS[GRID_BREAKPOINTS.length - 1].px}px), gutter 24px`,
  ].join("\n");
}

/** oklch palette block, handy when the target project uses a Tailwind v4 @theme. */
export function buildOklchTokens(state: DesignState): string {
  const colors = tintedColors(state);
  const lines = COLOR_ROLES.map(
    (role) =>
      `  --color-${camel(role)}: ${hexToOklch(colors[role])}; /* ${colors[role]} */`,
  );
  return ["@theme {", ...lines, "}"].join("\n");
}

export function buildJsonExport(state: DesignState): string {
  return JSON.stringify(
    {
      $generator: "Design MD Builder",
      $version: 1,
      $exportedAt: new Date().toISOString(),
      fileNameBase: sanitizeFileBase(state.projectName),
      design: state,
    },
    null,
    2,
  );
}

import type {
  ButtonSizeKey,
  ButtonStyleKey,
  ColorMode,
  ColorRole,
  ColorValues,
  DesignColors,
  DesignState,
  DirectionMode,
  FontKey,
  GridColumns,
  IconSize,
  IconStroke,
  MotionKey,
  PaletteId,
  RadiusKey,
  ShadowKey,
  SpacingKey,
  SurfaceTint,
  TypeScaleKey,
  BorderKey,
  ContainerWidth,
  ColorModeChoice,
} from "@/types/design";

/* -------------------------------------------------------------------------- */
/*  Fonts                                                                      */
/* -------------------------------------------------------------------------- */

type FontCategory = "sans" | "serif" | "mono";
type FontSubset = "arabic" | "latin" | "latin-ext" | "chinese-simplified";

/**
 * The scripts a family can set. This is a property of the *type*, not a
 * preference: it drives how the picker groups the list and which warning the
 * Arabic interface shows.
 */
export type FontScriptId = "arabic" | "chinese" | "latin";

export interface FontOption {
  key: FontKey;
  label: string;
  /** English name written into design.md. */
  nameEn: string;
  family: string;
  importName: string;
  fallback: string;
  category: FontCategory;
  subsets: FontSubset[];
  weights: number[];
  webFallbacks: string[];
  /** The script group this family belongs to; also the picker group. */
  script: FontScriptId;
  /** Every script the shipped files can actually set. */
  scripts: FontScriptId[];
}

export const FONTS: readonly FontOption[] = [
  /* ---- Chinese Simplified ------------------------------------------------- */
  {
    key: "notoSansSC",
    label: "Noto Sans SC",
    nameEn: "Noto Sans SC",
    family: "Noto Sans SC",
    importName: "Noto_Sans_SC",
    fallback: "PingFang SC, Microsoft YaHei, sans-serif",
    category: "sans",
    subsets: ["chinese-simplified"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["PingFang SC", "Microsoft YaHei", "sans-serif"],
    script: "chinese",
    scripts: ["chinese", "latin"],
  },

  /* ---- Latin only -------------------------------------------------------- */
  {
    key: "inter",
    label: "Inter",
    nameEn: "Inter",
    family: "Inter",
    importName: "Inter",
    fallback: "system-ui, -apple-system, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "poppins",
    label: "Poppins",
    nameEn: "Poppins",
    family: "Poppins",
    importName: "Poppins",
    fallback: "system-ui, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "Segoe UI", "sans-serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "dmSans",
    label: "DM Sans",
    nameEn: "DM Sans",
    family: "DM Sans",
    importName: "DM_Sans",
    fallback: "system-ui, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "Segoe UI", "sans-serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "manrope",
    label: "Manrope",
    nameEn: "Manrope",
    family: "Manrope",
    importName: "Manrope",
    fallback: "system-ui, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "Segoe UI", "sans-serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "spaceGrotesk",
    label: "Space Grotesk",
    nameEn: "Space Grotesk",
    family: "Space Grotesk",
    importName: "Space_Grotesk",
    fallback: "system-ui, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "Segoe UI", "sans-serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "outfit",
    label: "Outfit",
    nameEn: "Outfit",
    family: "Outfit",
    importName: "Outfit",
    fallback: "system-ui, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "Segoe UI", "sans-serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "playfairDisplay",
    label: "Playfair Display",
    nameEn: "Playfair Display",
    family: "Playfair Display",
    importName: "Playfair_Display",
    fallback: "Georgia, Times New Roman, serif",
    category: "serif",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Georgia", "Times New Roman", "serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "lora",
    label: "Lora",
    nameEn: "Lora",
    family: "Lora",
    importName: "Lora",
    fallback: "Georgia, Times New Roman, serif",
    category: "serif",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Georgia", "Times New Roman", "serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "fraunces",
    label: "Fraunces",
    nameEn: "Fraunces",
    family: "Fraunces",
    importName: "Fraunces",
    fallback: "Georgia, Times New Roman, serif",
    category: "serif",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Georgia", "Times New Roman", "serif"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "jetBrainsMono",
    label: "JetBrains Mono",
    nameEn: "JetBrains Mono",
    family: "JetBrains Mono",
    importName: "JetBrains_Mono",
    fallback: "ui-monospace, SFMono-Regular, Menlo, monospace",
    category: "mono",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
    script: "latin",
    scripts: ["latin"],
  },
  {
    key: "firaCode",
    label: "Fira Code",
    nameEn: "Fira Code",
    family: "Fira Code",
    importName: "Fira_Code",
    fallback: "ui-monospace, SFMono-Regular, Menlo, monospace",
    category: "mono",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
    script: "latin",
    scripts: ["latin"],
  },

  /* ---- Arabic + Latin --------------------------------------------------- */
  {
    key: "cairo",
    label: "Cairo",
    nameEn: "Cairo",
    family: "Cairo",
    importName: "Cairo",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    script: "arabic",
    scripts: ["arabic", "latin"],
  },
  {
    key: "tajawal",
    label: "Tajawal",
    nameEn: "Tajawal",
    family: "Tajawal",
    importName: "Tajawal",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin"],
    weights: [400, 500, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    script: "arabic",
    scripts: ["arabic", "latin"],
  },
  {
    key: "almarai",
    label: "Almarai",
    nameEn: "Almarai",
    family: "Almarai",
    importName: "Almarai",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin"],
    weights: [400, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    script: "arabic",
    scripts: ["arabic", "latin"],
  },
  {
    key: "ibmPlexSansArabic",
    label: "IBM Plex Sans Arabic",
    nameEn: "IBM Plex Sans Arabic",
    family: "IBM Plex Sans Arabic",
    importName: "IBM_Plex_Sans_Arabic",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    script: "arabic",
    scripts: ["arabic", "latin"],
  },
  {
    key: "alexandria",
    label: "Alexandria",
    nameEn: "Alexandria",
    family: "Alexandria",
    importName: "Alexandria",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    script: "arabic",
    scripts: ["arabic", "latin"],
  },
  {
    key: "notoKufiArabic",
    label: "Noto Kufi Arabic",
    nameEn: "Noto Kufi Arabic",
    family: "Noto Kufi Arabic",
    importName: "Noto_Kufi_Arabic",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    script: "arabic",
    scripts: ["arabic", "latin"],
  },
  {
    key: "readexPro",
    label: "Readex Pro",
    nameEn: "Readex Pro",
    family: "Readex Pro",
    importName: "Readex_Pro",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    script: "arabic",
    scripts: ["arabic", "latin"],
  },
] as const;

/** Families split by script coverage, used to group the font picker. */
/** The script groups the picker shows, in the order it shows them. */
export const FONT_SCRIPTS: readonly {
  id: FontScriptId;
  /** Key into t.sections.fonts for this group's label. */
  labelKey: "arabicGroup" | "chineseGroup" | "latinGroup";
  /** Key into t.sections.fonts for this group's one-line note. */
  noteKey: "arabicNote" | "chineseNote" | "latinNote";
}[] = [
  { id: "arabic", labelKey: "arabicGroup", noteKey: "arabicNote" },
  { id: "chinese", labelKey: "chineseGroup", noteKey: "chineseNote" },
  { id: "latin", labelKey: "latinGroup", noteKey: "latinNote" },
] as const;

/** Everything that can set Arabic text, and everything that cannot. */
export const FONTS_ARABIC: readonly FontOption[] = FONTS.filter((font) =>
  font.scripts.includes("arabic"),
);
export const FONTS_LATIN_ONLY: readonly FontOption[] = FONTS.filter(
  (font) => font.script === "latin",
);

/** The families available for one script group. */
export function fontsForScript(id: FontScriptId): readonly FontOption[] {
  return FONTS.filter((font) => font.script === id);
}

export const FONT_KEYS: readonly FontKey[] = FONTS.map((font) => font.key);

export const FONT_BY_KEY: Record<FontKey, FontOption> = FONTS.reduce(
  (acc, font) => {
    acc[font.key] = font;
    return acc;
  },
  {} as Record<FontKey, FontOption>,
);

/**
 * CSS font stack for the live preview. Every family is registered by
 * @fontsource under its literal CSS name (see lib/fonts.ts), so this is a
 * plain quoted family followed by the system fallbacks.
 */
export function fontStack(key: FontKey): string {
  const font = FONT_BY_KEY[key];
  return `"${font.family}", ${font.webFallbacks.join(", ")}`;
}

/** Literal CSS font stack, valid outside this app (for the generated file). */
export function literalFontStack(key: FontKey): string {
  const font = FONT_BY_KEY[key];
  return `"${font.family}", ${font.webFallbacks.join(", ")}`;
}

/* -------------------------------------------------------------------------- */
/*  Type scale                                                                 */
/* -------------------------------------------------------------------------- */

export interface TypeScaleOption {
  key: TypeScaleKey;
  /** Short English label used by the UI chip and design.md. */
  label: string;
  ratio: number;
  note: string;
}

export const TYPE_SCALES: readonly TypeScaleOption[] = [
  {
    key: "small",
    label: "Small",
    ratio: 1.125,
    note: "Calm and information-dense",
  },
  {
    key: "medium",
    label: "Medium",
    ratio: 1.25,
    note: "Balanced reading and hierarchy",
  },
  {
    key: "large",
    label: "Large",
    ratio: 1.333,
    note: "Dramatic headings with more breathing room",
  },
] as const;

export const TYPE_SCALE_BY_KEY: Record<TypeScaleKey, TypeScaleOption> =
  TYPE_SCALES.reduce(
    (acc, scale) => {
      acc[scale.key] = scale;
      return acc;
    },
    {} as Record<TypeScaleKey, TypeScaleOption>,
  );

export interface FontSizeToken {
  token: string;
  px: number;
  step: number;
}

export interface TypeSystem {
  ratio: number;
  base: number;
  sizes: FontSizeToken[];
  weights: { name: string; value: number; usage: string }[];
  lineHeights: { name: string; value: number; usage: string }[];
  letterSpacing: { name: string; value: string; usage: string }[];
}

export const TYPE_BASE_PX = 16;

export function buildTypeSystem(scale: TypeScaleKey): TypeSystem {
  const { ratio } = TYPE_SCALE_BY_KEY[scale];
  const steps = [
    { token: "xs", step: -2 },
    { token: "sm", step: -1 },
    { token: "base", step: 0 },
    { token: "lg", step: 1 },
    { token: "xl", step: 2 },
    { token: "2xl", step: 3 },
    { token: "3xl", step: 4 },
    { token: "4xl", step: 5 },
  ];

  const sizes = steps.map(({ token, step }) => {
    const raw = TYPE_BASE_PX * Math.pow(ratio, step);
    return { token, step, px: Math.round(raw * 100) / 100 };
  });

  return {
    ratio,
    base: TYPE_BASE_PX,
    sizes,
    weights: [
      { name: "regular", value: 400, usage: "Body copy" },
      { name: "medium", value: 500, usage: "Labels and buttons" },
      { name: "semibold", value: 600, usage: "Subheadings" },
      { name: "bold", value: 700, usage: "Main headings" },
    ],
    lineHeights: [
      { name: "tight", value: 1.15, usage: "Large headings" },
      { name: "snug", value: 1.3, usage: "Subheadings" },
      { name: "normal", value: 1.6, usage: "Body copy" },
    ],
    letterSpacing: [
      { name: "tight", value: "-0.01em", usage: "Headings" },
      { name: "normal", value: "0", usage: "Body" },
      { name: "wide", value: "0.02em", usage: "Badges and labels" },
    ],
  };
}

export function formatNumber(value: number): string {
  return Number(value.toFixed(2)).toString();
}

export const formatPx = (value: number): string => `${formatNumber(value)}px`;

/* -------------------------------------------------------------------------- */
/*  Colors                                                                     */
/* -------------------------------------------------------------------------- */

export const COLOR_ROLES: readonly ColorRole[] = [
  "primary",
  "secondary",
  "accent",
  "background",
  "surface",
  "text",
  "success",
  "warning",
  "error",
] as const;

/** English role labels, used by the UI and written into design.md. */
export const COLOR_ROLE_LABELS: Record<ColorRole, string> = {
  primary: "Primary",
  secondary: "Secondary",
  accent: "Accent",
  background: "Background",
  surface: "Surface",
  text: "Text",
  success: "Success",
  warning: "Warning",
  error: "Error",
};

/** English role purposes written into the design.md color table. */
export const COLOR_ROLE_DESCRIPTIONS: Record<ColorRole, string> = {
  primary: "Main action and highlighted elements",
  secondary: "Alternative action and supporting elements",
  accent: "Attention, links and emphasis",
  background: "Full page background",
  surface: "Cards, fields and panels",
  text: "Primary content color",
  success: "Positive confirmation and completion",
  warning: "Caution and attention",
  error: "Errors and destructive actions",
};

export interface Palette {
  id: PaletteId;
  name: string;
  description: string;
  light: ColorValues;
  dark: ColorValues;
}

export const PALETTES: readonly Palette[] = [
  {
    id: "ocean",
    name: "Ocean",
    description: "Calm blue and teal with a clean, corporate tone.",
    light: {
      primary: "#2563eb",
      secondary: "#0ea5e9",
      accent: "#14b8a6",
      background: "#eff4fc",
      surface: "#fafcff",
      text: "#0f172a",
      success: "#16a34a",
      warning: "#d97706",
      error: "#dc2626",
    },
    dark: {
      primary: "#60a5fa",
      secondary: "#38bdf8",
      accent: "#2dd4bf",
      background: "#090e18",
      surface: "#111a29",
      text: "#e2e8f0",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
    },
  },
  {
    id: "sunset",
    name: "Sunset",
    description: "Warm orange and pink with marketing energy.",
    light: {
      primary: "#ea580c",
      secondary: "#db2777",
      accent: "#7c3aed",
      background: "#fdf0e6",
      surface: "#fffaf5",
      text: "#1c1917",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
    },
    dark: {
      primary: "#fb923c",
      secondary: "#f472b6",
      accent: "#a78bfa",
      background: "#170d09",
      surface: "#26150f",
      text: "#f5ede7",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fca5a5",
    },
  },
  {
    id: "forest",
    name: "Forest",
    description: "Natural green with a lemon accent: trust and sustainability.",
    light: {
      primary: "#15803d",
      secondary: "#0f766e",
      accent: "#ca8a04",
      background: "#eef6ef",
      surface: "#f9fdf9",
      text: "#0c1a12",
      success: "#16a34a",
      warning: "#ca8a04",
      error: "#dc2626",
    },
    dark: {
      primary: "#4ade80",
      secondary: "#2dd4bf",
      accent: "#facc15",
      background: "#07100a",
      surface: "#0e1d14",
      text: "#dcefe2",
      success: "#86efac",
      warning: "#fde047",
      error: "#fca5a5",
    },
  },
  {
    id: "violet",
    name: "Violet",
    description: "Deep modern violet for technical and creative products.",
    light: {
      primary: "#7c3aed",
      secondary: "#c026d3",
      accent: "#0891b2",
      background: "#f2eefc",
      surface: "#fbfaff",
      text: "#171123",
      success: "#15803d",
      warning: "#b45309",
      error: "#be123c",
    },
    dark: {
      primary: "#a78bfa",
      secondary: "#e879f9",
      accent: "#22d3ee",
      background: "#090612",
      surface: "#151022",
      text: "#ece7f7",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fda4af",
    },
  },
  {
    id: "brutal",
    name: "Brutal",
    description: "High-contrast black and yellow, neo-brutalism.",
    light: {
      primary: "#111111",
      secondary: "#3f3f46",
      accent: "#ffd400",
      background: "#fff8dc",
      surface: "#ffffff",
      text: "#09090b",
      success: "#15803d",
      warning: "#a16207",
      error: "#b91c1c",
    },
    dark: {
      primary: "#fde047",
      secondary: "#a1a1aa",
      accent: "#fafafa",
      background: "#0a0a0a",
      surface: "#171717",
      text: "#fafafa",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fca5a5",
    },
  },
  {
    id: "rose",
    name: "Rose",
    description: "Warm rose with blue-grey neutrals, quiet and refined.",
    light: {
      primary: "#be123c",
      secondary: "#9d174d",
      accent: "#c2410c",
      background: "#fceef0",
      surface: "#fffafb",
      text: "#1f1318",
      success: "#15803d",
      warning: "#b45309",
      error: "#9f1239",
    },
    dark: {
      primary: "#fb7185",
      secondary: "#f9a8d4",
      accent: "#fdba74",
      background: "#11080b",
      surface: "#1d0f13",
      text: "#f7e9ec",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fda4af",
    },
  },
  {
    id: "red",
    name: "Red",
    description: "Bold red with a warm charcoal canvas: confident and loud.",
    light: {
      primary: "#dc2626",
      secondary: "#b91c1c",
      accent: "#ea580c",
      background: "#fbeceb",
      surface: "#fff9f8",
      text: "#1a0d0d",
      success: "#15803d",
      warning: "#b45309",
      error: "#991b1b",
    },
    dark: {
      primary: "#f87171",
      secondary: "#fb923c",
      accent: "#fbbf24",
      background: "#130808",
      surface: "#221010",
      text: "#f6e7e6",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fca5a5",
    },
  },
  {
    id: "amber",
    name: "Amber",
    description: "Golden amber over a sunlit cream canvas.",
    light: {
      primary: "#d97706",
      secondary: "#b45309",
      accent: "#ca8a04",
      background: "#fdf4e3",
      surface: "#fffcfa",
      text: "#1c1409",
      success: "#15803d",
      warning: "#a16207",
      error: "#b91c1c",
    },
    dark: {
      primary: "#fbbf24",
      secondary: "#f59e0b",
      accent: "#a3e635",
      background: "#120e05",
      surface: "#211a0c",
      text: "#f6efe2",
      success: "#4ade80",
      warning: "#fde047",
      error: "#fca5a5",
    },
  },
  {
    id: "cyan",
    name: "Cyan",
    description: "Electric cyan on a cool slate canvas, terminal-adjacent.",
    light: {
      primary: "#0891b2",
      secondary: "#0e7490",
      accent: "#4f46e5",
      background: "#e9f6f9",
      surface: "#f8fdfe",
      text: "#0a1a1f",
      success: "#15803d",
      warning: "#b45309",
      error: "#be123c",
    },
    dark: {
      primary: "#22d3ee",
      secondary: "#67e8f9",
      accent: "#a78bfa",
      background: "#040f13",
      surface: "#0c1c22",
      text: "#dff5f9",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fda4af",
    },
  },
  {
    id: "magenta",
    name: "Magenta",
    description: "Hot magenta with lavender support, nightlife energy.",
    light: {
      primary: "#c026d3",
      secondary: "#a21caf",
      accent: "#e11d48",
      background: "#fbeafb",
      surface: "#fff9ff",
      text: "#1d0f1e",
      success: "#15803d",
      warning: "#b45309",
      error: "#be123c",
    },
    dark: {
      primary: "#e879f9",
      secondary: "#f0abfc",
      accent: "#fb7185",
      background: "#120616",
      surface: "#1e0d23",
      text: "#f6e6f8",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fda4af",
    },
  },
  {
    id: "lime",
    name: "Lime",
    description: "Acid lime with deep green neutrals: sporty and sharp.",
    light: {
      primary: "#4d7c0f",
      secondary: "#65a30d",
      accent: "#0d9488",
      background: "#f1f7e4",
      surface: "#fbfdf6",
      text: "#141a09",
      success: "#15803d",
      warning: "#a16207",
      error: "#b91c1c",
    },
    dark: {
      primary: "#a3e635",
      secondary: "#bef264",
      accent: "#2dd4bf",
      background: "#080f06",
      surface: "#121c0d",
      text: "#eef6e2",
      success: "#86efac",
      warning: "#fde047",
      error: "#fca5a5",
    },
  },
  {
    id: "mono",
    name: "Mono",
    description: "Pure greyscale. No hue at all, only hierarchy.",
    light: {
      primary: "#18181b",
      secondary: "#3f3f46",
      accent: "#52525b",
      background: "#f1f1f0",
      surface: "#fcfcfc",
      text: "#09090b",
      success: "#15803d",
      warning: "#a16207",
      error: "#b91c1c",
    },
    dark: {
      primary: "#fafafa",
      secondary: "#d4d4d8",
      accent: "#a1a1aa",
      background: "#090909",
      surface: "#171717",
      text: "#fafafa",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fca5a5",
    },
  },
];

export const PALETTE_BY_ID: Record<PaletteId, Palette> = PALETTES.reduce(
  (acc, palette) => {
    acc[palette.id] = palette;
    return acc;
  },
  {} as Record<PaletteId, Palette>,
);

export const DEFAULT_PALETTE_ID: PaletteId = "ocean";

export const COLOR_MODES: readonly { key: ColorMode; label: string }[] = [
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
] as const;

/** What the designer can choose: the two modes, plus "ship both". */
export const COLOR_MODE_CHOICES: readonly ColorModeChoice[] = [
  "light",
  "dark",
  "both",
] as const;

/* -------------------------------------------------------------------------- */
/*  Surfaces, states                                                           */
/* -------------------------------------------------------------------------- */

export interface SurfaceLevel {
  token: string;
  label: string;
  usage: string;
  mixTarget: ColorRole;
  weight: number;
}

export const SURFACE_LEVELS: readonly SurfaceLevel[] = [
  {
    token: "overlay",
    label: "Overlay surface",
    usage: "Dialogs and menus",
    mixTarget: "background",
    weight: 0.06,
  },
  {
    token: "elevated",
    label: "Elevated surface",
    usage: "Settings groups and active tabs",
    mixTarget: "text",
    weight: 0.025,
  },
  {
    token: "sunken",
    label: "Sunken surface",
    usage: "Recessed areas behind interactive elements",
    mixTarget: "text",
    weight: 0.06,
  },
];

export const MUTED_MIX_WEIGHT = 0.35;

export type SurfaceToken = (typeof SURFACE_LEVELS)[number]["token"];

export interface StateStyle {
  token: string;
  label: string;
  mixTarget: ColorRole;
  weight: number;
}

export const STATE_STYLES: readonly StateStyle[] = [
  { token: "hover", label: "Hover", mixTarget: "text", weight: 0.06 },
  { token: "active", label: "Pressed", mixTarget: "text", weight: 0.14 },
  {
    token: "soft-tint",
    label: "Soft tint",
    mixTarget: "surface",
    weight: 0.86,
  },
];

/* -------------------------------------------------------------------------- */
/*  Shadows                                                                    */
/* -------------------------------------------------------------------------- */

export interface ShadowOption {
  key: ShadowKey;
  label: string;
  value: string;
  description: string;
}

export const SHADOWS: readonly ShadowOption[] = [
  {
    key: "none",
    label: "None",
    value: "none",
    description: "Flat interface that relies on borders and spacing",
  },
  {
    key: "soft",
    label: "Soft",
    value: "0 2px 8px rgba(0, 0, 0, 0.06)",
    description: "A light separation of the surface from the background",
  },
  {
    key: "medium",
    label: "Medium",
    value: "0 6px 16px rgba(0, 0, 0, 0.12)",
    description: "Raised cards and dialogs",
  },
  {
    key: "sharp",
    label: "Sharp",
    value: "0 10px 30px rgba(0, 0, 0, 0.25)",
    description: "Dramatic focus on floating elements",
  },
  {
    key: "solid",
    label: "Solid",
    value: "6px 6px 0 #000000",
    description: "Neo-brutalist shadow with no blur",
  },
] as const;

export const SHADOW_BY_KEY: Record<ShadowKey, ShadowOption> = SHADOWS.reduce(
  (acc, shadow) => {
    acc[shadow.key] = shadow;
    return acc;
  },
  {} as Record<ShadowKey, ShadowOption>,
);

/* -------------------------------------------------------------------------- */
/*  Radius and borders                                                         */
/* -------------------------------------------------------------------------- */

export interface RadiusOption {
  key: RadiusKey;
  label: string;
  value: string;
  px: number;
}

export const RADII: readonly RadiusOption[] = [
  { key: "none", label: "None", value: "0px", px: 0 },
  { key: "small", label: "Small", value: "4px", px: 4 },
  { key: "medium", label: "Medium", value: "8px", px: 8 },
  { key: "large", label: "Large", value: "16px", px: 16 },
  { key: "full", label: "Full pill", value: "9999px", px: 9999 },
] as const;

export const RADIUS_BY_KEY: Record<RadiusKey, RadiusOption> = RADII.reduce(
  (acc, radius) => {
    acc[radius.key] = radius;
    return acc;
  },
  {} as Record<RadiusKey, RadiusOption>,
);

/** Largest finite radius a surface may have when the scale is set to a pill. */
const PILL_SAFE_RADIUS = 30;

/**
 * Derives a step of the radius scale. `9999px` is a capsule radius: correct for
 * a button, catastrophic for a card (it becomes an oval). So a pill base caps
 * every derived step at a large finite value instead of inheriting 9999px.
 */
export function scaleRadius(radius: RadiusKey, factor: number): string {
  const { px } = RADIUS_BY_KEY[radius];
  if (px === 0) return "0px";
  if (px === 9999)
    return `${Math.min(PILL_SAFE_RADIUS, Math.round(40 * factor))}px`;
  return `${Math.max(0, Math.round(px * factor * 100) / 100)}px`;
}

export interface BorderOption {
  key: BorderKey;
  label: string;
  value: string;
  px: number;
}

export const BORDERS: readonly BorderOption[] = [
  { key: "none", label: "None", value: "0px", px: 0 },
  { key: "thin", label: "Thin", value: "1px", px: 1 },
  { key: "medium", label: "Medium", value: "2px", px: 2 },
  { key: "thick", label: "Thick", value: "4px", px: 4 },
] as const;

export const BORDER_BY_KEY: Record<BorderKey, BorderOption> = BORDERS.reduce(
  (acc, border) => {
    acc[border.key] = border;
    return acc;
  },
  {} as Record<BorderKey, BorderOption>,
);

/* -------------------------------------------------------------------------- */
/*  Spacing                                                                    */
/* -------------------------------------------------------------------------- */

export interface SpacingOption {
  key: SpacingKey;
  label: string;
  description: string;
  multiplier: number;
  scale: { token: string; px: number }[];
}

const SPACING_TOKENS = [1, 2, 3, 4, 6, 8, 12, 16] as const;

const buildSpacingScale = (values: readonly number[]) =>
  SPACING_TOKENS.map((token, index) => ({
    token: `${token}`,
    px: values[index],
  }));

export const SPACING_OPTIONS: readonly SpacingOption[] = [
  {
    key: "compact",
    label: "Compact",
    description: "Dense steps with a faster jump from 24 to 64",
    multiplier: 0.75,
    scale: buildSpacingScale([4, 6, 8, 12, 16, 24, 32, 64]),
  },
  {
    key: "comfortable",
    label: "Comfortable",
    description: "The recommended default: an even ramp from 4 to 64",
    multiplier: 1,
    scale: buildSpacingScale([4, 8, 12, 16, 24, 32, 48, 64]),
  },
  {
    key: "wide",
    label: "Wide",
    description: "More breathing room in the middle steps",
    multiplier: 1.25,
    scale: buildSpacingScale([4, 8, 16, 24, 32, 44, 56, 64]),
  },
] as const;

export const SPACING_BY_KEY: Record<SpacingKey, SpacingOption> =
  SPACING_OPTIONS.reduce(
    (acc, spacing) => {
      acc[spacing.key] = spacing;
      return acc;
    },
    {} as Record<SpacingKey, SpacingOption>,
  );

/* -------------------------------------------------------------------------- */
/*  Buttons                                                                    */
/* -------------------------------------------------------------------------- */

export interface ButtonStyleOption {
  key: ButtonStyleKey;
  label: string;
  description: string;
}

export const BUTTON_STYLES: readonly ButtonStyleOption[] = [
  {
    key: "solid",
    label: "Solid",
    description: "Highest priority: one per context",
  },
  {
    key: "outline",
    label: "Outline",
    description: "Medium priority with a visible border",
  },
  {
    key: "ghost",
    label: "Ghost",
    description: "Low priority with no background",
  },
  {
    key: "soft",
    label: "Soft",
    description: "A light background with semantic tint",
  },
] as const;

export interface ButtonSizeOption {
  key: ButtonSizeKey;
  label: string;
  height: number;
  paddingInline: number;
  fontSize: number;
  iconSize: number;
}

export const BUTTON_SIZES: readonly ButtonSizeOption[] = [
  {
    key: "sm",
    label: "Small",
    height: 32,
    paddingInline: 12,
    fontSize: 14,
    iconSize: 16,
  },
  {
    key: "md",
    label: "Medium",
    height: 40,
    paddingInline: 16,
    fontSize: 16,
    iconSize: 20,
  },
  {
    key: "lg",
    label: "Large",
    height: 48,
    paddingInline: 24,
    fontSize: 18,
    iconSize: 24,
  },
] as const;

export const BUTTON_SIZE_BY_KEY: Record<ButtonSizeKey, ButtonSizeOption> =
  BUTTON_SIZES.reduce(
    (acc, size) => {
      acc[size.key] = size;
      return acc;
    },
    {} as Record<ButtonSizeKey, ButtonSizeOption>,
  );

export interface ComponentSpec {
  name: string;
  description: string;
  properties: { name: string; value: string }[];
}

/** Component specs written into the design.md "Buttons & components" section. */
export function buildComponentSpecs(
  state: DesignState,
  shadowValue: string,
  borderValue: string,
): ComponentSpec[] {
  const radius = RADIUS_BY_KEY[state.radius].value;
  const button = BUTTON_SIZE_BY_KEY[state.buttonSize];
  const fieldRadius = scaleRadius(state.radius, 0.75);
  const activeStyle = BUTTON_STYLES.find(
    (style) => style.key === state.buttonStyle,
  );

  return [
    {
      name: "Button",
      description: "The primary action component. One style per context.",
      properties: [
        {
          name: "Styles",
          value: `${activeStyle?.label ?? "Solid"} (default) + Solid / Outline / Ghost / Soft`,
        },
        { name: "Default size", value: `${button.label} (${button.key})` },
        { name: "Min height", value: `${button.height}px` },
        { name: "Inline padding", value: `${button.paddingInline}px` },
        { name: "Font size", value: `${button.fontSize}px` },
        { name: "Button icon size", value: `${button.iconSize}px` },
        {
          name: "Touch target",
          value: "≥ 44×44px around the button on touch screens",
        },
        { name: "Radius", value: radius },
        { name: "Border", value: borderValue },
        { name: "Shadow", value: shadowValue },
        {
          name: "Focus state",
          value: "2px outline in the primary color with a 2px offset",
        },
        {
          name: "Disabled state",
          value: "opacity 0.5 with cursor: not-allowed",
        },
      ],
    },
    {
      name: "Input",
      description:
        "A text field with a clear focus state and semantic error state.",
      properties: [
        { name: "Height", value: `${button.height}px` },
        { name: "Inline padding", value: `${button.paddingInline}px` },
        { name: "Background", value: "var(--color-surface)" },
        { name: "Border", value: borderValue },
        { name: "Radius", value: fieldRadius },
        { name: "Placeholder", value: "var(--color-muted)" },
        { name: "Error state", value: "border-color: var(--color-error)" },
      ],
    },
    {
      name: "Card",
      description: "An independent content surface with consistent padding.",
      properties: [
        { name: "Background", value: "var(--color-surface)" },
        { name: "Radius", value: scaleRadius(state.radius, 1.5) },
        { name: "Border", value: borderValue },
        { name: "Shadow", value: shadowValue },
        { name: "Padding", value: "var(--space-4) / var(--space-6)" },
      ],
    },
    {
      name: "Badge",
      description: "A short tag for classification or status.",
      properties: [
        { name: "Radius", value: "var(--radius-pill) — 9999px" },
        { name: "Padding", value: "2px 8px" },
        { name: "Font size", value: "var(--text-xs)" },
        { name: "Weight", value: "600" },
        { name: "Variants", value: "primary / success / warning / error" },
      ],
    },
    {
      name: "Dialog",
      description:
        "A floating layer that needs focus management and Escape to close.",
      properties: [
        { name: "Radius", value: scaleRadius(state.radius, 2) },
        {
          name: "Shadow",
          value:
            state.shadow === "none"
              ? "0 10px 30px rgba(0,0,0,0.25) (floating layers always need a shadow)"
              : shadowValue,
        },
        { name: "Border", value: borderValue },
        { name: "Padding", value: "var(--space-6)" },
        { name: "Backdrop", value: "rgba(0, 0, 0, 0.5)" },
      ],
    },
  ];
}

/* -------------------------------------------------------------------------- */
/*  Motion                                                                     */
/* -------------------------------------------------------------------------- */

export interface MotionOption {
  key: MotionKey;
  label: string;
  description: string;
  duration: number;
  ease: string;
  gsapEase: string;
  reveal: boolean;
  stagger: number;
  distance: number;
}

export const MOTION_OPTIONS: readonly MotionOption[] = [
  {
    key: "none",
    label: "None",
    description: "State changes instantly with no motion",
    duration: 0,
    ease: "linear",
    gsapEase: "none",
    reveal: false,
    stagger: 0,
    distance: 0,
  },
  {
    key: "subtle",
    label: "Subtle",
    description: "A quiet clarifying motion that never distracts",
    duration: 150,
    ease: "cubic-bezier(0.2, 0, 0, 1)",
    gsapEase: "power1.out",
    reveal: true,
    stagger: 0.04,
    distance: 8,
  },
  {
    key: "moderate",
    label: "Moderate",
    description: "A clear sense of change while staying fast",
    duration: 300,
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    gsapEase: "power2.out",
    reveal: true,
    stagger: 0.08,
    distance: 16,
  },
  {
    key: "expressive",
    label: "Expressive",
    description: "A dramatic entrance with a slight overshoot",
    duration: 600,
    ease: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    gsapEase: "back.out(1.4)",
    reveal: true,
    stagger: 0.12,
    distance: 32,
  },
] as const;

export const MOTION_BY_KEY: Record<MotionKey, MotionOption> =
  MOTION_OPTIONS.reduce(
    (acc, motion) => {
      acc[motion.key] = motion;
      return acc;
    },
    {} as Record<MotionKey, MotionOption>,
  );

/* -------------------------------------------------------------------------- */
/*  Icons                                                                      */
/* -------------------------------------------------------------------------- */

export const ICON_STROKES: readonly IconStroke[] = [1, 1.5, 2];
export const ICON_SIZES: readonly IconSize[] = [16, 20, 24];

/* -------------------------------------------------------------------------- */
/*  Layout                                                                     */
/* -------------------------------------------------------------------------- */

export const DIRECTIONS: readonly { key: DirectionMode; label: string }[] = [
  { key: "rtl", label: "Right to left" },
  { key: "ltr", label: "Left to right" },
  { key: "auto", label: "Site default (follows each language)" },
] as const;

/**
 * A "blend" mix is deliberately the same recipe in both modes: a few percent
 * of primary in the canvas, a little more in the cards, so the hue reads as a
 * material rather than a wash. "solid" contributes nothing and the stored
 * neutral values are used verbatim.
 */
export const SURFACE_BLEND_MIX = {
  background: 0.07,
  surface: 0.032,
} as const;

export const SURFACE_TINTS: readonly { key: SurfaceTint; label: string }[] = [
  { key: "blend", label: "Blend with primary" },
  { key: "solid", label: "Neutral only" },
] as const;

export const CONTAINER_WIDTHS: readonly ContainerWidth[] = [1024, 1280, 1440];
export const GRID_COLUMNS: readonly GridColumns[] = [4, 8, 12];

export const GRID_BREAKPOINTS = [
  { token: "sm", px: 640, columnsFactor: 0.5 },
  { token: "md", px: 768, columnsFactor: 0.5 },
  { token: "lg", px: 1024, columnsFactor: 0.75 },
  { token: "xl", px: 1280, columnsFactor: 1 },
] as const;

export const GUTTER_PX = 24;

/* -------------------------------------------------------------------------- */
/*  UX copy                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Ordered list of option sections. Titles and descriptions are translated in
 * lib/dictionaries and keyed by `id`, so this list stays locale independent.
 */
export const SECTIONS = [
  { id: "fonts" },
  { id: "colors" },
  { id: "shadows" },
  { id: "radii" },
  { id: "spacing" },
  { id: "buttons" },
  { id: "motion" },
  { id: "icons" },
  { id: "layout" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

/* -------------------------------------------------------------------------- */
/*  Defaults and helpers                                                       */
/* -------------------------------------------------------------------------- */

export function buildColors(paletteId: PaletteId): DesignColors {
  const palette = PALETTE_BY_ID[paletteId];
  return {
    light: { ...palette.light },
    dark: { ...palette.dark },
  };
}

export const DEFAULT_STATE: DesignState = {
  locale: "ar",
  projectName: "My Project",
  font: "cairo",
  typeScale: "medium",
  colorMode: "light",
  resolvedMode: "light",
  paletteId: DEFAULT_PALETTE_ID,
  colors: buildColors(DEFAULT_PALETTE_ID),
  shadow: "medium",
  radius: "medium",
  borderWidth: "thin",
  spacing: "comfortable",
  buttonStyle: "solid",
  buttonSize: "md",
  motion: "moderate",
  iconStroke: 1.5,
  iconSize: 20,
  direction: "auto",
  surfaceTint: "blend",
  container: 1280,
  columns: 12,
};

export const THEME_STORAGE_KEY = "design-md-builder:state:v1";

export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function sanitizeFileBase(name: string): string {
  const cleaned = name
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .toLowerCase();
  return cleaned.length > 0 ? cleaned.slice(0, 60) : "design";
}

import type {
  ButtonSizeKey,
  ButtonStyleKey,
  ColorMode,
  ColorRole,
  ColorValues,
  DesignColors,
  DesignState,
  Direction,
  FontKey,
  GridColumns,
  IconSize,
  IconStroke,
  MotionKey,
  PaletteId,
  RadiusKey,
  ShadowKey,
  SpacingKey,
  TypeScaleKey,
  BorderKey,
  ContainerWidth,
} from "@/types/design";

/* -------------------------------------------------------------------------- */
/*  Fonts                                                                      */
/* -------------------------------------------------------------------------- */

type FontCategory = "sans" | "serif" | "mono";
type FontSubset = "arabic" | "latin" | "latin-ext";

export interface FontOption {
  key: FontKey;
  label: string;
  family: string;
  importName: string;
  cssVar: string;
  fallback: string;
  category: FontCategory;
  subsets: FontSubset[];
  weights: number[];
  webFallbacks: string[];
  supportsArabic: boolean;
}

export const FONTS: readonly FontOption[] = [
  {
    key: "inter",
    label: "Inter",
    family: "Inter",
    importName: "Inter",
    cssVar: "--font-inter",
    fallback: "system-ui, -apple-system, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
    supportsArabic: false,
  },
  {
    key: "poppins",
    label: "Poppins",
    family: "Poppins",
    importName: "Poppins",
    cssVar: "--font-poppins",
    fallback: "system-ui, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "Segoe UI", "sans-serif"],
    supportsArabic: false,
  },
  {
    key: "cairo",
    label: "Cairo",
    family: "Cairo",
    importName: "Cairo",
    cssVar: "--font-cairo",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    supportsArabic: true,
  },
  {
    key: "tajawal",
    label: "Tajawal",
    family: "Tajawal",
    importName: "Tajawal",
    cssVar: "--font-tajawal",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin"],
    weights: [400, 500, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    supportsArabic: true,
  },
  {
    key: "ibmPlexSansArabic",
    label: "IBM Plex Sans Arabic",
    family: "IBM Plex Sans Arabic",
    importName: "IBM_Plex_Sans_Arabic",
    cssVar: "--font-ibm-plex-sans-arabic",
    fallback: "Segoe UI, Tahoma, sans-serif",
    category: "sans",
    subsets: ["arabic", "latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Segoe UI", "Tahoma", "sans-serif"],
    supportsArabic: true,
  },
  {
    key: "spaceGrotesk",
    label: "Space Grotesk",
    family: "Space Grotesk",
    importName: "Space_Grotesk",
    cssVar: "--font-space-grotesk",
    fallback: "system-ui, Segoe UI, sans-serif",
    category: "sans",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["system-ui", "Segoe UI", "sans-serif"],
    supportsArabic: false,
  },
  {
    key: "playfairDisplay",
    label: "Playfair Display",
    family: "Playfair Display",
    importName: "Playfair_Display",
    cssVar: "--font-playfair-display",
    fallback: "Georgia, Times New Roman, serif",
    category: "serif",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["Georgia", "Times New Roman", "serif"],
    supportsArabic: false,
  },
  {
    key: "jetBrainsMono",
    label: "JetBrains Mono",
    family: "JetBrains Mono",
    importName: "JetBrains_Mono",
    cssVar: "--font-jetbrains-mono",
    fallback: "ui-monospace, SFMono-Regular, Menlo, monospace",
    category: "mono",
    subsets: ["latin", "latin-ext"],
    weights: [400, 500, 600, 700],
    webFallbacks: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
    supportsArabic: false,
  },
] as const;

export const FONT_KEYS: readonly FontKey[] = FONTS.map((font) => font.key);

export const FONT_BY_KEY: Record<FontKey, FontOption> = FONTS.reduce(
  (acc, font) => {
    acc[font.key] = font;
    return acc;
  },
  {} as Record<FontKey, FontOption>,
);

/** Full CSS font stack that references the next/font variable correctly. */
export function fontStack(key: FontKey): string {
  const font = FONT_BY_KEY[key];
  return `var(${font.cssVar}), ${font.webFallbacks.join(", ")}`;
}

/* -------------------------------------------------------------------------- */
/*  Type scale                                                                 */
/* -------------------------------------------------------------------------- */

export interface TypeScaleOption {
  key: TypeScaleKey;
  label: string;
  ratio: number;
  note: string;
}

export const TYPE_SCALES: readonly TypeScaleOption[] = [
  {
    key: "small",
    label: "صغير",
    ratio: 1.125,
    note: "هدوء وكثافة معلومات عالية",
  },
  {
    key: "medium",
    label: "متوسط",
    ratio: 1.25,
    note: "توازن بين القراءة والتميز",
  },
  {
    key: "large",
    label: "كبير",
    ratio: 1.333,
    note: "عناوين درامية ومساحة بصرية أوسع",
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
      { name: "regular", value: 400, usage: "نص أساسي" },
      { name: "medium", value: 500, usage: "تسميات وأزرار" },
      { name: "semibold", value: 600, usage: "عناوين فرعية" },
      { name: "bold", value: 700, usage: "عناوين رئيسية" },
    ],
    lineHeights: [
      { name: "tight", value: 1.15, usage: "عناوين كبيرة" },
      { name: "snug", value: 1.3, usage: "عناوين فرعية" },
      { name: "normal", value: 1.6, usage: "نص أساسي" },
    ],
    letterSpacing: [
      { name: "tight", value: "-0.01em", usage: "العناوين" },
      { name: "normal", value: "0", usage: "النص" },
      { name: "wide", value: "0.02em", usage: "الشارات والتسميات" },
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

export const COLOR_ROLE_LABELS: Record<ColorRole, string> = {
  primary: "أساسي",
  secondary: "ثانوي",
  accent: "تمييز",
  background: "الخلفية",
  surface: "السطح",
  text: "النص",
  success: "نجاح",
  warning: "تحذير",
  error: "خطأ",
};

export const COLOR_ROLE_DESCRIPTIONS: Record<ColorRole, string> = {
  primary: "الإجراء الرئيسي والعناصر المميزة",
  secondary: "الإجراء البديل والعناصر المساندة",
  accent: "لفت الانتباه والروابط",
  background: "خلفية الصفحة الكاملة",
  surface: "البطاقات والحقول واللوحات",
  text: "النص الأساسي والمحتوى",
  success: "تأكيد النجاح والاكتمال",
  warning: "التنبيه والتحذير",
  error: "الأخطاء والإجراءات التدميرية",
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
    name: "محيط",
    description: "أزرق هادئ وفيروزي، طابع مؤسسي نظيف.",
    light: {
      primary: "#2563eb",
      secondary: "#0ea5e9",
      accent: "#14b8a6",
      background: "#f8fafc",
      surface: "#ffffff",
      text: "#0f172a",
      success: "#16a34a",
      warning: "#d97706",
      error: "#dc2626",
    },
    dark: {
      primary: "#60a5fa",
      secondary: "#38bdf8",
      accent: "#2dd4bf",
      background: "#0b1220",
      surface: "#111c2e",
      text: "#e2e8f0",
      success: "#4ade80",
      warning: "#fbbf24",
      error: "#f87171",
    },
  },
  {
    id: "sunset",
    name: "غروب",
    description: "برتقالي دافئ ووردي، طاقة تسويقية.",
    light: {
      primary: "#ea580c",
      secondary: "#db2777",
      accent: "#7c3aed",
      background: "#fff7ed",
      surface: "#ffffff",
      text: "#1c1917",
      success: "#15803d",
      warning: "#b45309",
      error: "#b91c1c",
    },
    dark: {
      primary: "#fb923c",
      secondary: "#f472b6",
      accent: "#a78bfa",
      background: "#1a1010",
      surface: "#261616",
      text: "#f5ede7",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fca5a5",
    },
  },
  {
    id: "forest",
    name: "غابة",
    description: "أخضر طبيعي مع لمسة ليمونية، استدامة وثقة.",
    light: {
      primary: "#15803d",
      secondary: "#0f766e",
      accent: "#ca8a04",
      background: "#f6fbf6",
      surface: "#ffffff",
      text: "#0c1a12",
      success: "#16a34a",
      warning: "#ca8a04",
      error: "#dc2626",
    },
    dark: {
      primary: "#4ade80",
      secondary: "#2dd4bf",
      accent: "#facc15",
      background: "#08130d",
      surface: "#0f2118",
      text: "#dcefe2",
      success: "#86efac",
      warning: "#fde047",
      error: "#fca5a5",
    },
  },
  {
    id: "violet",
    name: "بنفسجي",
    description: "بنفسجي عميق حديث، منتجات تقنية وإبداعية.",
    light: {
      primary: "#7c3aed",
      secondary: "#c026d3",
      accent: "#0891b2",
      background: "#faf8ff",
      surface: "#ffffff",
      text: "#171123",
      success: "#15803d",
      warning: "#b45309",
      error: "#be123c",
    },
    dark: {
      primary: "#a78bfa",
      secondary: "#e879f9",
      accent: "#22d3ee",
      background: "#0d0a17",
      surface: "#171126",
      text: "#ece7f7",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fda4af",
    },
  },
  {
    id: "brutal",
    name: "صلب",
    description: "أسود وأصفر عالٍ التباين، نيو‑بروتاليزم.",
    light: {
      primary: "#111111",
      secondary: "#3f3f46",
      accent: "#ffd400",
      background: "#fffbeb",
      surface: "#ffffff",
      text: "#09090b",
      success: "#166534",
      warning: "#a16207",
      error: "#b91c1c",
    },
    dark: {
      primary: "#fafafa",
      secondary: "#d4d4d8",
      accent: "#ffd400",
      background: "#09090b",
      surface: "#18181b",
      text: "#fafafa",
      success: "#4ade80",
      warning: "#fde047",
      error: "#fca5a5",
    },
  },
  {
    id: "rose",
    name: "ورد",
    description: "وردي دافئ مع رمادي مزرق، هدوء راقٍ.",
    light: {
      primary: "#be123c",
      secondary: "#9d174d",
      accent: "#c2410c",
      background: "#fff5f6",
      surface: "#ffffff",
      text: "#1f1318",
      success: "#15803d",
      warning: "#b45309",
      error: "#9f1239",
    },
    dark: {
      primary: "#fb7185",
      secondary: "#f9a8d4",
      accent: "#fdba74",
      background: "#140b0e",
      surface: "#201216",
      text: "#f7e9ec",
      success: "#4ade80",
      warning: "#fcd34d",
      error: "#fda4af",
    },
  },
] as const;

export const PALETTE_BY_ID: Record<PaletteId, Palette> = PALETTES.reduce(
  (acc, palette) => {
    acc[palette.id] = palette;
    return acc;
  },
  {} as Record<PaletteId, Palette>,
);

export const DEFAULT_PALETTE_ID: PaletteId = "ocean";

export const COLOR_MODES: readonly { key: ColorMode; label: string }[] = [
  { key: "light", label: "فاتح" },
  { key: "dark", label: "داكن" },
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
    label: "سطح علوي",
    usage: "النوافذ المنبثقة والقوائم",
    mixTarget: "background",
    weight: 0.06,
  },
  {
    token: "elevated",
    label: "سطح مرتفع",
    usage: "أقسام الإعدادات والتبويبات النشطة",
    mixTarget: "text",
    weight: 0.025,
  },
  {
    token: "sunken",
    label: "سطح غائر",
    usage: "المناطق الخلفية للعناصر التفاعلية",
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
  { token: "hover", label: "تحويم", mixTarget: "text", weight: 0.06 },
  { token: "active", label: "ضغط", mixTarget: "text", weight: 0.14 },
  { token: "soft-tint", label: "صبغة ناعمة", mixTarget: "surface", weight: 0.86 },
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
    label: "بدون ظل",
    value: "none",
    description: "واجهة مسطحة تماما، الاعتماد على الحدود والمسافات",
  },
  {
    key: "soft",
    label: "ناعم",
    value: "0 2px 8px rgba(0, 0, 0, 0.06)",
    description: "فصل خفيف للسطح عن الخلفية",
  },
  {
    key: "medium",
    label: "متوسط",
    value: "0 6px 16px rgba(0, 0, 0, 0.12)",
    description: "بطاقات مرتفعة ونوافذ منبثقة",
  },
  {
    key: "sharp",
    label: "حاد",
    value: "0 10px 30px rgba(0, 0, 0, 0.25)",
    description: "تركيز درامي على العناصر العائمة",
  },
  {
    key: "solid",
    label: "صلب",
    value: "6px 6px 0 #000000",
    description: "ظل نيو‑بروتاليزم بدون تمويه",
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
  { key: "none", label: "بدون", value: "0px", px: 0 },
  { key: "small", label: "صغيرة", value: "4px", px: 4 },
  { key: "medium", label: "متوسطة", value: "8px", px: 8 },
  { key: "large", label: "كبيرة", value: "16px", px: 16 },
  { key: "full", label: "دائرية كاملة", value: "9999px", px: 9999 },
] as const;

export const RADIUS_BY_KEY: Record<RadiusKey, RadiusOption> = RADII.reduce(
  (acc, radius) => {
    acc[radius.key] = radius;
    return acc;
  },
  {} as Record<RadiusKey, RadiusOption>,
);

export function scaleRadius(radius: RadiusKey, factor: number): string {
  const { px } = RADIUS_BY_KEY[radius];
  if (px === 0 || px === 9999) return `${px}px`;
  return `${Math.max(0, Math.round(px * factor * 100) / 100)}px`;
}

export interface BorderOption {
  key: BorderKey;
  label: string;
  value: string;
  px: number;
}

export const BORDERS: readonly BorderOption[] = [
  { key: "none", label: "بدون", value: "0px", px: 0 },
  { key: "thin", label: "رفيعة", value: "1px", px: 1 },
  { key: "medium", label: "متوسطة", value: "2px", px: 2 },
  { key: "thick", label: "سميكة", value: "4px", px: 4 },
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
  SPACING_TOKENS.map((token, index) => ({ token: `${token}`, px: values[index] }));

export const SPACING_OPTIONS: readonly SpacingOption[] = [
  {
    key: "compact",
    label: "مضغوطة",
    description: "خطوات كثيفة: قفزة أسرع من 24 إلى 64",
    multiplier: 0.75,
    scale: buildSpacingScale([4, 6, 8, 12, 16, 24, 32, 64]),
  },
  {
    key: "comfortable",
    label: "مريحة",
    description: "الأساس الموصى به: تدرج ثابت من 4 إلى 64",
    multiplier: 1,
    scale: buildSpacingScale([4, 8, 12, 16, 24, 32, 48, 64]),
  },
  {
    key: "wide",
    label: "واسعة",
    description: "مساحة تنفس أوسع في الخطوات الوسطى",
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
  latinLabel: string;
  description: string;
}

export const BUTTON_STYLES: readonly ButtonStyleOption[] = [
  {
    key: "solid",
    label: "صلب",
    latinLabel: "Solid",
    description: "أعلى أولوية، إجراء واحد في كل سياق",
  },
  {
    key: "outline",
    label: "محدد",
    latinLabel: "Outline",
    description: "أولوية متوسطة بحد ظاهر",
  },
  {
    key: "ghost",
    label: "شفاف",
    latinLabel: "Ghost",
    description: "أولوية منخفضة بدون خلفية",
  },
  {
    key: "soft",
    label: "ناعم",
    latinLabel: "Soft",
    description: "خلفية خفيفة بتلوين دلالي",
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
  { key: "sm", label: "صغير", height: 32, paddingInline: 12, fontSize: 14, iconSize: 16 },
  { key: "md", label: "متوسط", height: 40, paddingInline: 16, fontSize: 16, iconSize: 20 },
  { key: "lg", label: "كبير", height: 48, paddingInline: 24, fontSize: 18, iconSize: 24 },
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
  latinName: string;
  description: string;
  properties: { name: string; value: string }[];
}

export function buildComponentSpecs(
  state: DesignState,
  shadowValue: string,
  borderValue: string,
): ComponentSpec[] {
  const radius = RADIUS_BY_KEY[state.radius].value;
  const button = BUTTON_SIZE_BY_KEY[state.buttonSize];
  const fieldRadius = scaleRadius(state.radius, 0.75);

  return [
    {
      name: "الزر",
      latinName: "Button",
      description: "المكوّن الأساسي للإجراءات. نمط واحد لكل سياق.",
      properties: [
        { name: "الأنماط", value: `${BUTTON_STYLES.find((s) => s.key === state.buttonStyle)?.latinLabel ?? "Solid"} (المعتمد) + Solid / Outline / Ghost / Soft` },
        { name: "الحجم المعتمد", value: `${button.label} (${button.key})` },
        { name: "أقل ارتفاع", value: `${button.height}px` },
        { name: "حشوة أفقية", value: `${button.paddingInline}px` },
        { name: "حجم الخط", value: `${button.fontSize}px` },
        { name: "حجم أيقونة الزر", value: `${button.iconSize}px` },
        { name: "هدف اللمس", value: "≥ 44×44px حول الزر في الواجهات اللمسية" },
        { name: "الحواف", value: radius },
        { name: "الحدود", value: borderValue },
        { name: "الظل", value: shadowValue },
        { name: "حالة التركيز", value: "outline بسمك 2px بلون primary مع إزاحة 2px" },
        { name: "حالة التعطيل", value: "opacity 0.5 مع cursor: not-allowed" },
      ],
    },
    {
      name: "حقل الإدخال",
      latinName: "Input",
      description: "حقل نصي بحالة تركيز واضحة وخطأ دلالي.",
      properties: [
        { name: "الارتفاع", value: `${button.height}px` },
        { name: "حشوة أفقية", value: `${button.paddingInline}px` },
        { name: "الخلفية", value: "var(--color-surface)" },
        { name: "الحدود", value: borderValue },
        { name: "الحواف", value: fieldRadius },
        { name: "النص التوضيحي", value: "var(--color-muted)" },
        { name: "حالة الخطأ", value: "border-color: var(--color-error)" },
      ],
    },
    {
      name: "البطاقة",
      latinName: "Card",
      description: "سطح محتوى مستقل مع حشوة متناسقة.",
      properties: [
        { name: "الخلفية", value: "var(--color-surface)" },
        { name: "الحواف", value: scaleRadius(state.radius, 1.5) },
        { name: "الحدود", value: borderValue },
        { name: "الظل", value: shadowValue },
        { name: "الحشوة", value: "var(--space-4) / var(--space-6)" },
      ],
    },
    {
      name: "الشارة",
      latinName: "Badge",
      description: "وسم قصير للتصنيف أو الحالة.",
      properties: [
        { name: "الحواف", value: "var(--radius-pill) — 9999px" },
        { name: "الحشوة", value: "2px 8px" },
        { name: "حجم الخط", value: "var(--text-xs)" },
        { name: "الوزن", value: "600" },
        { name: "المتغيرات", value: "primary / success / warning / error" },
      ],
    },
    {
      name: "النافذة المنبثقة",
      latinName: "Dialog",
      description: "طبقة عائمة تحتاج إدارة تركيز وإغلاق بـ Escape.",
      properties: [
        { name: "الحواف", value: scaleRadius(state.radius, 2) },
        { name: "الظل", value: state.shadow === "none" ? "0 10px 30px rgba(0,0,0,0.25) (الطبقات العائمة تحتاج ظلا دائما)" : shadowValue },
        { name: "الحدود", value: borderValue },
        { name: "الحشوة", value: "var(--space-6)" },
        { name: "غطاء الخلفية", value: "rgba(0, 0, 0, 0.5)" },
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
    label: "بدون",
    description: "نقل الحالة فوريا بدون أي حركة",
    duration: 0,
    ease: "linear",
    gsapEase: "none",
    reveal: false,
    stagger: 0,
    distance: 0,
  },
  {
    key: "subtle",
    label: "خفيفة",
    description: "حركة توضيحية هادئة لا تُلهي",
    duration: 150,
    ease: "cubic-bezier(0.2, 0, 0, 1)",
    gsapEase: "power1.out",
    reveal: true,
    stagger: 0.04,
    distance: 8,
  },
  {
    key: "moderate",
    label: "متوسطة",
    description: "إحساس واضح بالتغيير مع بقاء الأداء",
    duration: 300,
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    gsapEase: "power2.out",
    reveal: true,
    stagger: 0.08,
    distance: 16,
  },
  {
    key: "expressive",
    label: "معبّرة",
    description: "دخول مسرحي وعناصر تتجاوز موضعها قليلا",
    duration: 600,
    ease: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    gsapEase: "back.out(1.4)",
    reveal: true,
    stagger: 0.12,
    distance: 32,
  },
] as const;

export const MOTION_BY_KEY: Record<MotionKey, MotionOption> = MOTION_OPTIONS.reduce(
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

export const DIRECTIONS: readonly { key: Direction; label: string }[] = [
  { key: "rtl", label: "من اليمين إلى اليسار" },
  { key: "ltr", label: "من اليسار إلى اليمين" },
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

export const SECTIONS = [
  { id: "fonts", title: "الخطوط", description: "خط العناوين وخط النص ومقياس الأحجام" },
  { id: "colors", title: "الألوان", description: "الأدوار والباليتات والتباين" },
  { id: "shadows", title: "الظلال", description: "عمق السطوح والطبقات" },
  { id: "radii", title: "الحواف والإطارات", description: "استدارة الزوايا وسماكة الحدود" },
  { id: "spacing", title: "المسافات", description: "مقياس من 4 إلى 64 بكسل" },
  { id: "buttons", title: "الأزرار", description: "الأنماط والأحجام" },
  { id: "motion", title: "الحركة", description: "المدة والتسارع لكل مستوى" },
  { id: "icons", title: "الأيقونات", description: "سماكة الخط والحجم الافتراضي" },
  { id: "layout", title: "التخطيط", description: "الاتجاه والحاوية والشبكة" },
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
  projectName: "مشروعي",
  headlineFont: "cairo",
  bodyFont: "cairo",
  typeScale: "medium",
  colorMode: "light",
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
  direction: "rtl",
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

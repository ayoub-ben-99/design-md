import type { CSSProperties, Dispatch } from "react";
import type { Locale } from "@/lib/locale";

/**
 * One typeface for the whole site. A design has a single typographic voice:
 * the family is used for headings *and* body copy, and the list is grouped by
 * the scripts it can set rather than by "heading" versus "body" roles.
 */
export type FontKey =
  | "inter"
  | "poppins"
  | "dmSans"
  | "manrope"
  | "spaceGrotesk"
  | "outfit"
  | "playfairDisplay"
  | "lora"
  | "fraunces"
  | "jetBrainsMono"
  | "firaCode"
  | "cairo"
  | "tajawal"
  | "almarai"
  | "ibmPlexSansArabic"
  | "alexandria"
  | "notoKufiArabic"
  | "readexPro"
  | "notoSansSC";

export type TypeScaleKey = "small" | "medium" | "large";

export type ColorRole =
  | "primary"
  | "secondary"
  | "accent"
  | "background"
  | "surface"
  | "text"
  | "success"
  | "warning"
  | "error";

export type ColorMode = "light" | "dark";

export type ColorValues = Record<ColorRole, string>;

export type DesignColors = Record<ColorMode, ColorValues>;

export type PaletteId =
  | "ocean"
  | "sunset"
  | "forest"
  | "violet"
  | "brutal"
  | "rose"
  | "red"
  | "amber"
  | "cyan"
  | "magenta"
  | "lime"
  | "mono";

export type PaletteSelection = PaletteId | "custom";

export type ShadowKey = "none" | "soft" | "medium" | "sharp" | "solid";

export type RadiusKey = "none" | "small" | "medium" | "large" | "full";

export type BorderKey = "none" | "thin" | "medium" | "thick";

export type SpacingKey = "compact" | "comfortable" | "wide";

export type ButtonStyleKey = "solid" | "outline" | "ghost" | "soft";

export type ButtonSizeKey = "sm" | "md" | "lg";

export type MotionKey = "none" | "subtle" | "moderate" | "expressive";

export type IconStroke = 1 | 1.5 | 2;

export type IconSize = 16 | 20 | 24;

export type Direction = "rtl" | "ltr";
/** "auto" follows each reader's own language: RTL for Arabic, LTR otherwise. */
export type DirectionMode = Direction | "auto";

/**
 * Two surface modes, and only two:
 *
 * - `blend`  — the canvas and the cards carry the primary color: a red brand
 *              ships a slightly red page.
 * - `solid`  — the canvas and the cards are neutral greys (`#fff`, `#000`,
 *              `#333`, `#444`…). The primary appears only in actions.
 */
export type SurfaceTint = "blend" | "solid";

export type ContainerWidth = 1024 | 1280 | 1440;

export type GridColumns = 4 | 8 | 12;

export interface DesignState {
  /** Builder UI language. The generated design.md is always English. */
  locale: Locale;
  projectName: string;
  /** One family, used for headings *and* body copy. */
  font: FontKey;
  typeScale: TypeScaleKey;
  colorMode: ColorMode;
  paletteId: PaletteSelection;
  colors: DesignColors;
  shadow: ShadowKey;
  radius: RadiusKey;
  borderWidth: BorderKey;
  spacing: SpacingKey;
  buttonStyle: ButtonStyleKey;
  buttonSize: ButtonSizeKey;
  motion: MotionKey;
  iconStroke: IconStroke;
  iconSize: IconSize;
  direction: DirectionMode;
  surfaceTint: SurfaceTint;
  container: ContainerWidth;
  columns: GridColumns;
}

export type DesignAction =
  | { type: "setLocale"; value: Locale }
  | { type: "setProjectName"; value: string }
  | { type: "setFont"; value: FontKey }
  | { type: "setTypeScale"; value: TypeScaleKey }
  | { type: "setColorMode"; value: ColorMode }
  | { type: "applyPalette"; value: PaletteId }
  | { type: "setColor"; role: ColorRole; value: string }
  | { type: "setShadow"; value: ShadowKey }
  | { type: "setRadius"; value: RadiusKey }
  | { type: "setBorderWidth"; value: BorderKey }
  | { type: "setSpacing"; value: SpacingKey }
  | { type: "setButtonStyle"; value: ButtonStyleKey }
  | { type: "setButtonSize"; value: ButtonSizeKey }
  | { type: "setMotion"; value: MotionKey }
  | { type: "setIconStroke"; value: IconStroke }
  | { type: "setIconSize"; value: IconSize }
  | { type: "setDirection"; value: DirectionMode }
  | { type: "setSurfaceTint"; value: SurfaceTint }
  | { type: "setContainer"; value: ContainerWidth }
  | { type: "setColumns"; value: GridColumns }
  | { type: "hydrate"; state: DesignState }
  | { type: "reset" };

export type DesignDispatch = Dispatch<DesignAction>;

export type CssVars = Record<`--${string}`, string>;

export type CSSVariableStyle = CSSProperties &
  Record<`--${string}`, string | number>;

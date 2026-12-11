import type { CSSProperties, Dispatch } from "react";
import type { Locale } from "@/lib/locale";

export type FontKey =
  | "inter"
  | "poppins"
  | "cairo"
  | "tajawal"
  | "ibmPlexSansArabic"
  | "spaceGrotesk"
  | "playfairDisplay"
  | "jetBrainsMono";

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
  | "rose";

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

export type ContainerWidth = 1024 | 1280 | 1440;

export type GridColumns = 4 | 8 | 12;

export interface DesignState {
  /** Builder UI language. The generated design.md is always English. */
  locale: Locale;
  projectName: string;
  headlineFont: FontKey;
  bodyFont: FontKey;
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
  direction: Direction;
  container: ContainerWidth;
  columns: GridColumns;
}

export type DesignAction =
  | { type: "setLocale"; value: Locale }
  | { type: "setProjectName"; value: string }
  | { type: "setHeadlineFont"; value: FontKey }
  | { type: "setBodyFont"; value: FontKey }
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
  | { type: "setDirection"; value: Direction }
  | { type: "setContainer"; value: ContainerWidth }
  | { type: "setColumns"; value: GridColumns }
  | { type: "hydrate"; state: DesignState }
  | { type: "reset" };

export type DesignDispatch = Dispatch<DesignAction>;

export type CssVars = Record<`--${string}`, string>;

export type CSSVariableStyle = CSSProperties &
  Record<`--${string}`, string | number>;

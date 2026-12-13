import {
  BORDERS,
  BUTTON_SIZES,
  BUTTON_STYLES,
  COLOR_MODES,
  COLOR_ROLES,
  CONTAINER_WIDTHS,
  DEFAULT_STATE,
  DIRECTIONS,
  FONT_KEYS,
  GRID_COLUMNS,
  HEX_COLOR_PATTERN,
  ICON_SIZES,
  ICON_STROKES,
  MOTION_OPTIONS,
  PALETTES,
  PALETTE_BY_ID,
  RADII,
  SHADOWS,
  SPACING_OPTIONS,
  SURFACE_TINTS,
  TYPE_SCALES,
  buildColors,
} from "@/lib/presets";
import { activeMode } from "@/lib/theme";
import { isLocale } from "@/lib/locale";
import type {
  ColorModeChoice,
  ColorValues,
  DesignAction,
  DesignState,
} from "@/types/design";

interface KeyedOption<T extends string | number> {
  key: T;
}

function hasValue<T extends string | number>(
  options: readonly KeyedOption<T>[],
  value: unknown,
): value is T {
  return options.some((option) => option.key === value);
}

function isColorModeChoice(value: unknown): value is ColorModeChoice {
  return value === "light" || value === "dark" || value === "both";
}

function hasScalar<T extends string | number>(
  values: readonly T[],
  value: unknown,
): value is T {
  return values.some((item) => item === value);
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR_PATTERN.test(value);
}

export function sanitizeColors(value: unknown): ColorValues | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const result = {} as ColorValues;
  for (const role of COLOR_ROLES) {
    if (!isHexColor(record[role])) return null;
    result[role] = record[role].toLowerCase();
  }
  return result;
}

export function sanitizeState(value: unknown): DesignState | null {
  if (typeof value !== "object" || value === null) return null;
  const candidate = value as Record<string, unknown>;
  const colorsValue = candidate.colors;

  if (typeof colorsValue !== "object" || colorsValue === null) return null;
  const colorsRecord = colorsValue as Record<string, unknown>;
  const light = sanitizeColors(colorsRecord.light);
  const dark = sanitizeColors(colorsRecord.dark);
  if (!light || !dark) return null;

  const paletteId =
    typeof candidate.paletteId === "string" &&
    (candidate.paletteId === "custom" ||
      hasScalar(
        PALETTES.map((palette) => palette.id),
        candidate.paletteId,
      ))
      ? (candidate.paletteId as DesignState["paletteId"])
      : "custom";

  return {
    locale: isLocale(candidate.locale)
      ? candidate.locale
      : DEFAULT_STATE.locale,
    projectName:
      typeof candidate.projectName === "string"
        ? candidate.projectName.slice(0, 80)
        : DEFAULT_STATE.projectName,
    /*
     * Older saves stored headlineFont + bodyFont. Rather than silently reset a
     * returning visitor's typography, read the body face (the one used for
     * most of the page) and fall back to the heading face.
     */
    font: hasScalar(FONT_KEYS, candidate.font)
      ? candidate.font
      : hasScalar(FONT_KEYS, candidate.bodyFont)
        ? candidate.bodyFont
        : hasScalar(FONT_KEYS, candidate.headlineFont)
          ? candidate.headlineFont
          : DEFAULT_STATE.font,
    typeScale: hasValue(TYPE_SCALES, candidate.typeScale)
      ? candidate.typeScale
      : DEFAULT_STATE.typeScale,
    colorMode: isColorModeChoice(candidate.colorMode)
      ? candidate.colorMode
      : DEFAULT_STATE.colorMode,
    /* Older saves have no `resolvedMode`; derive it so a "both" design still
       opens on the half it last promised. */
    resolvedMode: hasValue(COLOR_MODES, candidate.resolvedMode)
      ? candidate.resolvedMode
      : hasValue(COLOR_MODES, candidate.colorMode)
        ? candidate.colorMode
        : "light",
    paletteId,
    colors: { light, dark },
    shadow: hasValue(SHADOWS, candidate.shadow)
      ? candidate.shadow
      : DEFAULT_STATE.shadow,
    radius: hasValue(RADII, candidate.radius)
      ? candidate.radius
      : DEFAULT_STATE.radius,
    borderWidth: hasValue(BORDERS, candidate.borderWidth)
      ? candidate.borderWidth
      : DEFAULT_STATE.borderWidth,
    spacing: hasValue(SPACING_OPTIONS, candidate.spacing)
      ? candidate.spacing
      : DEFAULT_STATE.spacing,
    buttonStyle: hasValue(BUTTON_STYLES, candidate.buttonStyle)
      ? candidate.buttonStyle
      : DEFAULT_STATE.buttonStyle,
    buttonSize: hasValue(BUTTON_SIZES, candidate.buttonSize)
      ? candidate.buttonSize
      : DEFAULT_STATE.buttonSize,
    motion: hasValue(MOTION_OPTIONS, candidate.motion)
      ? candidate.motion
      : DEFAULT_STATE.motion,
    iconStroke: hasScalar(ICON_STROKES, candidate.iconStroke)
      ? candidate.iconStroke
      : DEFAULT_STATE.iconStroke,
    iconSize: hasScalar(ICON_SIZES, candidate.iconSize)
      ? candidate.iconSize
      : DEFAULT_STATE.iconSize,
    direction: hasValue(DIRECTIONS, candidate.direction)
      ? candidate.direction
      : DEFAULT_STATE.direction,
    surfaceTint: hasValue(SURFACE_TINTS, candidate.surfaceTint)
      ? candidate.surfaceTint
      : DEFAULT_STATE.surfaceTint,
    container: hasScalar(CONTAINER_WIDTHS, candidate.container)
      ? candidate.container
      : DEFAULT_STATE.container,
    columns: hasScalar(GRID_COLUMNS, candidate.columns)
      ? candidate.columns
      : DEFAULT_STATE.columns,
  };
}

export function designReducer(
  state: DesignState,
  action: DesignAction,
): DesignState {
  switch (action.type) {
    case "setLocale":
      return { ...state, locale: action.value };

    case "setProjectName":
      return { ...state, projectName: action.value.slice(0, 80) };

    case "setFont":
      return { ...state, font: action.value };
    case "setTypeScale":
      return { ...state, typeScale: action.value };
    case "setColorMode":
      return {
        ...state,
        colorMode: action.value,
        /* Picking a single mode makes it the one on screen; picking "both"
           keeps whatever half is already showing. */
        resolvedMode: action.value === "both" ? state.resolvedMode : action.value,
      };
    case "setResolvedMode":
      /* Only a "both" design has two halves to switch between. */
      return state.colorMode === "both"
        ? { ...state, resolvedMode: action.value }
        : state;

    case "applyPalette": {
      const palette = PALETTE_BY_ID[action.value];
      if (!palette) return state;
      return {
        ...state,
        paletteId: action.value,
        colors: buildColors(action.value),
      };
    }

    case "setCustomPalette": {
      /*
       * Choosing "Custom" is a *mode* switch, not a colour change: the roles
       * below become the editor and the selection stops claiming to be one of
       * the named palettes. Values are left exactly as they are, so the reader
       * keeps the starting point they were looking at.
       */
      if (state.paletteId === "custom") return state;
      return { ...state, paletteId: "custom" };
    }

    case "setColor": {
      if (!isHexColor(action.value)) return state;
      /* Edit whichever half is on screen — under "both" that is resolvedMode. */
      const mode = activeMode(state);
      return {
        ...state,
        paletteId: "custom",
        colors: {
          ...state.colors,
          [mode]: {
            ...state.colors[mode],
            [action.role]: action.value.toLowerCase(),
          },
        },
      };
    }

    case "setShadow":
      return { ...state, shadow: action.value };
    case "setRadius":
      return { ...state, radius: action.value };
    case "setBorderWidth":
      return { ...state, borderWidth: action.value };
    case "setSpacing":
      return { ...state, spacing: action.value };
    case "setButtonStyle":
      return { ...state, buttonStyle: action.value };
    case "setButtonSize":
      return { ...state, buttonSize: action.value };
    case "setMotion":
      return { ...state, motion: action.value };
    case "setIconStroke":
      return { ...state, iconStroke: action.value };
    case "setIconSize":
      return { ...state, iconSize: action.value };
    case "setDirection":
      return { ...state, direction: action.value };
    case "setSurfaceTint":
      return { ...state, surfaceTint: action.value };
    case "setContainer":
      return { ...state, container: action.value };
    case "setColumns":
      return { ...state, columns: action.value };

    case "hydrate":
      return sanitizeState(action.state) ?? DEFAULT_STATE;

    case "reset":
      return DEFAULT_STATE;

    default:
      return state;
  }
}

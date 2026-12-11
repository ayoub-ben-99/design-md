export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface ContrastResult {
  ratio: number;
  rounded: number;
  passesAA: boolean;
  passesAALarge: boolean;
  passesAAA: boolean;
  foregroundLuminance: number;
  backgroundLuminance: number;
}

export const CONTRAST_THRESHOLD_AA = 4.5;
export const CONTRAST_THRESHOLD_AA_LARGE = 3;
export const CONTRAST_THRESHOLD_AAA = 7;

export function normalizeHex(input: string): string {
  const value = input.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(value)) return value;
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  if (/^[0-9a-f]{6}$/.test(value)) return `#${value}`;
  if (/^[0-9a-f]{3}$/.test(value)) {
    return `#${value[0]}${value[0]}${value[1]}${value[1]}${value[2]}${value[2]}`;
  }
  return "";
}

export function hexToRgb(hex: string): Rgb | null {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const clamp = (channel: number) =>
    Math.max(0, Math.min(255, Math.round(channel)))
      .toString(16)
      .padStart(2, "0");
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`.toLowerCase();
}

function srgbChannelToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** WCAG 2.1 relative luminance. */
export function relativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const r = srgbChannelToLinear(rgb.r);
  const g = srgbChannelToLinear(rgb.g);
  const b = srgbChannelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.1 contrast ratio, from 1 to 21. */
export function contrastRatio(foreground: string, background: string): number {
  const l1 = relativeLuminance(foreground);
  const l2 = relativeLuminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getContrastReport(
  foreground: string,
  background: string,
): ContrastResult {
  const ratio = contrastRatio(foreground, background);
  return {
    ratio,
    rounded: Math.round(ratio * 100) / 100,
    passesAA: ratio >= CONTRAST_THRESHOLD_AA,
    passesAALarge: ratio >= CONTRAST_THRESHOLD_AA_LARGE,
    passesAAA: ratio >= CONTRAST_THRESHOLD_AAA,
    foregroundLuminance: relativeLuminance(foreground),
    backgroundLuminance: relativeLuminance(background),
  };
}

export function mixHex(
  baseHex: string,
  targetHex: string,
  weight: number,
): string {
  const base = hexToRgb(baseHex);
  const target = hexToRgb(targetHex);
  if (!base || !target) return baseHex;
  const w = Math.max(0, Math.min(1, weight));
  return rgbToHex({
    r: base.r * (1 - w) + target.r * w,
    g: base.g * (1 - w) + target.g * w,
    b: base.b * (1 - w) + target.b * w,
  });
}

/** Picks the readable text color (near-black or near-white) for a background. */
export function readableTextColor(backgroundHex: string): string {
  const dark = "#0b0b0c";
  const light = "#ffffff";
  return contrastRatio(light, backgroundHex) >= contrastRatio(dark, backgroundHex)
    ? light
    : dark;
}

export function hexToRgba(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return `rgba(0, 0, 0, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

/** Converts a hex color to the "oklch()" string used by Tailwind v4 themes. */
export function hexToOklch(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "oklch(0 0 0)";
  const r = srgbChannelToLinear(rgb.r);
  const g = srgbChannelToLinear(rgb.g);
  const b = srgbChannelToLinear(rgb.b);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const chroma = Math.sqrt(a * a + bb * bb);
  let hue = (Math.atan2(bb, a) * 180) / Math.PI;
  if (hue < 0) hue += 360;

  const round = (value: number, digits: number) =>
    Number(value.toFixed(digits)).toString();

  if (chroma < 0.0005) {
    return `oklch(${round(lightness, 3)} 0 0)`;
  }

  return `oklch(${round(lightness, 3)} ${round(chroma, 3)} ${round(hue, 1)})`;
}

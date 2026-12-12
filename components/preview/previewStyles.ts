import type { CSSProperties } from "react";
import type { ButtonSizeKey, ButtonStyleKey } from "@/types/design";

/** Button visual styles resolved from the preview CSS variables. */
export const buttonStyleLookup: Record<ButtonStyleKey, CSSProperties> = {
  solid: {
    backgroundColor: "var(--color-primary)",
    color: "var(--color-on-primary)",
    borderColor: "transparent",
  },
  outline: {
    backgroundColor: "transparent",
    color: "var(--color-primary)",
    borderColor: "var(--color-primary)",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--color-primary)",
    borderColor: "transparent",
  },
  soft: {
    backgroundColor: "var(--color-primary-soft)",
    color: "var(--color-primary)",
    borderColor: "transparent",
  },
};

export const buttonSizeHeights: Record<ButtonSizeKey, number> = {
  sm: 32,
  md: 40,
  lg: 48,
};

export const cardSurface: CSSProperties = {
  backgroundColor: "var(--color-surface)",
  borderWidth: "var(--card-border-width)",
  borderStyle: "solid",
  borderColor: "var(--color-border)",
  borderRadius: "var(--radius-card)",
  boxShadow: "var(--shadow-card)",
  padding: "var(--space-4)",
};

export const inputSurface: CSSProperties = {
  backgroundColor: "var(--color-surface)",
  color: "var(--color-text)",
  borderWidth: "var(--border-width)",
  borderStyle: "solid",
  borderColor: "var(--color-border-strong)",
  borderRadius: "var(--radius-sm)",
  paddingBlock: "calc(var(--space-2) - 1px)",
  paddingInline: "var(--space-3)",
  fontSize: "var(--text-sm)",
  transition: "border-color var(--duration) var(--ease), box-shadow var(--duration) var(--ease)",
};

export const dialogSurface: CSSProperties = {
  backgroundColor: "var(--color-surface-overlay)",
  color: "var(--color-text)",
  borderWidth: "var(--border-width)",
  borderStyle: "solid",
  borderColor: "var(--color-border-strong)",
  borderRadius: "var(--radius-card)",
  boxShadow: "var(--shadow-dialog)",
  padding: "var(--space-6)",
};

export const badgeBase: CSSProperties = {
  borderRadius: "var(--radius-pill)",
  padding: "2px 10px",
  fontSize: "var(--text-xs)",
  fontWeight: 600,
  lineHeight: 1.6,
  display: "inline-flex",
  alignItems: "center",
  gap: "4px",
};

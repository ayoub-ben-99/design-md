"use client";

import type { ReactNode } from "react";
import { badgeBase } from "@/components/preview/previewStyles";

type PreviewBadgeTone = "primary" | "success" | "warning" | "error";

const TONE_VAR: Record<PreviewBadgeTone, string> = {
  primary: "var(--color-primary)",
  success: "var(--color-success)",
  warning: "var(--color-warning)",
  error: "var(--color-error)",
};

interface PreviewBadgeProps {
  children: ReactNode;
  tone?: PreviewBadgeTone;
}

/** Semantic badge sample rendered with the generated design tokens. */
export function PreviewBadge({ children, tone = "primary" }: PreviewBadgeProps) {
  const color = TONE_VAR[tone];
  return (
    <span
      style={{
        ...badgeBase,
        backgroundColor: `color-mix(in srgb, ${color} 14%, var(--color-surface))`,
        color,
      }}
    >
      {children}
    </span>
  );
}

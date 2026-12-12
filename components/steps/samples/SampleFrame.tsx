"use client";

import type { ReactNode } from "react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { resolveDirection } from "@/lib/theme";

/**
 * Bordered surface that every step sample sits on. It also defines the design
 * variables on the element itself, so a sample is self-contained and never
 * depends on being placed inside the live preview stage.
 */
export function SampleCanvas({ children }: { children: ReactNode }) {
  const { state, varsStyle } = useDesign();
  const { locale } = useI18n();

  return (
    <div
      dir={resolveDirection(state.direction, locale)}
      style={{
        ...varsStyle,
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
        fontFamily: "var(--font-body)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--app-radius-control)",
        padding: "var(--space-3)",
      }}
    >
      {children}
    </div>
  );
}

/** Muted inline token line shown under a sample, e.g. a CSS value. */
export function SampleToken({ value }: { value: string }) {
  return (
    <code
      dir="ltr"
      className="mt-2 block truncate font-mono text-[10px] text-muted"
    >
      {value}
    </code>
  );
}

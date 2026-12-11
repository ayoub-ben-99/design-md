"use client";

import type { ReactNode } from "react";
import { useDesign } from "@/context/DesignContext";

interface SampleFrameProps {
  /** Short caption above the sample, e.g. "In the product". */
  label: string;
  /** Optional monospace token shown on the trailing edge. */
  token?: string;
  children: ReactNode;
}

/**
 * Shared shell for the per-step result samples. Everything inside reads the
 * preview CSS variables, so a sample always shows the user's current choices.
 */
export function SampleFrame({ label, token, children }: SampleFrameProps) {
  return (
    <section aria-label={label} className="min-w-0">
      <header className="mb-2 flex items-baseline justify-between gap-3">
        <h3 className="text-[11px] font-bold uppercase tracking-wide text-app-muted">
          {label}
        </h3>
        {token ? (
          <code dir="ltr" className="shrink-0 font-mono text-[10px] text-app-muted">
            {token}
          </code>
        ) : null}
      </header>
      {children}
    </section>
  );
}

/**
 * Bordered surface that every sample sits on. It also defines the design
 * variables on the element itself, so samples are self-contained: they never
 * depend on being placed inside the live preview stage.
 */
export function SampleCanvas({ children }: { children: ReactNode }) {
  const { state, varsStyle } = useDesign();

  return (
    <div
      dir={state.direction}
      style={{
        ...varsStyle,
        backgroundColor: "var(--color-background)",
        color: "var(--color-text)",
        fontFamily: "var(--font-body)",
        border: "1px solid var(--app-border)",
        borderRadius: "var(--app-radius-panel)",
        padding: "var(--space-4)",
      }}
    >
      {children}
    </div>
  );
}

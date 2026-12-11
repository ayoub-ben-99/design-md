"use client";

import { useDesign } from "@/context/DesignContext";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { GUTTER_PX } from "@/lib/presets";

/** Input and grid samples that read the generated tokens directly. */
export function PreviewFields() {
  const { state } = useDesign();
  const c = usePreviewCopy();

  return (
    <>
      <section aria-label={c.inputAria} className="space-y-1.5">
        <label
          htmlFor="preview-email"
          className="block font-semibold"
          style={{ fontSize: "var(--text-xs)" }}
        >
          {c.email}
        </label>
        <input
          id="preview-email"
          type="email"
          placeholder={c.emailPlaceholder}
          style={{
            backgroundColor: "var(--color-surface)",
            color: "var(--color-text)",
            borderWidth: "var(--border-width)",
            borderStyle: "solid",
            borderColor: "var(--color-border-strong)",
            borderRadius: "var(--radius-sm)",
            paddingBlock: "calc(var(--space-2) - 1px)",
            paddingInline: "var(--space-3)",
            fontSize: "var(--text-sm)",
            transition:
              "border-color var(--duration) var(--ease), box-shadow var(--duration) var(--ease)",
          }}
          className="w-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        />
        <p style={{ color: "var(--color-muted)", fontSize: "var(--text-xs)" }}>
          {c.emailHint}
        </p>
      </section>

      <section aria-label={c.gridAria} className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <h4 style={{ fontSize: "var(--text-xs)", fontWeight: 600 }}>
            {c.gridLabel}
          </h4>
          <span
            style={{
              color: "var(--color-muted)",
              fontSize: "var(--text-xs)",
              fontFamily: "var(--font-mono, ui-monospace), monospace",
            }}
            dir="ltr"
          >
            {state.columns} × {GUTTER_PX}px
          </span>
        </div>
        <div
          aria-hidden="true"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${state.columns}, minmax(0, 1fr))`,
            gap: "calc(var(--gutter) / 2)",
          }}
        >
          {Array.from({ length: state.columns }).map((_, index) => (
            <span
              key={index}
              style={{
                height: 22,
                borderRadius: "var(--radius-xs)",
                backgroundColor: "var(--color-primary-soft)",
                borderWidth: "var(--border-width)",
                borderStyle: "solid",
                borderColor: "var(--color-border)",
              }}
            />
          ))}
        </div>
      </section>
    </>
  );
}

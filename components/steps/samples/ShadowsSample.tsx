"use client";

import { useDesign } from "@/context/DesignContext";
import { SHADOW_BY_KEY } from "@/lib/presets";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { SampleCanvas, SampleToken } from "@/components/steps/samples/SampleFrame";

/**
 * Result sample for the shadow step.
 *
 * A shadow is only legible against something: a card floating on its own canvas
 * with nothing behind it reads as a flat border, which is why the three
 * elevations are stacked here — raised, floating, and overlaying — so the
 * chosen depth can be compared at a glance instead of inferred. The `none`
 * option is a real answer, and it looks like one.
 */
export function ShadowsSample() {
  const { state } = useDesign();
  const c = usePreviewCopy();
  const shadow = SHADOW_BY_KEY[state.shadow];

  return (
    <SampleCanvas>
      <div className="flex flex-col gap-3">
        {[0, 1, 2].map((level) => (
          <div
            key={level}
            className="flex items-center gap-3 p-3"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "var(--card-border-width) solid var(--color-border)",
              borderRadius: "var(--radius-lg)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <span
              aria-hidden="true"
              className="block size-7 shrink-0"
              style={{
                backgroundColor:
                  level === 0 ? "var(--color-primary-soft)" : "var(--color-surface-sunken)",
                borderRadius: "var(--radius-sm)",
              }}
            />
            <span className="min-w-0 flex-1">
              <span
                className="block truncate text-[11px] font-semibold"
                style={{ color: "var(--color-text)" }}
              >
                {c.cardTitle}
              </span>
              <span
                className="mt-1 block h-1.5 w-2/3"
                style={{
                  backgroundColor: "var(--color-border-strong)",
                  borderRadius: "var(--radius-xs)",
                }}
              />
            </span>
          </div>
        ))}
      </div>

      <SampleToken value={`box-shadow: ${shadow.value};`} />
    </SampleCanvas>
  );
}

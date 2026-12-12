"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewDirection } from "@/hooks/usePreviewCopy";
import { SampleCanvas } from "@/components/steps/samples/SampleFrame";

/**
 * Result sample for the layout step: the container at its real width inside a
 * 1440 reference viewport, and the chosen column count, both drawn to scale.
 *
 * The container bar is centred with logical insets rather than a percentage
 * offset: `translateX(-50%)` is physical, so under RTL it shifted the bar the
 * wrong way and the "width" read from the wrong edge.
 */
export function LayoutSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const direction = usePreviewDirection();

  return (
    <SampleCanvas>
      <SampleCanvas>
        <div className="flex items-center gap-2">
          <span
            className="shrink-0 font-mono text-[10px] font-semibold"
            style={{ color: "var(--color-muted)" }}
          >
            {direction.toUpperCase()}
          </span>
          <div
            className="relative h-3 flex-1 overflow-hidden"
            style={{
              backgroundColor: "var(--color-surface-sunken)",
              borderRadius: "var(--radius-pill)",
            }}
          >
            {/* Centred with logical margins, so RTL and LTR both leave equal
                gutters on either side of the container. */}
            <span
              className="absolute inset-y-0"
              style={{
                insetInlineStart: 0,
                insetInlineEnd: 0,
                marginInline: "auto",
                width: `${(state.container / 1440) * 100}%`,
                maxWidth: "100%",
                backgroundColor: "var(--color-primary)",
                borderRadius: "var(--radius-pill)",
              }}
            />
          </div>
          <code
            dir="ltr"
            className="shrink-0 font-mono text-[10px]"
            style={{ color: "var(--color-muted)" }}
          >
            {state.container}px
          </code>
        </div>

        <div
          className="mt-3 grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${Math.min(state.columns, 12)}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: Math.min(state.columns, 12) }, (_, index) => (
            <span
              key={index}
              className="block h-10"
              style={{
                backgroundColor:
                  index === 0
                    ? "var(--color-primary)"
                    : "var(--color-primary-soft)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-sm)",
              }}
            />
          ))}
        </div>
        <p className="mt-2 text-[10px]" style={{ color: "var(--color-muted)" }}>
          {state.columns}-{t.sections.layout.columnUnit}
        </p>
      </SampleCanvas>
    </SampleCanvas>
  );
}

"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { BORDER_BY_KEY, RADIUS_BY_KEY } from "@/lib/presets";
import { buttonStyleLookup } from "@/components/preview/previewStyles";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

/** Result sample for the radii step: button, card and input at the real radii. */
export function RadiiSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const c = usePreviewCopy();
  const radius = RADIUS_BY_KEY[state.radius];
  const border = BORDER_BY_KEY[state.borderWidth];

  return (
    <SampleFrame
      label={t.steps.sampleRadii}
      token={`${radius.value} · ${border.value}`}
    >
      <SampleCanvas>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="inline-flex items-center justify-center px-3 py-2 text-xs font-semibold"
            style={{
              ...buttonStyleLookup[state.buttonStyle],
              borderRadius: "var(--radius-base)",
              borderWidth: "var(--border-width)",
              borderStyle: "solid",
            }}
          >
            {c.primary}
          </button>
          <span
            className="inline-flex items-center px-2 py-1 text-[11px] font-semibold"
            style={{
              backgroundColor: "var(--color-success-soft)",
              color: "var(--color-success)",
              borderRadius: "var(--radius-pill)",
            }}
          >
            {c.badgeNew}
          </span>
        </div>

        <div
          className="mt-3 p-3 text-[11px]"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "var(--card-border-width) solid var(--color-border)",
            borderRadius: "var(--radius-lg)",
            boxShadow: "var(--shadow-card)",
            color: "var(--color-text)",
          }}
        >
          {c.cardTitle}
          <div
            className="mt-2 w-full px-2 py-1.5"
            style={{
              backgroundColor: "var(--color-surface)",
              border: "var(--border-width) solid var(--color-border-strong)",
              borderRadius: "var(--radius-sm)",
              color: "var(--color-muted)",
              fontSize: "var(--text-xs)",
            }}
          >
            {c.emailPlaceholder}
          </div>
        </div>
      </SampleCanvas>
    </SampleFrame>
  );
}

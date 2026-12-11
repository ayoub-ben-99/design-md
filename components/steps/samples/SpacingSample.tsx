"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { SPACING_BY_KEY } from "@/lib/presets";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

/**
 * Result sample for the spacing step: the real scale as measured bars plus a
 * card whose padding is written with the chosen token.
 */
export function SpacingSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const spacing = SPACING_BY_KEY[state.spacing];
  const max = Math.max(...spacing.scale.map((step) => step.px));

  return (
    <SampleFrame label={t.steps.sampleSpacing} token={`${spacing.multiplier}×`}>
      <SampleCanvas>
        <ul className="flex items-end gap-1.5">
          {spacing.scale.map((step) => (
            <li key={step.token} className="min-w-0 flex-1 text-center">
              <span
                className="mx-auto block w-full"
                style={{
                  height: `${Math.max(4, (step.px / max) * 56)}px`,
                  backgroundColor: "var(--color-primary)",
                  opacity: 0.35 + (step.px / max) * 0.65,
                  borderRadius: "var(--radius-xs) var(--radius-xs) 0 0",
                }}
              />
              <span
                dir="ltr"
                className="mt-1 block font-mono text-[9px]"
                style={{ color: "var(--color-muted)" }}
              >
                {step.px}
              </span>
            </li>
          ))}
        </ul>

        <div
          className="mt-3 flex items-center justify-between gap-2 text-[11px] font-semibold"
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-base)",
            padding: "var(--space-2) var(--space-3)",
            color: "var(--color-text)",
          }}
        >
          <span>{t.steps.sampleSpacing}</span>
          <code dir="ltr" className="font-mono" style={{ color: "var(--color-muted)" }}>
            padding: var(--space-2) var(--space-3);
          </code>
        </div>
      </SampleCanvas>
    </SampleFrame>
  );
}

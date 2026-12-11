"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { SHADOW_BY_KEY } from "@/lib/presets";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

/**
 * Result sample for the shadow step: the same card drawn with the chosen
 * shadow, above the chosen background, so the depth is directly comparable.
 */
export function ShadowsSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const shadow = SHADOW_BY_KEY[state.shadow];

  return (
    <SampleFrame label={t.steps.sampleShadows} token={shadow.label}>
      <SampleCanvas>
        <div className="grid grid-cols-2 gap-3">
          {[0, 1].map((index) => (
            <div
              key={index}
              className="p-3"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "var(--card-border-width) solid var(--color-border)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <span
                className="block h-2 w-2/3"
                style={{
                  backgroundColor: "var(--color-primary)",
                  opacity: index === 0 ? 1 : 0.55,
                  borderRadius: "var(--radius-xs)",
                }}
              />
              <span
                className="mt-2 block h-1.5 w-full"
                style={{
                  backgroundColor: "var(--color-border-strong)",
                  borderRadius: "var(--radius-xs)",
                }}
              />
              <span
                className="mt-1.5 block h-1.5 w-3/4"
                style={{
                  backgroundColor: "var(--color-border)",
                  borderRadius: "var(--radius-xs)",
                }}
              />
            </div>
          ))}
        </div>
        <code
          dir="ltr"
          className="mt-3 block truncate font-mono text-[10px]"
          style={{ color: "var(--color-muted)" }}
        >
          box-shadow: {shadow.value};
        </code>
      </SampleCanvas>
    </SampleFrame>
  );
}

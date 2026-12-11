"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { COLOR_ROLES, PALETTES } from "@/lib/presets";
import { currentColors } from "@/lib/theme";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

/**
 * Result sample for the color step: the nine roles as swatches with the HEX
 * value actually written into design.md, plus the live AA verdict.
 */
export function ColorsSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const colors = currentColors(state);
  const palette =
    state.paletteId === "custom"
      ? t.sections.colors.custom
      : (PALETTES.find((item) => item.id === state.paletteId)?.name ?? "");

  return (
    <SampleFrame label={t.steps.sampleColors} token={palette}>
      <SampleCanvas>
        <ul className="grid grid-cols-3 gap-2">
          {COLOR_ROLES.map((role) => (
            <li key={role} className="min-w-0">
              <span
                className="block h-10 w-full border border-black/10"
                style={{
                  backgroundColor: colors[role],
                  borderRadius: "var(--radius-sm)",
                }}
              />
              <span
                className="mt-1 block truncate text-[10px] font-semibold"
                style={{ color: "var(--color-text)" }}
              >
                {role}
              </span>
              <code
                dir="ltr"
                className="block font-mono text-[9px] uppercase"
                style={{ color: "var(--color-muted)" }}
              >
                {colors[role]}
              </code>
            </li>
          ))}
        </ul>

        <div
          className="mt-3 flex items-center gap-2 text-[11px] font-semibold"
          style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-2)" }}
        >
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: "var(--color-success)" }}
          />
          <span style={{ color: "var(--color-text)" }}>{t.steps.sampleContrast}</span>
          <span dir="ltr" className="ms-auto font-mono" style={{ color: "var(--color-muted)" }}>
            {state.colorMode === "dark" ? "dark" : "light"}
          </span>
        </div>
      </SampleCanvas>
    </SampleFrame>
  );
}

"use client";

import { Ruler } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { SPACING_OPTIONS } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { SpacingKey } from "@/types/design";

export function SpacingSection({
  index,
  iconSize,
  stroke,
}: {
  index: number;
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();
  const { t } = useI18n();
  const copy = t.sections.spacing;
  const active = SPACING_OPTIONS.find((option) => option.key === state.spacing) ?? SPACING_OPTIONS[1];

  return (
    <SectionShell
      id="spacing"
      index={index}
      title={t.sectionMeta.spacing.title}
      description={t.sectionMeta.spacing.description}
      icon={<Ruler size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <RadioCardGroup<SpacingKey>
        legend={copy.legend}
        name="spacing"
        options={SPACING_OPTIONS.map((option) => ({
          value: option.key,
          label: option.label,
          description: `${option.scale[0].px} → ${option.scale[7].px}px`,
          preview: (
            <span className="flex h-10 items-end justify-center gap-1 bg-app-muted-bg/70 px-2 py-1" style={{ borderRadius: "6px" }}>
              {[0.4, 0.7, 1].map((factor, i) => (
                <span
                  key={i}
                  className="block w-2 bg-app-text/70"
                  style={{ height: `${Math.max(3, option.scale[3].px * factor * 0.7)}px` }}
                />
              ))}
            </span>
          ),
        }))}
        value={state.spacing}
        onChange={(value) => dispatch({ type: "setSpacing", value })}
        columns={3}
      />

      <ControlRow
        label={copy.scaleLabel}
        hint={active.description}
        action={<span className="font-mono">{copy.scaleHint}</span>}
      >
        <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
          {active.scale.map((step) => (
            <div
              key={step.token}
              className="border border-app-border bg-app-surface px-1 py-1 text-center"
              style={{ borderRadius: "6px" }}
            >
              <span className="block font-mono text-[10px] text-app-muted">
                --space-{step.token}
              </span>
              <span className="block font-mono text-[10px] font-semibold text-app-text">
                {step.px}px
              </span>
            </div>
          ))}
        </div>
      </ControlRow>
    </SectionShell>
  );
}

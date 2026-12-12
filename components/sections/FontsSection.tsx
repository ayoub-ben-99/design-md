"use client";

import { Type } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { FONTS, TYPE_SCALES, buildTypeSystem, formatPx } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { OptionList } from "@/components/ui/OptionList";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { FontKey } from "@/types/design";

const scaleOptions = TYPE_SCALES.map((scale) => ({
  value: scale.key,
  label: scale.label,
  meta: `${scale.ratio}×`,
  description: scale.note,
}));

/**
 * Font step. The families are listed as compact rows: each row shows the real
 * specimen in that face, so the sample itself explains the choice and no
 * decorative card is needed.
 */
export function FontsSection({
  iconSize,
  stroke,
}: {
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();
  const { t } = useI18n();
  const copy = t.sections.fonts;
  const type = buildTypeSystem(state.typeScale);

  const fontRows = () =>
    FONTS.map((font) => ({
      value: font.key,
      label: font.label,
      meta: font.supportsArabic ? copy.supportsArabic : copy.latinOnly,
      leading: (
        <span
          className="flex h-8 w-11 items-center justify-center rounded-[5px] border border-border bg-surface-secondary text-foreground"
          style={{
            fontFamily: `var(${font.cssVar}), ${font.webFallbacks.join(", ")}`,
            fontSize: 17,
            lineHeight: 1,
          }}
        >
          أبجد
        </span>
      ),
    }));

  return (
    <SectionShell
      id="fonts"
      title={t.sectionMeta.fonts.title}
      description={t.sectionMeta.fonts.description}
      icon={<Type size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label={copy.headlineLabel} hint={copy.headlineHint}>
        <OptionList<FontKey>
          legend={copy.headlineLegend}
          name="headlineFont"
          options={fontRows()}
          value={state.headlineFont}
          onChange={(value) => dispatch({ type: "setHeadlineFont", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow label={copy.bodyLabel} hint={copy.bodyHint}>
        <OptionList<FontKey>
          legend={copy.bodyLegend}
          name="bodyFont"
          options={fontRows()}
          value={state.bodyFont}
          onChange={(value) => dispatch({ type: "setBodyFont", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow
        label={copy.scaleLabel}
        hint={copy.scaleHint}
        action={<span className="font-mono">16 × {type.ratio}^n</span>}
      >
        <RadioCardGroup
          legend={copy.scaleLegend}
          name="typeScale"
          options={scaleOptions}
          value={state.typeScale}
          onChange={(value) => dispatch({ type: "setTypeScale", value })}
          columns={3}
        />
        <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
          {type.sizes.map((size) => (
            <div
              key={size.token}
              className="border border-border bg-surface-secondary/70 px-1 py-1 text-center"
              style={{ borderRadius: "6px" }}
            >
              <span className="block font-mono text-[10px] text-muted">
                {size.token}
              </span>
              <span className="block font-mono text-[10px] font-semibold text-foreground">
                {formatPx(size.px)}
              </span>
            </div>
          ))}
        </div>
      </ControlRow>
    </SectionShell>
  );
}

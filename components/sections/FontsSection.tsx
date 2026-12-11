"use client";

import { Type } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { FONTS, TYPE_SCALES, buildTypeSystem, formatPx } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { FontKey } from "@/types/design";

function fontCardOptions(
  state: { headlineFont: FontKey; bodyFont: FontKey },
  mode: "headline" | "body",
  labels: { adopted: string; supportsArabic: string; latinOnly: string },
) {
  return FONTS.map((font) => {
    const active = mode === "headline" ? state.headlineFont : state.bodyFont;
    return {
      value: font.key,
      label: font.label,
      meta: font.supportsArabic ? "AR" : "EN",
      preview: (
        <span
          aria-hidden="true"
          className="flex h-11 items-center justify-center border border-app-border bg-white text-app-text"
          style={{
            borderRadius: "6px",
            fontFamily: `var(${font.cssVar}), ${font.webFallbacks.join(", ")}`,
            fontSize: 20,
            lineHeight: 1,
          }}
        >
          أبجد Aa
        </span>
      ),
      description:
        active === font.key
          ? labels.adopted
          : font.supportsArabic
            ? labels.supportsArabic
            : labels.latinOnly,
    };
  });
}

const scaleOptions = TYPE_SCALES.map((scale) => ({
  value: scale.key,
  label: scale.label,
  meta: `${scale.ratio}×`,
  description: scale.note,
}));

export function FontsSection({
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
  const copy = t.sections.fonts;
  const type = buildTypeSystem(state.typeScale);
  const labels = {
    adopted: copy.adopted,
    supportsArabic: copy.supportsArabic,
    latinOnly: copy.latinOnly,
  };

  return (
    <SectionShell
      id="fonts"
      index={index}
      title={t.sectionMeta.fonts.title}
      description={t.sectionMeta.fonts.description}
      icon={<Type size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label={copy.headlineLabel} hint={copy.headlineHint}>
        <RadioCardGroup<FontKey>
          legend={copy.headlineLegend}
          name="headlineFont"
          options={fontCardOptions(state, "headline", labels)}
          value={state.headlineFont}
          onChange={(value) => dispatch({ type: "setHeadlineFont", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow label={copy.bodyLabel} hint={copy.bodyHint}>
        <RadioCardGroup<FontKey>
          legend={copy.bodyLegend}
          name="bodyFont"
          options={fontCardOptions(state, "body", labels)}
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
              className="border border-app-border bg-app-muted-bg/70 px-1 py-1 text-center"
              style={{ borderRadius: "6px" }}
            >
              <span className="block font-mono text-[10px] text-app-muted">
                {size.token}
              </span>
              <span className="block font-mono text-[10px] font-semibold text-app-text">
                {formatPx(size.px)}
              </span>
            </div>
          ))}
        </div>
      </ControlRow>
    </SectionShell>
  );
}

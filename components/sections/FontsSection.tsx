"use client";

import { Type } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { FONTS, TYPE_SCALES, buildTypeSystem, formatPx } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { FontKey } from "@/types/design";

function fontCardOptions(state: { headlineFont: FontKey; bodyFont: FontKey }, mode: "headline" | "body") {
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
          ? "المعتمد حاليا"
          : font.supportsArabic
            ? "يدعم العربية"
            : "لاتيني فقط",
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
  const type = buildTypeSystem(state.typeScale);

  return (
    <SectionShell
      id="fonts"
      index={index}
      title="الخطوط"
      description="خط مستقل للعناوين وخط للنص، ومقياس أحجام مشتق من نسبة ثابتة."
      icon={<Type size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label="خط العناوين" hint="يُستخدم في العناوين والأرقام الكبيرة.">
        <RadioCardGroup<FontKey>
          legend="اختر خط العناوين"
          name="headlineFont"
          options={fontCardOptions(state, "headline")}
          value={state.headlineFont}
          onChange={(value) => dispatch({ type: "setHeadlineFont", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow label="خط النص" hint="الأوضح للقراءة الطويلة، ويُفضّل أن يدعم العربية.">
        <RadioCardGroup<FontKey>
          legend="اختر خط النص"
          name="bodyFont"
          options={fontCardOptions(state, "body")}
          value={state.bodyFont}
          onChange={(value) => dispatch({ type: "setBodyFont", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow
        label="مقياس الأحجام"
        hint="الأساس 16px وكل درجة = النسبة × الدرجة السابقة."
        action={<span className="font-mono">16 × {type.ratio}^n</span>}
      >
        <RadioCardGroup
          legend="اختر مقياس أحجام الخط"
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

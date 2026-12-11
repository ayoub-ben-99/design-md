"use client";

import { MousePointerClick } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { BUTTON_SIZES, BUTTON_STYLES } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { ButtonSizeKey, ButtonStyleKey } from "@/types/design";

function styleClasses(style: ButtonStyleKey): string {
  switch (style) {
    case "solid":
      return "bg-app-primary text-app-on-primary border-transparent";
    case "outline":
      return "bg-transparent text-app-primary border-app-primary";
    case "ghost":
      return "bg-transparent text-app-primary border-transparent";
    case "soft":
      return "bg-app-primary-soft text-app-primary-ink border-transparent";
  }
}

export function ButtonsSection({
  index,
  iconSize,
  stroke,
}: {
  index: number;
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();

  return (
    <SectionShell
      id="buttons"
      index={index}
      title="الأزرار"
      description="أربعة أنماط دلالية وثلاثة أحجام، وقاعدة: إجراء أساسي واحد لكل سياق."
      icon={
        <MousePointerClick size={iconSize} strokeWidth={stroke} aria-hidden="true" />
      }
    >
      <ControlRow label="نمط الأزرار">
        <RadioCardGroup<ButtonStyleKey>
          legend="اختر نمط الأزرار"
          name="buttonStyle"
          options={BUTTON_STYLES.map((style) => ({
            value: style.key,
            label: style.label,
            description: style.latinLabel,
            preview: (
              <span className="flex h-10 items-center justify-center">
                <span
                  className={`inline-flex h-7 items-center justify-center px-3 text-[11px] font-semibold ${styleClasses(style.key)}`}
                  style={{ borderRadius: "var(--app-radius-control)" }}
                >
                  زر
                </span>
              </span>
            ),
          }))}
          value={state.buttonStyle}
          onChange={(value) => dispatch({ type: "setButtonStyle", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow label="حجم الأزرار" hint="الأحجام ترتبط بهدف لمس لا يقل عن 32px.">
        <RadioCardGroup<ButtonSizeKey>
          legend="اختر حجم الأزرار"
          name="buttonSize"
          options={BUTTON_SIZES.map((size) => ({
            value: size.key,
            label: size.label,
            description: `${size.height}px`,
            preview: (
              <span className="flex h-12 items-center justify-center">
                <span
                  className={`inline-flex items-center justify-center px-3 text-[11px] font-semibold ${styleClasses(state.buttonStyle)}`}
                  style={{
                    height: `${Math.min(size.height, 40)}px`,
                    borderRadius: "var(--app-radius-control)",
                  }}
                >
                  زر
                </span>
              </span>
            ),
          }))}
          value={state.buttonSize}
          onChange={(value) => dispatch({ type: "setButtonSize", value })}
          columns={3}
        />
      </ControlRow>
    </SectionShell>
  );
}

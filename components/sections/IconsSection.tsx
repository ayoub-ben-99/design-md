"use client";

import {
  Layers,
  LayoutGrid,
  Palette,
  Ruler,
  Shapes,
  Type,
  Zap,
} from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { ICON_SIZES, ICON_STROKES } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { IconSize, IconStroke } from "@/types/design";

const SAMPLE_ICONS = [
  { name: "Type", Icon: Type },
  { name: "Palette", Icon: Palette },
  { name: "Layers", Icon: Layers },
  { name: "Ruler", Icon: Ruler },
  { name: "Zap", Icon: Zap },
  { name: "LayoutGrid", Icon: LayoutGrid },
] as const;

export function IconsSection({
  iconSize,
  stroke,
}: {
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();
  const { t } = useI18n();
  const copy = t.sections.icons;

  return (
    <SectionShell
      id="icons"
      title={t.sectionMeta.icons.title}
      description={t.sectionMeta.icons.description}
      icon={<Shapes size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label={copy.strokeLabel}>
        <RadioCardGroup<IconStroke>
          legend={copy.strokeLegend}
          name="iconStroke"
          options={ICON_STROKES.map((value) => ({
            value,
            label: String(value),
            preview: (
              <span className="flex h-10 items-center justify-center text-foreground">
                <Shapes size={24} strokeWidth={value} aria-hidden="true" />
              </span>
            ),
          }))}
          value={state.iconStroke}
          onChange={(value) => dispatch({ type: "setIconStroke", value })}
          columns={3}
        />
      </ControlRow>

      <ControlRow label={copy.sizeLabel}>
        <RadioCardGroup<IconSize>
          legend={copy.sizeLegend}
          name="iconSize"
          options={ICON_SIZES.map((value) => ({
            value,
            label: `${value}px`,
            preview: (
              <span className="flex h-10 items-center justify-center text-foreground">
                <Shapes size={value} strokeWidth={state.iconStroke} aria-hidden="true" />
              </span>
            ),
          }))}
          value={state.iconSize}
          onChange={(value) => dispatch({ type: "setIconSize", value })}
          columns={3}
        />
      </ControlRow>

      <div
        className="grid grid-cols-3 gap-2 border border-border bg-surface-secondary/60 p-2.5"
        style={{ borderRadius: "var(--app-radius-control)" }}
      >
        {SAMPLE_ICONS.map(({ name, Icon }) => (
          <div key={name} className="flex flex-col items-center gap-1 py-1">
            <Icon
              size={state.iconSize}
              strokeWidth={state.iconStroke}
              className="text-foreground"
              aria-hidden="true"
            />
            <span className="font-mono text-[11.5px] text-muted" dir="ltr">
              {name}
            </span>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}

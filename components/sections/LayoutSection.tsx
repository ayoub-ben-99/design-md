"use client";

import { LayoutGrid } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { CONTAINER_WIDTHS, DIRECTIONS, GRID_COLUMNS } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { ContainerWidth, Direction, GridColumns } from "@/types/design";

export function LayoutSection({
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
  const copy = t.sections.layout;

  return (
    <SectionShell
      id="layout"
      index={index}
      title={t.sectionMeta.layout.title}
      description={t.sectionMeta.layout.description}
      icon={<LayoutGrid size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label={copy.directionLabel}>
        <RadioCardGroup<Direction>
          legend={copy.directionLegend}
          name="direction"
          options={DIRECTIONS.map((direction) => ({
            value: direction.key,
            label: direction.key.toUpperCase(),
            description:
              direction.key === "rtl" ? copy.rtlHint : copy.ltrHint,
          }))}
          value={state.direction}
          onChange={(value) => dispatch({ type: "setDirection", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow label={copy.containerLabel}>
        <RadioCardGroup<ContainerWidth>
          legend={copy.containerLegend}
          name="container"
          options={CONTAINER_WIDTHS.map((width) => ({
            value: width,
            label: `${width}px`,
            preview: (
              <span className="flex h-8 items-center justify-center bg-app-muted-bg/70" style={{ borderRadius: "6px" }}>
                <span
                  className="block h-4 border-x border-app-text/50 bg-app-surface"
                  style={{ width: `${(width / 1440) * 72}%` }}
                />
              </span>
            ),
          }))}
          value={state.container}
          onChange={(value) => dispatch({ type: "setContainer", value })}
          columns={3}
        />
      </ControlRow>

      <ControlRow label={copy.columnsLabel}>
        <RadioCardGroup<GridColumns>
          legend={copy.columnsLegend}
          name="columns"
          options={GRID_COLUMNS.map((columns) => ({
            value: columns,
            label: `${columns} ${copy.columnUnit}`,
            preview: (
              <span className="flex h-8 items-center gap-0.5 bg-app-muted-bg/70 px-1.5" style={{ borderRadius: "6px" }}>
                {Array.from({ length: columns }).map((_, i) => (
                  <span key={i} className="block h-4 flex-1 bg-app-text/25" />
                ))}
              </span>
            ),
          }))}
          value={state.columns}
          onChange={(value) => dispatch({ type: "setColumns", value })}
          columns={3}
        />
      </ControlRow>
    </SectionShell>
  );
}

"use client";

import { Square } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { BORDERS, RADII } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { BorderKey, RadiusKey } from "@/types/design";

export function RadiiSection({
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
      id="radii"
      index={index}
      title="الحواف والإطارات"
      description="سلم حواف واحد لكل الأسطح، وسماكة إطار موحدة للحدود المرئية."
      icon={<Square size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label="استدارة الحواف">
        <RadioCardGroup<RadiusKey>
          legend="اختر استدارة الحواف"
          name="radius"
          options={RADII.map((radius) => ({
            value: radius.key,
            label: radius.label,
            description: radius.value,
            preview: (
              <span className="flex h-10 items-center justify-center">
                <span
                  className="block h-6 w-12 border-2 border-app-text/70 bg-app-muted-bg"
                  style={{ borderRadius: radius.value }}
                />
              </span>
            ),
          }))}
          value={state.radius}
          onChange={(value) => dispatch({ type: "setRadius", value })}
          columns={3}
        />
      </ControlRow>

      <ControlRow label="سماكة الإطار" hint="تُستخدم للحدود والمحددات وحالات التركيز.">
        <RadioCardGroup<BorderKey>
          legend="اختر سماكة الإطار"
          name="borderWidth"
          options={BORDERS.map((border) => ({
            value: border.key,
            label: border.label,
            description: border.value,
            preview: (
              <span className="flex h-10 items-center justify-center">
                <span
                  className="block h-7 w-12 bg-app-surface"
                  style={{
                    borderStyle: border.px === 0 ? "dashed" : "solid",
                    borderWidth: border.px === 0 ? "1px" : `${border.px}px`,
                    borderColor:
                      border.px === 0 ? "var(--app-border-strong)" : "var(--app-text)",
                    borderRadius: "6px",
                  }}
                />
              </span>
            ),
          }))}
          value={state.borderWidth}
          onChange={(value) => dispatch({ type: "setBorderWidth", value })}
          columns={2}
        />
      </ControlRow>
    </SectionShell>
  );
}

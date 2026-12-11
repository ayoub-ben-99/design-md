"use client";

import { Layers } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { RADIUS_BY_KEY, SHADOWS } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { ShadowKey } from "@/types/design";

export function ShadowsSection({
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
  const copy = t.sections.shadows;
  const radius = RADIUS_BY_KEY[state.radius].value;

  return (
    <SectionShell
      id="shadows"
      index={index}
      title={t.sectionMeta.shadows.title}
      description={t.sectionMeta.shadows.description}
      icon={<Layers size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <RadioCardGroup<ShadowKey>
        legend={copy.legend}
        name="shadow"
        options={SHADOWS.map((shadow) => ({
          value: shadow.key,
          label: shadow.label,
          preview: (
            <span className="flex h-12 items-center justify-center bg-app-muted-bg">
              <span
                className="block h-7 w-14 border border-app-border bg-white"
                style={{
                  borderRadius: radius === "9999px" ? "12px" : radius,
                  boxShadow: shadow.value === "none" ? "none" : shadow.value,
                }}
              />
            </span>
          ),
          description: shadow.value === "none" ? copy.token : undefined,
        }))}
        value={state.shadow}
        onChange={(value) => dispatch({ type: "setShadow", value })}
        columns={2}
        previewClassName="rounded-md"
      />

      <div className="border border-app-border bg-app-muted-bg/60 px-3 py-2 font-mono text-[11px] leading-relaxed text-app-text" style={{ borderRadius: "var(--app-radius-control)" }} dir="ltr">
        <span className="text-app-muted">{copy.token}</span>{" "}
        {SHADOWS.find((shadow) => shadow.key === state.shadow)?.value}
      </div>
    </SectionShell>
  );
}

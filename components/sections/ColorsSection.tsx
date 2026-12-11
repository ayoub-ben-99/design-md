"use client";

import { Check, Palette, X } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import {
  COLOR_MODES,
  COLOR_ROLES,
  COLOR_ROLE_DESCRIPTIONS,
  COLOR_ROLE_LABELS,
  PALETTES,
} from "@/lib/presets";
import { buildContrastPairs, currentColors } from "@/lib/theme";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { ColorField } from "@/components/ui/ColorField";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { PaletteId } from "@/types/design";

export function ColorsSection({
  index,
  iconSize,
  stroke,
}: {
  index: number;
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();
  const colors = currentColors(state);
  const contrastPairs = buildContrastPairs(colors);
  const failing = contrastPairs.filter((pair) => !pair.report.passesAA).length;

  return (
    <SectionShell
      id="colors"
      index={index}
      title="الألوان"
      description="تسعة أدوار دلالية، ست باليتات، تعديل HEX، وتحقق تباين WCAG مباشر."
      icon={<Palette size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label="الباليتة" hint="اختيار باليتة جاهزة يستبدل قيم كل الأدوار في الوضعين.">
        <RadioCardGroup<PaletteId | "custom">
          legend="اختر باليتة الألوان"
          name="palette"
          options={[
            ...PALETTES.map((palette) => ({
              value: palette.id,
              label: palette.name,
              meta: palette.id,
              preview: (
                <span className="flex h-8 overflow-hidden rounded-[5px] border border-black/10">
                  {[
                    palette[state.colorMode].primary,
                    palette[state.colorMode].secondary,
                    palette[state.colorMode].accent,
                    palette[state.colorMode].background,
                    palette[state.colorMode].surface,
                  ].map((color, i) => (
                    <span key={i} className="block flex-1" style={{ backgroundColor: color }} />
                  ))}
                </span>
              ),
            })),
            {
              value: "custom",
              label: "مخصصة",
              meta: "hex",
              preview: (
                <span
                  className="flex h-8 items-center justify-center rounded-[5px] border border-black/10 font-mono text-[9px] text-white"
                  style={{
                    background:
                      "linear-gradient(90deg, #2563eb, #14b8a6, #f59e0b, #ef4444)",
                  }}
                >
                  HEX
                </span>
              ),
            },
          ]}
          value={state.paletteId}
          onChange={(value) => {
            if (value !== "custom") dispatch({ type: "applyPalette", value });
          }}
          columns={2}
        />
      </ControlRow>

      <ControlRow label="وضع الألوان" hint="يستبدل قيم الأدوار بين النسختين الفاتحة والداكنة.">
        <RadioCardGroup
          legend="اختر وضع الألوان"
          name="colorMode"
          options={COLOR_MODES.map((mode) => ({
            value: mode.key,
            label: mode.label,
            description: mode.key === "light" ? "خلفية فاتحة" : "خلفية داكنة",
            preview: (
              <span
                className="flex h-8 items-center gap-1 rounded-[5px] border border-black/10 p-1.5"
                style={{
                  backgroundColor: state.colors[mode.key].background,
                }}
              >
                <span
                  className="block h-3 w-3 rounded-full"
                  style={{ backgroundColor: state.colors[mode.key].primary }}
                />
                <span
                  className="block h-4 flex-1 rounded-[3px]"
                  style={{ backgroundColor: state.colors[mode.key].surface }}
                />
              </span>
            ),
          }))}
          value={state.colorMode}
          onChange={(value) => dispatch({ type: "setColorMode", value })}
          columns={2}
        />
      </ControlRow>

      <div>
        <p className="mb-2 flex items-center justify-between text-xs font-semibold text-app-text">
          <span>قيم الأدوار (HEX)</span>
          <span className="text-[10px] font-normal text-app-muted">
            الوضع {state.colorMode === "light" ? "الفاتح" : "الداكن"}
          </span>
        </p>
        <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">
          {COLOR_ROLES.map((role) => (
            <ColorField
              key={role}
              label={COLOR_ROLE_LABELS[role]}
              description={COLOR_ROLE_DESCRIPTIONS[role]}
              value={colors[role]}
              onChange={(value) => dispatch({ type: "setColor", role, value })}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-app-text">التباين (WCAG 2.1)</p>
          <span
            className={
              failing === 0
                ? "text-[11px] font-semibold text-app-success"
                : "text-[11px] font-semibold text-app-error"
            }
          >
            {failing === 0 ? "كل الأزواج تجتاز AA" : `${failing} أزواج تحتاج مراجعة`}
          </span>
        </div>
        <ul
          className="divide-y divide-app-border border border-app-border"
          style={{ borderRadius: "var(--app-radius-control)" }}
        >
          {contrastPairs.map((pair) => (
            <li
              key={pair.id}
              className="flex items-center justify-between gap-2 px-2.5 py-1.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-7 shrink-0 items-center justify-center rounded-full border border-black/10 text-[9px] font-bold"
                  style={{ backgroundColor: pair.background, color: pair.foreground }}
                >
                  Aa
                </span>
                <span className="truncate text-[11px] text-app-text">{pair.label}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="font-mono text-[11px] font-semibold text-app-text">
                  {pair.report.rounded.toFixed(2)}
                </span>
                <span
                  className={
                    pair.report.passesAA ? "text-app-success" : "text-app-error"
                  }
                  title={
                    pair.report.passesAA
                      ? `يجتاز AA (المطلوب ${pair.required}:1)`
                      : `لا يجتاز AA (المطلوب ${pair.required}:1)`
                  }
                >
                  {pair.report.passesAA ? (
                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <X size={15} strokeWidth={2.5} aria-hidden="true" />
                  )}
                </span>
                <span className="sr-only">
                  {pair.report.passesAA ? "يجتاز" : "لا يجتاز"} معيار AA
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}

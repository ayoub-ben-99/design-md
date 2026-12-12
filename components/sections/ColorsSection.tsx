"use client";

import { Check, Palette, X } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import {
  COLOR_ROLES,
  COLOR_ROLE_LABELS,
  PALETTES,
  SURFACE_TINTS,
} from "@/lib/presets";
import { buildContrastPairs, currentColors, tintedColors } from "@/lib/theme";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { ColorRoleField } from "@/components/ui/ColorRoleField";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { ColorMode, PaletteId, SurfaceTint } from "@/types/design";

/**
 * Palettes, split into the two kinds a design system actually ships: brand
 * hues, where the primary is saturated, and neutrals, where hierarchy carries
 * the design and color is decorative.
 */
const BRAND_PALETTES = PALETTES.filter((palette) => palette.id !== "mono");
const NEUTRAL_PALETTES = PALETTES.filter((palette) => palette.id === "mono");

export function ColorsSection({
  iconSize,
  stroke,
}: {
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();
  const { t } = useI18n();
  const copy = t.sections.colors;
  const colors = currentColors(state);
  const painted = tintedColors(state);
  const contrastPairs = buildContrastPairs(colors);
  const failing = contrastPairs.filter((pair) => !pair.report.passesAA).length;

  const paletteCard = (palette: (typeof PALETTES)[number]) => ({
    value: palette.id as PaletteId | "custom",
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
          <span
            key={i}
            className="block flex-1"
            style={{ backgroundColor: color }}
          />
        ))}
      </span>
    ),
  });

  /*
   * The preview paints the real surfaces for that mode, so the choice is
   * judged on colour rather than on a label: "blend" shows the tinted canvas
   * with the primary beside it, "solid" shows the neutral siblings.
   */
  const tintPreview = (tint: SurfaceTint) => {
    const blended = tint === "blend";
    return (
      <span
        className="flex h-8 items-center justify-center gap-1 rounded-[6px] border border-black/10 p-1"
        style={{
          backgroundColor: blended ? painted.background : colors.background,
        }}
      >
        <span
          className="block h-4 flex-1 rounded-[3px] border border-black/5"
          style={{
            backgroundColor: blended ? painted.surface : colors.surface,
          }}
        />
        <span
          className="block h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: colors.primary }}
        />
      </span>
    );
  };

  return (
    <SectionShell
      id="colors"
      title={t.sectionMeta.colors.title}
      description={t.sectionMeta.colors.description}
      icon={<Palette size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label={copy.paletteLabel} hint={copy.paletteHint}>
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
            {copy.paletteFilterBrand}
          </p>
          <RadioCardGroup<PaletteId | "custom">
            legend={copy.paletteLegend}
            name="palette"
            options={[
              ...BRAND_PALETTES.map(paletteCard),
              {
                value: "custom" as const,
                label: copy.custom,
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
            columns={3}
          />
          <p className="pt-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
            {copy.paletteFilterNeutral}
          </p>
          <RadioCardGroup<PaletteId | "custom">
            legend={copy.paletteLegend}
            name="palette-neutral"
            options={NEUTRAL_PALETTES.map(paletteCard)}
            value={state.paletteId}
            onChange={(value) => {
              if (value !== "custom") dispatch({ type: "applyPalette", value });
            }}
            columns={3}
          />
        </div>
      </ControlRow>

      <ControlRow label={copy.tintLabel} hint={copy.tintHint}>
        <RadioCardGroup<SurfaceTint>
          legend={copy.tintLegend}
          name="surfaceTint"
          options={SURFACE_TINTS.map((tint) => ({
            value: tint.key,
            label: tint.key === "blend" ? copy.tintBlend : copy.tintSolid,
            description:
              tint.key === "blend" ? copy.tintBlendHint : copy.tintSolidHint,
            preview: tintPreview(tint.key),
          }))}
          value={state.surfaceTint}
          onChange={(value) => dispatch({ type: "setSurfaceTint", value })}
          columns={2}
        />
      </ControlRow>

      <ControlRow label={copy.modeLabel} hint={copy.modeHint}>
        <RadioCardGroup<ColorMode>
          legend={copy.modeLegend}
          name="colorMode"
          options={(["light", "dark"] as const).map((mode) => ({
            value: mode,
            label: mode === "light" ? copy.light : copy.dark,
            description: mode === "light" ? copy.lightHint : copy.darkHint,
            preview: (
              <span
                className="flex h-8 items-center gap-1 rounded-[5px] border border-black/10 p-1.5"
                style={{ backgroundColor: state.colors[mode].background }}
              >
                <span
                  className="block h-3 w-3 rounded-full"
                  style={{ backgroundColor: state.colors[mode].primary }}
                />
                <span
                  className="block h-4 flex-1 rounded-[3px]"
                  style={{ backgroundColor: state.colors[mode].surface }}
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
        <p className="mb-1 flex items-center justify-between text-xs font-semibold text-foreground">
          <span>{copy.rolesLabel}</span>
          <span className="text-[10px] font-normal text-muted">
            {interpolate(copy.rolesMode, {
              mode: state.colorMode === "light" ? copy.light : copy.dark,
            })}
          </span>
        </p>
        <p className="mb-2 text-[11px] leading-relaxed text-muted">
          {copy.colorPickerHint}
        </p>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {COLOR_ROLES.map((role) => (
            <ColorRoleField
              key={role}
              label={COLOR_ROLE_LABELS[role]}
              value={colors[role]}
              onChange={(value) => dispatch({ type: "setColor", role, value })}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-foreground">
            {copy.contrastLabel}
          </p>
          <span
            className={cn(
              "text-[11px] font-semibold",
              failing === 0 ? "text-success" : "text-danger",
            )}
          >
            {failing === 0
              ? copy.contrastAllPass
              : interpolate(copy.contrastFailing, { count: failing })}
          </span>
        </div>
        <ul
          className="divide-y divide-border border border-border"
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
                  style={{
                    backgroundColor: pair.background,
                    color: pair.foreground,
                  }}
                >
                  Aa
                </span>
                <span className="truncate text-[11px] text-foreground">
                  {copy.pairs[pair.id]}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="font-mono text-[11px] font-semibold text-foreground">
                  {pair.report.rounded.toFixed(2)}
                </span>
                <span
                  className={
                    pair.report.passesAA ? "text-success" : "text-danger"
                  }
                  title={
                    pair.report.passesAA
                      ? interpolate(copy.passTitle, { required: pair.required })
                      : interpolate(copy.failTitle, { required: pair.required })
                  }
                >
                  {pair.report.passesAA ? (
                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <X size={15} strokeWidth={2.5} aria-hidden="true" />
                  )}
                </span>
                <span className="sr-only">
                  {pair.report.passesAA ? copy.passSr : copy.failSr}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SectionShell>
  );
}

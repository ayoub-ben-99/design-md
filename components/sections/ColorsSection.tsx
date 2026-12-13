"use client";

import { Check, Palette, X } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import {
  COLOR_MODE_CHOICES,
  COLOR_ROLES,
  COLOR_ROLE_LABELS,
  PALETTES,
  SURFACE_TINTS,
} from "@/lib/presets";
import {
  activeMode,
  buildContrastPairs,
  currentColors,
  tintedColors,
} from "@/lib/theme";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { ColorRoleField } from "@/components/ui/ColorRoleField";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type {
  ColorMode,
  ColorModeChoice,
  PaletteId,
  SurfaceTint,
} from "@/types/design";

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
  /*
   * Everything on this panel describes the half that is actually on screen.
   * Under "both" that is `resolvedMode`, so the swatches, the palette strips and
   * the contrast table always match the preview instead of a mode the reader
   * cannot see.
   */
  const colors = currentColors(state);
  const contrastPairs = buildContrastPairs(colors);
  const failing = contrastPairs.filter((pair) => !pair.report.passesAA).length;

  const mode = activeMode(state);
  /* The palette selection and the role editor describe the same thing, so the
     selection is stated again where the editing happens. */
  const isCustom = state.paletteId === "custom";

  const paletteCard = (palette: (typeof PALETTES)[number]) => ({
    value: palette.id as PaletteId | "custom",
    label: palette.name,
    meta: palette.id,
    preview: (
      <span className="flex h-8 overflow-hidden rounded-[5px] border border-black/10">
        {[
          palette[mode as keyof Pick<typeof palette, "light" | "dark">].primary,
          palette[mode as keyof Pick<typeof palette, "light" | "dark">]
            .secondary,
          palette[mode as keyof Pick<typeof palette, "light" | "dark">].accent,
          palette[mode as keyof Pick<typeof palette, "light" | "dark">]
            .background,
          palette[mode as keyof Pick<typeof palette, "light" | "dark">].surface,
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
   * Each card previews *itself*, not the current selection.
   *
   * This used to draw the neutral option from `colors` — the raw palette — so
   * "neutral only" showed the palette's own tinted canvas instead of a grey
   * one. Both cards then looked tinted and the pair read as reversed. Tinting
   * is a pure function of the state, so the honest preview is the same state
   * with that one option applied.
   */
  const tintPreview = (tint: SurfaceTint) => {
    const preview = tintedColors({ ...state, surfaceTint: tint });
    return (
      <span
        className="flex h-8 items-center justify-center gap-1 rounded-[6px] border border-black/10 p-1"
        style={{ backgroundColor: preview.background }}
      >
        <span
          className="block h-4 flex-1 rounded-[3px] border border-black/5"
          style={{ backgroundColor: preview.surface }}
        />
        <span
          className="block h-3 w-3 shrink-0 rounded-full"
          style={{ backgroundColor: preview.primary }}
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
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">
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
                /*
                 * The custom card is the only one that comes alive: it paints
                 * the role colors currently on screen, so a hand-picked set is
                 * visible in the palette row instead of hiding behind a generic
                 * rainbow that says nothing about the design.
                 */
                preview: (
                  <span className="flex h-8 overflow-hidden rounded-[5px] border border-black/10">
                    {[
                      colors.primary,
                      colors.secondary,
                      colors.accent,
                      colors.background,
                      colors.surface,
                      colors.text,
                    ].map((color, i) => (
                      <span
                        key={i}
                        className="block flex-1"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                ),
              },
            ]}
            value={state.paletteId}
            onChange={(value) => {
              /*
               * "Custom" used to be a no-op: the reducer had no case for it, so
               * the radio bounced straight back and the card read as broken.
               * It now switches the selection into hand-picked mode — values
               * untouched — and the role editor below is where the work happens.
               */
              if (value === "custom") dispatch({ type: "setCustomPalette" });
              else dispatch({ type: "applyPalette", value });
            }}
            columns={3}
          />
          <p className="pt-1 text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">
            {copy.paletteFilterNeutral}
          </p>
          <RadioCardGroup<PaletteId | "custom">
            legend={copy.paletteLegend}
            name="palette-neutral"
            options={NEUTRAL_PALETTES.map(paletteCard)}
            value={state.paletteId}
            onChange={(value) => {
              /* This group has no custom card, but the type is shared. */
              if (value === "custom") return;
              dispatch({ type: "applyPalette", value });
            }}
            columns={3}
          />
        </div>
      </ControlRow>

      {/*
        * The nine role pickers belong directly under the palette grid, not below
        * Surface tint and Color mode. They used to sit three controls down, so
        * pressing Custom — the card whose whole job is "choose your own colour" —
        * changed nothing in view. Here the pickers are the next thing you see.
        */}
      <div
        id="role-editor"
        className={cn(
          "border-s-2 ps-3",
          isCustom ? "border-accent" : "border-border",
        )}
      >
        <p className="mb-1 flex items-center justify-between text-xs font-semibold text-foreground">
          <span>{copy.pickLabel}</span>
          <span className="text-[11.5px] font-normal text-muted">
            {interpolate(copy.rolesMode, {
              mode: mode === "light" ? copy.light : copy.dark,
            })}
          </span>
        </p>
        <p className="mb-2 text-[11.5px] leading-relaxed text-muted">
          {isCustom ? copy.customActive : copy.pickHint}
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
        <RadioCardGroup<ColorModeChoice>
          legend={copy.modeLegend}
          name="colorMode"
          options={COLOR_MODE_CHOICES.map((choice) => {
            const isBoth = choice === "both";
            /* "Both" is drawn as the two halves side by side, so the promise
               the option makes is visible rather than described. */
            return {
              value: choice,
              label: isBoth
                ? copy.both
                : choice === "light"
                  ? copy.light
                  : copy.dark,
              description: isBoth
                ? copy.bothHint
                : choice === "light"
                  ? copy.lightHint
                  : copy.darkHint,
              preview: (
                <span
                  className="flex h-8 items-center gap-1 rounded-[5px] border border-black/10 p-1.5"
                  style={{
                    backgroundColor: isBoth
                      ? state.colors.light.background
                      : state.colors[choice as ColorMode].background,
                  }}
                >
                  {isBoth ? (
                    <>
                      <span
                        className="block h-4 flex-1 rounded-[3px]"
                        style={{ backgroundColor: state.colors.light.surface }}
                      />
                      <span
                        className="block h-4 flex-1 rounded-[3px] border border-black/10"
                        style={{
                          backgroundColor: state.colors.dark.background,
                        }}
                      />
                    </>
                  ) : (
                    <>
                      <span
                        className="block h-3 w-3 rounded-full"
                        style={{
                          backgroundColor:
                            state.colors[choice as ColorMode].primary,
                        }}
                      />
                      <span
                        className="block h-4 flex-1 rounded-[3px]"
                        style={{
                          backgroundColor:
                            state.colors[choice as ColorMode].surface,
                        }}
                      />
                    </>
                  )}
                </span>
              ),
            };
          })}
          value={state.colorMode}
          onChange={(value) => dispatch({ type: "setColorMode", value })}
          columns={3}
        />
      </ControlRow>


      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-foreground">
            {copy.contrastLabel}
          </p>
          <span
            className={cn(
              "text-[11.5px] font-semibold",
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
                  className="flex h-6 w-7 shrink-0 items-center justify-center rounded-full border border-black/10 text-[11.5px] font-bold"
                  style={{
                    backgroundColor: pair.background,
                    color: pair.foreground,
                  }}
                >
                  Aa
                </span>
                <span className="truncate text-[11.5px] text-foreground">
                  {copy.pairs[pair.id]}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className="font-mono text-[11.5px] font-semibold text-foreground">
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

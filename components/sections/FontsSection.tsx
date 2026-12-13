"use client";

import { Type } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import {
  FONT_BY_KEY,
  FONT_SCRIPTS,
  TYPE_SCALES,
  buildTypeSystem,
  fontsForScript,
  formatPx,
  type FontScriptId,
} from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import { ArabicSupportAlert } from "@/components/ui/ArabicSupportAlert";
import { cn } from "@/lib/cn";

const scaleOptions = TYPE_SCALES.map((scale) => ({
  value: scale.key,
  label: scale.label,
  meta: `${scale.ratio}×`,
  description: scale.note,
}));

/** The glyphs each group shows on its sample chip. */
const SCRIPT_GLYPH: Record<FontScriptId, string> = {
  arabic: "أبجد",
  chinese: "汉字",
  latin: "Aa",
};

/* Latin-only badges on purpose: the chrome renders in the design's own font,
   so a CJK badge would fall back to tofu until a Chinese family is picked. */
const SCRIPT_BADGE: Record<FontScriptId, string> = {
  arabic: "AR + EN",
  chinese: "ZH",
  latin: "EN",
};

/**
 * The typography step: **one** family for the entire site.
 *
 * There is no heading font and no body font to pair — a site has one
 * typographic voice, and pairing two unrelated faces is a different decision
 * from this one. The choice is therefore grouped by *script support*: the
 * families that can set Arabic, the ones that can set Chinese, and the
 * English-only faces. Picking a family that cannot render the interface
 * language raises a HeroUI alert saying what will fall back.
 */
export function FontsSection({
  iconSize,
  stroke,
}: {
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();
  const { t, locale } = useI18n();
  const copy = t.sections.fonts;
  const type = buildTypeSystem(state.typeScale);
  const selected = FONT_BY_KEY[state.font];

  return (
    <SectionShell
      id="fonts"
      title={t.sectionMeta.fonts.title}
      description={t.sectionMeta.fonts.description}
      icon={<Type size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <ControlRow label={copy.familyLabel} hint={copy.familyHint}>
        <ArabicSupportAlert
          supportsArabic={selected.scripts.includes("arabic")}
          locale={locale}
        />

        {/* The list itself is one control, but it is drawn in groups so the
            constraint is visible: a face either sets Arabic or it does not. */}
        <div className="space-y-3">
          {FONT_SCRIPTS.map((group) => {
            const fonts = fontsForScript(group.id);
            if (fonts.length === 0) return null;
            return (
              <fieldset key={group.id} className="min-w-0">
                <legend className="mb-1.5 flex w-full items-center gap-2">
                  <span className="text-[11.5px] font-semibold text-foreground">
                    {copy[group.labelKey]}
                  </span>
                  <span className="rounded-full border border-border px-1.5 py-px font-mono text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
                    {SCRIPT_BADGE[group.id]}
                  </span>
                  <span className="text-[11.5px] text-muted">{fonts.length}</span>
                </legend>
                <p className="mb-1.5 text-[11.5px] leading-relaxed text-muted">
                  {copy[group.noteKey]}
                </p>
                <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                  {fonts.map((font) => {
                    const active = state.font === font.key;
                    return (
                      <button
                        key={font.key}
                        type="button"
                        onClick={() =>
                          dispatch({ type: "setFont", value: font.key })
                        }
                        aria-pressed={active}
                        className={cn(
                          "group/font flex cursor-pointer flex-col gap-1 rounded-[var(--radius-item)] border p-1.5 text-start transition-colors",
                          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                          active
                            ? "border-foreground/40 bg-surface-secondary"
                            : "border-border bg-surface hover:border-foreground/25 hover:bg-surface-secondary/60",
                        )}
                      >
                        <span
                          className="flex h-8 items-center justify-between gap-1 rounded-[5px] border border-border/70 bg-background px-1.5 text-foreground"
                          style={{
                            fontFamily: `"${font.family}", ${font.webFallbacks.join(", ")}`,
                          }}
                        >
                          <span className="text-[15px] leading-none">
                            {SCRIPT_GLYPH[group.id]}
                          </span>
                          <span
                            dir="ltr"
                            /* 8.5px was the smallest type in the product — a
                               weight list nobody could read. It now holds the
                               11.5px floor, and steps down to 10.5px in the
                               narrow two-column mobile grid so four weights
                               still fit instead of truncating to "400·500·…" */
                            className="truncate font-mono text-[10.5px] text-muted sm:text-[11.5px]"
                            style={{ unicodeBidi: "isolate" }}
                          >
                            {font.weights.join("·")}
                          </span>
                        </span>
                        <span
                          className={cn(
                            "truncate text-[11.5px] font-semibold",
                            active ? "text-foreground" : "text-muted",
                          )}
                        >
                          {font.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>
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
              className="border border-border bg-surface-secondary/70 px-1 py-1 text-center"
              style={{ borderRadius: "6px" }}
            >
              <span className="block font-mono text-[11.5px] text-muted">
                {size.token}
              </span>
              <span className="block font-mono text-[11.5px] font-semibold text-foreground">
                {formatPx(size.px)}
              </span>
            </div>
          ))}
        </div>
      </ControlRow>
    </SectionShell>
  );
}

"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import {
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  Label,
  parseColor,
} from "@heroui/react";
import { useI18n } from "@/context/I18nContext";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";

/**
 * Swatches offered inside the picker. A spread of hues, then pure black and
 * white so a neutral role can be reset in one click.
 */
const PRESETS = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#14b8a6",
  "#0ea5e9",
  "#2563eb",
  "#8b5cf6",
  "#d946ef",
  "#ec4899",
  "#111111",
  "#ffffff",
] as const;

interface ColorRoleFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/**
 * One color role, edited with HeroUI's ColorPicker: a swatch trigger that
 * opens a popover holding a 2D area, a hue slider, quick swatches and an exact
 * HEX field. All of the controls are HeroUI v3 components, so focus rings,
 * keyboard stepping and the popover placement come from React Aria rather than
 * from hand-rolled markup.
 */
export function ColorRoleField({ label, value, onChange }: ColorRoleFieldProps) {
  const { t } = useI18n();
  const copy = t.sections.colors;
  const fieldId = useId();
  const [color, setColor] = useState(() => parseColor(value));

  /* Keep the local color in sync when the role changes from outside (palette
   * click, import, reset) without fighting the picker while it is open. */
  const [lastExternal, setLastExternal] = useState(value);
  if (value !== lastExternal) {
    setLastExternal(value);
    try {
      const next = parseColor(value);
      if (next.toString("hex") !== color.toString("hex")) setColor(next);
    } catch {
      /* An invalid hex keeps the previous color; the input is validated. */
    }
  }

  const swatches = useMemo<string[]>(() => {
    const list: string[] = [...PRESETS];
    const current = value.toLowerCase();
    if (!list.includes(current)) list.unshift(current);
    return list;
  }, [value]);

  const commit = (next: typeof color) => {
    setColor(next);
    onChange(next.toString("hex"));
  };

  /**
   * HeroUI's ColorField only reports a value when the field is *committed*
   * (Enter or blur). Typing `#ff0000` and clicking away therefore looked like
   * the picker ignored you: six valid keystrokes, one unchanged role. Pasting
   * or typing the full hex should apply it immediately, so the field is read
   * on every input and commits the moment it parses.
   */
  const applyTypedHex = (event: FormEvent<HTMLDivElement>) => {
    const target = event.target as HTMLInputElement | null;
    if (!target || target.type !== "text") return;
    const typed = target.value.trim();
    if (!/^#?[0-9a-f]{6}$/i.test(typed)) return;
    try {
      const next = parseColor(typed.startsWith("#") ? typed : `#${typed}`);
      if (next.toString("hex") !== color.toString("hex")) commit(next);
    } catch {
      /* Incomplete or invalid text: leave the role alone until it parses. */
    }
  };

  return (
    <ColorPicker value={color} onChange={commit}>
      <ColorPicker.Trigger
        aria-label={interpolate(copy.colorPickerLabel, { role: label })}
        className={cn(
          "flex h-9 w-full items-center gap-2 rounded-[var(--radius-item)] border border-border px-2 text-start transition-colors",
          "hover:border-foreground/25 hover:bg-surface-secondary/60",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        )}
      >
        <ColorSwatch
          color={value}
          className="size-5 shrink-0 rounded-[5px] border border-black/20"
        />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12px] font-semibold text-foreground">
            {label}
          </span>
        </span>
        {/* HEX always reads left-to-right, even inside an RTL row: without
            `dir="ltr"` the bidi algorithm moves the `#` to the far side. */}
        <span
          dir="ltr"
          className="shrink-0 font-mono text-[11.5px] uppercase text-muted"
          style={{ unicodeBidi: "isolate" }}
        >
          {value}
        </span>
      </ColorPicker.Trigger>

      {/* `shouldFlip` lets the picker open upward when the role is near the
          bottom of the viewport instead of being clipped at the top. The width
          is fixed so the area, swatches and hex field always line up. */}
      <ColorPicker.Popover
        placement="bottom start"
        shouldFlip
        offset={6}
        className="w-[15.5rem] max-w-[calc(100vw-2rem)] gap-2 p-2.5"
      >
        <ColorArea
          aria-label={copy.colorPickerHint}
          className="w-full max-w-full rounded-[10px]"
          colorSpace="hsb"
          xChannel="saturation"
          yChannel="brightness"
        >
          <ColorArea.Thumb />
        </ColorArea>

        <ColorSlider
          aria-label={copy.colorPickerHint}
          channel="hue"
          className="gap-1"
          colorSpace="hsb"
        >
          <div className="flex items-center justify-between">
            <Label className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
              Hue
            </Label>
            <ColorSlider.Output className="font-mono text-[11.5px] text-muted" />
          </div>
          <ColorSlider.Track className="h-2.5 rounded-full">
            <ColorSlider.Thumb />
          </ColorSlider.Track>
        </ColorSlider>

        <div>
          <Label
            htmlFor={fieldId}
            className="mb-1 block text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted"
          >
            {copy.presetsLabel}
          </Label>
          {/* Controlled: without `value` + `onChange` the swatches render but
              a click never reaches the role — the area and hue slider work,
              so the missing wiring reads as "some colors just don't apply". */}
          <ColorSwatchPicker
            aria-label={copy.presetsLabel}
            className="justify-start gap-1"
            size="xs"
            variant="square"
            value={color}
            onChange={(next) => commit(next)}
          >
            {swatches.map((preset) => (
              <ColorSwatchPicker.Item key={preset} color={preset}>
                <ColorSwatchPicker.Swatch />
                <ColorSwatchPicker.Indicator />
              </ColorSwatchPicker.Item>
            ))}
          </ColorSwatchPicker>
        </div>

        <ColorField
          aria-label={copy.hexFieldLabel}
          value={color}
          onChange={(next) => {
            if (next) commit(next);
          }}
          onInput={applyTypedHex}
        >
          <Label className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted">
            {copy.hexFieldLabel}
          </Label>
          <ColorField.Group variant="secondary" fullWidth>
            <ColorField.Prefix>
              <ColorSwatch size="xs" />
            </ColorField.Prefix>
            <ColorField.Input
              dir="ltr"
              className="font-mono text-[12px] uppercase"
              style={{ unicodeBidi: "isolate" }}
            />
          </ColorField.Group>
        </ColorField>
      </ColorPicker.Popover>
    </ColorPicker>
  );
}

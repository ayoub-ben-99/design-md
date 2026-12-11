"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Plus } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { BUTTON_SIZE_BY_KEY, BUTTON_STYLES } from "@/lib/presets";
import {
  buttonSizeHeights,
  buttonStyleLookup,
} from "@/components/preview/previewStyles";
import { cn } from "@/lib/cn";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

/**
 * Result sample for the button step: the four styles, then the real selected
 * size with a pressed/disabled state so the interaction is visible.
 */
export function ButtonsSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const c = usePreviewCopy();
  const size = BUTTON_SIZE_BY_KEY[state.buttonSize];
  const [pressed, setPressed] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const showPressed = () => {
    setPressed(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setPressed(false), 900);
  };

  return (
    <SampleFrame label={t.steps.sampleButtons} token={`${state.buttonStyle} · ${state.buttonSize}`}>
      <SampleCanvas>
        <ul className="grid grid-cols-2 gap-2">
          {BUTTON_STYLES.map((style) => (
            <li key={style.key} className="min-w-0">
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                className="inline-flex w-full items-center justify-center gap-1 px-2 text-[11px] font-semibold"
                style={{
                  ...buttonStyleLookup[style.key],
                  height: buttonSizeHeights[state.buttonSize],
                  borderRadius: "var(--radius-base)",
                  borderWidth: "var(--border-width)",
                  borderStyle: "solid",
                  opacity: style.key === state.buttonStyle ? 1 : 0.62,
                }}
              >
                {style.label}
              </button>
            </li>
          ))}
        </ul>

        <div
          className="mt-3 flex flex-wrap items-center gap-2"
          style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-3)" }}
        >
          <button
            type="button"
            onClick={showPressed}
            className={cn(
              "inline-flex items-center gap-1.5 font-semibold transition-[filter,transform]",
              pressed && "brightness-95",
            )}
            style={{
              ...buttonStyleLookup[state.buttonStyle],
              height: buttonSizeHeights[state.buttonSize],
              paddingInline: size.paddingInline,
              fontSize: "var(--text-sm)",
              borderRadius: "var(--radius-base)",
              borderWidth: "var(--border-width)",
              borderStyle: "solid",
            }}
          >
            {pressed ? (
              <Check size={state.iconSize} strokeWidth={state.iconStroke} aria-hidden="true" />
            ) : (
              <Plus size={state.iconSize} strokeWidth={state.iconStroke} aria-hidden="true" />
            )}
            {c.primary}
            <ArrowRight
              size={state.iconSize}
              strokeWidth={state.iconStroke}
              aria-hidden="true"
              className="rtl:-scale-x-100"
            />
          </button>
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center font-semibold"
            style={{
              ...buttonStyleLookup[state.buttonStyle],
              height: buttonSizeHeights[state.buttonSize],
              paddingInline: size.paddingInline,
              fontSize: "var(--text-sm)",
              borderRadius: "var(--radius-base)",
              borderWidth: "var(--border-width)",
              borderStyle: "solid",
              opacity: 0.4,
            }}
          >
            {c.cancel}
          </button>
        </div>
      </SampleCanvas>
    </SampleFrame>
  );
}

"use client";

import { Moon, Sun } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { cn } from "@/lib/cn";
import { activeMode } from "@/lib/theme";

/**
 * Light/dark control for the generated palette, mirrored in the preview.
 *
 * A single-mode design has one switch: flipping it changes the mode the design
 * *is*. A "both" design has two palettes and one of them is on screen, so the
 * control becomes a two-way segment that only changes which half is being
 * previewed — the file keeps shipping both.
 */
export function ColorModeToggle() {
  const { state, dispatch } = useDesign();
  const { t } = useI18n();
  const copy = t.sections.colors;
  const mode = activeMode(state);
  const both = state.colorMode === "both";

  if (both) {
    return (
      <div
        role="group"
        aria-label={copy.previewMode}
        title={copy.previewMode}
        className="inline-flex h-7 shrink-0 items-center rounded-[7px] border border-border bg-surface p-0.5"
      >
        {(["light", "dark"] as const).map((half) => {
          const selected = mode === half;
          const Icon = half === "light" ? Sun : Moon;
          const label = half === "light" ? copy.light : copy.dark;
          return (
            <button
              key={half}
              type="button"
              role="switch"
              aria-checked={selected}
              aria-label={label}
              title={label}
              onClick={() =>
                dispatch({ type: "setResolvedMode", value: half })
              }
              className={cn(
                "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors",
                "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus",
                selected
                  ? "bg-surface-secondary text-foreground"
                  : "text-muted hover:text-foreground",
              )}
            >
              <Icon size={13} strokeWidth={1.9} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  }

  const isDark = mode === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? copy.light : copy.dark}
      title={isDark ? copy.light : copy.dark}
      onClick={() =>
        dispatch({ type: "setColorMode", value: isDark ? "light" : "dark" })
      }
      className={cn(
        "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] border transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        isDark
          ? "border-foreground/30 bg-surface-secondary text-foreground"
          : "border-border bg-surface text-muted hover:text-foreground",
      )}
    >
      {isDark ? (
        <Moon size={14} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Sun size={14} strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}

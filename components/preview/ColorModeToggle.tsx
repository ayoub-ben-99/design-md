"use client";

import { Moon, Sun } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { cn } from "@/lib/cn";

/** Light/dark switch for the generated palette, mirrored in the preview. */
export function ColorModeToggle() {
  const { state, dispatch } = useDesign();
  const { t } = useI18n();
  const copy = t.sections.colors;
  const isDark = state.colorMode === "dark";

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

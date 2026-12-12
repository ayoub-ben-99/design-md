"use client";

import { Braces } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/context/I18nContext";

export type MarkdownView = "formatted" | "source";

/**
 * One icon that swaps the result between the formatted document and the raw
 * markdown. The formatted view is the default, so the button is an
 * "open the source" affordance rather than a mode the reader has to discover:
 * unlit normally, lit while the source is showing.
 */
export function MarkdownViewToggle({
  view,
  onChange,
  controls,
  className,
}: {
  view: MarkdownView;
  onChange: (view: MarkdownView) => void;
  /** id of the element whose content this button swaps. */
  controls?: string;
  className?: string;
}) {
  const { t } = useI18n();
  const source = view === "source";
  const label = source ? t.markdown.showFormatted : t.markdown.showSource;

  return (
    <button
      type="button"
      onClick={() => onChange(source ? "formatted" : "source")}
      aria-pressed={source}
      aria-label={label}
      title={label}
      aria-controls={controls}
      className={cn(
        "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        source
          ? "border-foreground/30 bg-surface-secondary text-foreground"
          : "border-border bg-surface text-muted hover:text-foreground",
        className,
      )}
    >
      <Braces size={13} strokeWidth={1.9} aria-hidden="true" />
    </button>
  );
}

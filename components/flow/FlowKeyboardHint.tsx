"use client";

import { useI18n } from "@/context/I18nContext";

/**
 * Quiet keyboard hint beside the footer navigation. One short line: the keys
 * are an accelerator for repeat users, not something to explain at length.
 */
export function FlowKeyboardHint() {
  const { t } = useI18n();

  return (
    <p className="mt-3 hidden text-[11.5px] text-muted lg:block">
      <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11.5px] text-foreground">
        ←
      </kbd>{" "}
      <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11.5px] text-foreground">
        →
      </kbd>{" "}
      {t.steps.keyboardHint}
    </p>
  );
}

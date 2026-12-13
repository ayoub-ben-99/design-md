"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyTextToClipboard } from "@/lib/download";

/** How long the confirmation stays up before the button returns to rest. */
const CONFIRM_MS = 1800;

/**
 * The copy button itself, on HeroUI's `Button`.
 *
 * HeroUI owns the press behaviour, the focus ring and the pressed scale; this
 * only swaps the glyph and the word once the clipboard write resolves. Inside
 * `CopyField` it is icon-only; the download bar uses the labelled form.
 *
 * The write goes through `copyTextToClipboard` rather than calling
 * `navigator.clipboard` directly, so a blocked clipboard reports failure the
 * same way everywhere and the button never claims a copy that did not happen.
 */
export function CopyButton({
  value,
  label,
  copiedLabel,
  className,
  showLabel = true,
}: {
  /** The text that lands on the clipboard. */
  value: string;
  /** The resting label, e.g. "Copy command". */
  label: string;
  /** The label while the confirmation is showing, e.g. "Copied". */
  copiedLabel: string;
  className?: string;
  showLabel?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  /* A copy followed by a navigation away would otherwise leave a timer
     writing state into an unmounted component. */
  useEffect(() => clear, [clear]);

  const copy = async () => {
    const result = await copyTextToClipboard(value);
    if (!result.ok) return;
    clear();
    setCopied(true);
    timer.current = window.setTimeout(() => {
      setCopied(false);
      timer.current = null;
    }, CONFIRM_MS);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onPress={() => {
        void copy();
      }}
      aria-label={copied ? copiedLabel : label}
      className={cn(
        "h-7 shrink-0 gap-1.5 px-2.5 text-[11.5px] font-medium motion-safe:transition-colors",
        copied ? "text-success" : "text-muted hover:text-foreground",
        className,
      )}
    >
      {copied ? (
        <Check size={12} strokeWidth={2.5} aria-hidden="true" />
      ) : (
        <Copy size={12} strokeWidth={2} aria-hidden="true" />
      )}
      {/*
        The word is what carries the confirmation, so it stays in the layout at
        every width — hidden only below `sm`, where the chip has no room. Screen
        readers get it from the `aria-label` as well.
      */}
      <span className={showLabel ? "" : "sr-only"}>
        {copied ? copiedLabel : label}
      </span>
    </Button>
  );
}

interface CopyFieldProps {
  /** The text that lands on the clipboard. */
  value: string;
  /** The resting label, e.g. "Copy command". */
  label: string;
  /** The label while the confirmation is showing, e.g. "Copied". */
  copiedLabel: string;
  /**
   * `block` renders the value as a wrapped code panel with the button in its
   * corner — for prose. `inline` renders a single-line chip — for filenames
   * and tokens that must not wrap.
   */
  variant?: "block" | "inline";
  className?: string;
  /** Rendered before the value, inside the panel (e.g. a mono prefix). */
  prefix?: string;
}

/**
 * One copy control, used everywhere something has to leave the page.
 *
 * There were four of these — the download bar's "Copy content", the filename
 * chip, and two ad-hoc ones in the results panel — each with its own state
 * name, its own timeout and its own idea of how long "Copied" should stay up.
 * A single component means one clipboard path, one fallback, and one
 * accessible confirmation.
 */
export function CopyField({
  value,
  label,
  copiedLabel,
  variant = "block",
  className,
  prefix,
}: CopyFieldProps) {
  return (
    <div
      className={cn(
        "group relative flex gap-2",
        /*
         * The block variant stacks: the value takes the full width and the copy
         * button sits on its own line. Side by side, a 110px button in a 324px
         * row left the prose 180px — it broke every ~24 characters while the
         * card had room for forty, and the ragged column read as a layout bug.
         * The inline variant stays on one line, because a filename should.
         */
        variant === "block"
          ? "flex-col items-stretch rounded-[var(--app-radius-control)] border border-border bg-background p-3"
          : "items-center rounded-full border border-border bg-background ps-3 pe-1 py-1",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        {variant === "block" ? (
          <pre
            dir="ltr"
            className="whitespace-pre-wrap break-words font-mono text-[11.5px] leading-relaxed text-body"
          >
            {prefix ? <span className="text-muted">{prefix}</span> : null}
            {value}
          </pre>
        ) : (
          <span
            dir="ltr"
            className="block truncate font-mono text-[11.5px] text-body"
          >
            {prefix ? <span className="text-muted">{prefix}</span> : null}
            {value}
          </span>
        )}
      </div>

      <CopyButton
        value={value}
        label={label}
        copiedLabel={copiedLabel}
        className={
          variant === "block"
            ? "self-end motion-safe:transition-colors"
            : undefined
        }
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

interface CopyFieldProps {
  /** The text that lands on the clipboard. */
  value: string;
  /** Accessible name for the button, e.g. "Copy prompt". */
  label: string;
  /** Accessible name while the confirmation is showing. */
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
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* Clipboard can be blocked (insecure context, denied permission). The
         button stays in its resting state rather than claiming success. */
    }
  };

  return (
    <div
      className={cn(
        "group relative flex gap-2",
        variant === "block"
          ? "items-start rounded-[var(--app-radius-control)] border border-border bg-background p-3"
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
            className="block truncate font-mono text-[11px] text-body"
          >
            {prefix ? <span className="text-muted">{prefix}</span> : null}
            {value}
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={copy}
        aria-label={copied ? copiedLabel : label}
        className={cn(
          "flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium transition-colors",
          variant === "inline" && "px-2 py-1",
          copied
            ? "border-success/40 text-success"
            : "border-border text-muted hover:border-foreground/30 hover:text-foreground",
        )}
      >
        {copied ? (
          <Check size={12} strokeWidth={2.5} aria-hidden="true" />
        ) : (
          <Copy size={12} strokeWidth={2} aria-hidden="true" />
        )}
        <span className="sr-only sm:not-sr-only">
          {copied ? copiedLabel : label}
        </span>
      </button>
    </div>
  );
}

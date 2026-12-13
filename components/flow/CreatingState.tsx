"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Code2, FileText, Palette, Type } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";

interface CreatingStateProps {
  /** 0–100. The bar is width-animated, so it can move in small steps. */
  progress: number;
  /** Which of the four passes is running, for the line under the bar. */
  stage: number;
}

/**
 * What the reader sees between "To the result" and the file.
 *
 * A click that does nothing for a moment reads as a broken button, so the wait
 * is shown rather than hidden: the four things being assembled are named, a bar
 * fills, and the numbers move. The work is real — the document is built on that
 * click — this only makes the gap visible.
 */
export function CreatingState({ progress, stage }: CreatingStateProps) {
  const { t } = useI18n();
  const copy = t.steps;

  const passes = [
    { icon: Palette, label: copy.sampleColors },
    { icon: Type, label: copy.sampleFonts },
    { icon: Code2, label: copy.sampleButtons },
    { icon: FileText, label: copy.review },
  ] as const;

  const active = passes[Math.min(stage, passes.length - 1)];

  /*
   * Rendered into <body> rather than in place. The step page animates its
   * sections with transforms, and a transformed ancestor becomes the
   * containing block for `position: fixed` — so an overlay left in the tree
   * gets pinned to that wrapper instead of the viewport and ends up squeezed
   * into the footer. A portal has no such ancestors.
   */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    /*
     * A fixed sheet, not an inline block. The button sits at the foot of a long
     * options list, so an in-place panel would appear beneath the content the
     * reader is leaving and scroll out of sight. Covering the viewport makes
     * the wait unmissable and blocks double-submits while the route resolves.
     */
    <div
      role="presentation"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-background/92 px-5 backdrop-blur-[2px]"
    >
      <section
        aria-live="polite"
        aria-busy="true"
        className="mx-auto flex w-full max-w-xl flex-col items-center px-1 py-10 text-center"
      >
        <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-muted">
          {copy.creating}
        </p>
        <h2 className="mt-2 font-[var(--font-app-sans)] text-2xl font-extrabold tracking-[-0.03em] text-foreground">
          {active ? active.label : copy.creating}
        </h2>
        <p className="mt-1.5 max-w-sm text-[12px] leading-relaxed text-muted">
          {copy.creatingHint}
        </p>

        <div
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={copy.creating}
          className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-surface-secondary"
        >
          <div
            className="h-full rounded-full bg-foreground transition-[width] duration-200 ease-out"
            style={{ width: `${Math.round(progress)}%` }}
          />
        </div>

        {/*
         * The row keeps the page direction so each number sits under the
         * correct end of the bar; only the two numeric runs are isolated LTR,
         * otherwise the Arabic sentence inside them gets reversed.
         */}
        <div className="mt-3 flex w-full items-center justify-between font-mono text-[11.5px] text-muted">
          <span dir="ltr">
            {interpolate(copy.stepOf, {
              current: String(Math.round(progress)).padStart(2, "0"),
              total: "100",
            })}
          </span>
          <span dir="ltr">{Math.round(progress)}%</span>
        </div>

        <ul className="mt-6 flex w-full flex-wrap items-center justify-center gap-1.5">
          {passes.map((pass, index) => {
            const Icon = pass.icon;
            const done = index < stage;
            const now = index === stage;
            return (
              <li
                key={pass.label}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition-colors",
                  done && "border-border bg-surface text-muted",
                  now &&
                    "border-foreground/30 bg-surface-secondary text-foreground",
                  !done &&
                    !now &&
                    "border-border/60 bg-transparent text-muted/60",
                )}
              >
                <Icon size={12} strokeWidth={1.9} aria-hidden="true" />
                {pass.label}
              </li>
            );
          })}
        </ul>
      </section>
    </div>,
    document.body,
  );
}

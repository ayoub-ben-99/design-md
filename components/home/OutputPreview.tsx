"use client";

import { useMemo, useRef } from "react";
import { FileCode2 } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { generateDesignMd } from "@/lib/generateDesignMd";
import { designFileName } from "@/lib/download";
import { interpolate } from "@/lib/locale";
import { literalFontStack } from "@/lib/presets";

const PREVIEW_LINES = 15;

/**
 * Home-page proof of the output: the first lines of the real design.md built
 * from the current state, not a mock. Monospace, left aligned, read-only.
 */
export function OutputPreview() {
  const { state } = useDesign();
  const { t } = useI18n();
  const scope = useRef<HTMLDivElement>(null);

  const { lines, total } = useMemo(() => {
    const markdown = generateDesignMd(state);
    const all = markdown.split("\n");
    return { lines: all.slice(0, PREVIEW_LINES), total: all.length };
  }, [state]);

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const rowLines = scope.current.querySelectorAll<HTMLElement>("[data-code-line]");
      const tween = gsap.from(rowLines, {
        opacity: 0,
        x: -6,
        duration: 0.32,
        stagger: 0.018,
        delay: 0.2,
        ease: "power1.out",
        clearProps: "transform,opacity",
      });
      return () => {
        tween.kill();
      };
    },
    { scope, revertOnUpdate: true },
  );

  return (
    <div
      ref={scope}
      className="overflow-hidden border border-app-border bg-app-surface"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <div className="flex items-center gap-2 border-b border-app-border px-3 py-2">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-app-border-strong" />
          <span className="h-2 w-2 rounded-full bg-app-border-strong" />
          <span className="h-2 w-2 rounded-full bg-app-border-strong" />
        </span>
        <FileCode2 size={13} strokeWidth={1.75} aria-hidden="true" className="ms-1 text-app-muted" />
        <span className="truncate font-mono text-[10px] text-app-muted" dir="ltr">
          {designFileName(state.projectName, "md")}
        </span>
        <span className="ms-auto shrink-0 font-mono text-[10px] text-app-muted" dir="ltr">
          {interpolate(t.md.linesCount, { count: total })}
        </span>
      </div>
      <pre
        dir="ltr"
        aria-label={t.home.previewLabel}
        className="overflow-x-auto p-3 font-mono text-[11px] leading-[1.75] text-app-text scrollbar-slim"
      >
        <code>
          {lines.map((line, index) => (
            <span
              key={index}
              data-code-line
              className={
                line.startsWith("#")
                  ? "block font-semibold text-app-primary-ink"
                  : "block whitespace-pre text-app-text"
              }
            >
              {line || "\u00A0"}
            </span>
          ))}
        </code>
      </pre>
      <div className="flex items-center justify-between gap-2 border-t border-app-border px-3 py-2 text-[10px] text-app-muted">
        <span>{t.home.exampleHint}</span>
        <code className="shrink-0 font-mono" dir="ltr">
          --font-heading: {literalFontStack(state.headlineFont).split(",")[0]}
        </code>
      </div>
    </div>
  );
}

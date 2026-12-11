"use client";

import { useRef, useState } from "react";
import { Check, ChevronDown, Copy, FileCode2 } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { IconButton } from "@/components/ui/IconButton";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/locale";
import type { DesignActions } from "@/hooks/useDesignActions";

export function MdPreview({ actions }: { actions: DesignActions }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const { markdown, mdFileName, copyMd, copied, busy } = actions;

  useGSAP(
    () => {
      if (!open || !contentRef.current || prefersReducedMotion()) return;
      const tween = gsap.from(contentRef.current, {
        opacity: 0,
        y: 8,
        duration: 0.3,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
      return () => {
        tween.kill();
      };
    },
    { dependencies: [open], revertOnUpdate: true },
  );

  const lineCount = markdown.split("\n").length;

  return (
    <section
      aria-labelledby="md-preview-heading"
      data-option-card
      className="border border-app-border bg-app-surface"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <div className="flex flex-wrap items-center gap-2 p-3 sm:p-4">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="md-preview-content"
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-start"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-app-border bg-app-muted-bg text-app-muted"
            style={{ borderRadius: "8px" }}
          >
            <FileCode2 size={16} strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span
              id="md-preview-heading"
              className="block text-sm font-bold text-app-text"
            >
              {t.md.title}
            </span>
            <span className="block truncate font-mono text-[11px] text-app-muted" dir="ltr">
              {mdFileName} · {interpolate(t.md.linesCount, { count: lineCount })}
            </span>
          </span>
          <ChevronDown
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            className={cn(
              "ms-auto shrink-0 text-app-muted transition-transform duration-200",
              open && "rotate-180",
            )}
          />
        </button>
        <IconButton
          label={copied ? t.md.copied : t.md.copy}
          size="sm"
          disabled={busy}
          onClick={() => {
            void copyMd();
          }}
          tone={copied ? "primary" : "neutral"}
        >
          {copied ? (
            <Check size={15} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
          )}
        </IconButton>
      </div>

      {open ? (
        <div
          id="md-preview-content"
          ref={contentRef}
          className="border-t border-app-border p-3 sm:p-4"
        >
          <pre
            dir="ltr"
            className="max-h-[24rem] overflow-auto rounded-[var(--app-radius-control)] border border-app-border bg-app-muted-bg/60 p-3 font-mono text-[11px] leading-relaxed text-app-text scrollbar-slim"
            aria-label={t.md.preAria}
          >
            {markdown}
          </pre>
          <p className="mt-2 text-[11px] text-app-muted">{t.md.note}</p>
        </div>
      ) : null}
    </section>
  );
}

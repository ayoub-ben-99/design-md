"use client";

import { useMemo } from "react";
import { FileCode2, Lock } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { generateDesignMd } from "@/lib/generateDesignMd";
import { excerptForStep } from "@/lib/steps/excerpt";
import type { SectionId } from "@/lib/presets";

interface MdExcerptPanelProps {
  stepId: SectionId;
}

/**
 * Shows the real fragment of design.md produced by the current choices for
 * this step. The file is always English, so the block is always `dir="ltr"`.
 */
export function MdExcerptPanel({ stepId }: MdExcerptPanelProps) {
  const { state } = useDesign();
  const { t } = useI18n();
  const excerpt = useMemo(() => {
    const markdown = generateDesignMd(state);
    return excerptForStep(markdown, stepId);
  }, [state, stepId]);

  return (
    <section
      aria-labelledby="md-excerpt-heading"
      className="min-w-0 border border-app-border bg-app-surface"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-app-border px-3 py-2">
        <FileCode2 size={14} strokeWidth={1.75} aria-hidden="true" className="text-app-muted" />
        <h2 id="md-excerpt-heading" className="text-xs font-bold text-app-text">
          {t.steps.examplesTitle}
        </h2>
        <span className="ms-auto inline-flex items-center gap-1 rounded-full border border-app-border px-2 py-0.5 text-[10px] font-semibold text-app-muted">
          <Lock size={10} strokeWidth={2} aria-hidden="true" />
          design.md
        </span>
      </header>

      <div className="p-3">
        <p className="mb-2 text-[11px] text-app-muted">{t.steps.examplesHint}</p>
        <pre
          dir="ltr"
          className="max-h-[18rem] overflow-auto rounded-[var(--app-radius-control)] border border-app-border bg-app-muted-bg/60 p-3 font-mono text-[11px] leading-relaxed text-app-text scrollbar-slim"
        >
          <code>
            <span className="block font-semibold text-app-primary-ink">{excerpt.heading}</span>
            {excerpt.body}
            {excerpt.truncated ? "\n…" : ""}
          </code>
        </pre>
      </div>
    </section>
  );
}

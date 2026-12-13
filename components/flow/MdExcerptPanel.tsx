"use client";

import { useMemo, useState } from "react";
import { FileCode2, Lock } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { generateDesignMd } from "@/lib/generateDesignMd";
import { excerptForStep } from "@/lib/steps/excerpt";
import type { SectionId } from "@/lib/presets";
import { MarkdownDocument } from "@/components/flow/MarkdownDocument";
import {
  MarkdownViewToggle,
  type MarkdownView,
} from "@/components/flow/MarkdownViewToggle";

interface MdExcerptPanelProps {
  stepId: SectionId;
}

/**
 * Shows the real fragment of design.md produced by the current choices for
 * this step. The file is always English, so both views read left-to-right.
 *
 * The fragment opens **formatted** — headings, token tables and code the way
 * the file will actually be read — with the raw markdown one icon away.
 */
export function MdExcerptPanel({ stepId }: MdExcerptPanelProps) {
  const { state } = useDesign();
  const { t } = useI18n();
  const [view, setView] = useState<MarkdownView>("formatted");
  const excerpt = useMemo(() => {
    const markdown = generateDesignMd(state);
    return excerptForStep(markdown, stepId);
  }, [state, stepId]);

  return (
    <section
      aria-labelledby="md-excerpt-heading"
      className="min-w-0 border border-border bg-surface"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <FileCode2
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className="text-muted"
        />
        <h2
          id="md-excerpt-heading"
          className="text-xs font-bold text-foreground"
        >
          {t.steps.examplesTitle}
        </h2>
        <span className="ms-auto flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11.5px] font-semibold text-muted">
            <Lock size={10} strokeWidth={2} aria-hidden="true" />
            design.md
          </span>
          <MarkdownViewToggle
            view={view}
            onChange={setView}
            controls="md-excerpt-body"
          />
        </span>
      </header>

      <div className="p-3">
        <p className="mb-2 text-[11.5px] text-muted">{t.steps.examplesHint}</p>
        <div id="md-excerpt-body">
          {view === "formatted" ? (
            <div className="max-h-[18rem] overflow-y-auto rounded-[var(--app-radius-control)] border border-border bg-surface-secondary/40 p-3 scrollbar-slim">
              <MarkdownDocument
                source={`${excerpt.heading}\n${excerpt.body}`}
              />
            </div>
          ) : (
            <pre
              dir="ltr"
              className="max-h-[18rem] overflow-auto rounded-[var(--app-radius-control)] border border-border bg-surface-secondary/60 p-3 font-mono text-[11.5px] leading-relaxed text-foreground scrollbar-slim"
            >
              <code>
                <span className="block font-semibold text-accent">
                  {excerpt.heading}
                </span>
                {excerpt.body}
                {excerpt.truncated ? "\n…" : ""}
              </code>
            </pre>
          )}
        </div>
      </div>
    </section>
  );
}

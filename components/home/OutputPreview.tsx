"use client";

import { useMemo, useRef, useState } from "react";
import { Download, FileCode2 } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { generateDesignMd } from "@/lib/generateDesignMd";
import { designFileName } from "@/lib/download";
import { interpolate } from "@/lib/locale";
import { literalFontStack } from "@/lib/presets";
import { MarkdownDocument } from "@/components/flow/MarkdownDocument";
import {
  MarkdownViewToggle,
  type MarkdownView,
} from "@/components/flow/MarkdownViewToggle";
import { AppLinkButton } from "@/components/ui/AppLinkButton";
import { RESULTS_PATH, href } from "@/lib/steps/registry";

/*
 * How much of the file this card shows. The document is ~600 lines; the card
 * exists to prove *what* the file is, not to be a reader for all of it. The
 * head is the most legible part — title, the one-paragraph summary, and the
 * at-a-glance table — so it is what a reader sees first.
 */
const PREVIEW_CHARS = 1100;

/**
 * Home-page proof of the output: the real `design.md` built from the current
 * state, not a mock.
 *
 * Two ways to read it. The **formatted** view is the default, because a person
 * checking what they will get wants to read a document rather than parse a
 * monospace dump — it also brings real markdown rendering (headings, tables) to
 * what used to be raw text. The **source** view is one icon away for the reader
 * who wants to see the exact bytes, and it wraps rather than scrolling
 * sideways: a code preview that needs a horizontal scrollbar hides the end of
 * every long line, which on this content is most of them.
 */
export function OutputPreview() {
  const { state } = useDesign();
  const { t, locale } = useI18n();
  const scope = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<MarkdownView>("formatted");
  const formatted = view === "formatted";

  const { excerpt, total } = useMemo(() => {
    const full = generateDesignMd(state);
    return {
      /* Cut on a line boundary so the excerpt never ends mid-table-row. */
      excerpt: full.slice(0, PREVIEW_CHARS).replace(/\n[^\n]*$/, ""),
      total: full.split("\n").length,
    };
  }, [state]);

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const rowLines =
        scope.current.querySelectorAll<HTMLElement>("[data-code-line]");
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
      className="overflow-hidden border border-border bg-surface"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-foreground/30" />
          <span className="h-2 w-2 rounded-full bg-foreground/30" />
          <span className="h-2 w-2 rounded-full bg-foreground/30" />
        </span>
        <FileCode2
          size={13}
          strokeWidth={1.75}
          aria-hidden="true"
          className="ms-1 shrink-0 text-muted"
        />
        <span className="truncate font-mono text-[10px] text-muted" dir="ltr">
          {designFileName(state.projectName, "md")}
        </span>
        <span
          className="ms-auto shrink-0 font-mono text-[10px] text-muted"
          dir="ltr"
        >
          {interpolate(t.md.linesCount, { count: total })}
        </span>
        <MarkdownViewToggle
          view={view}
          onChange={setView}
          controls="home-output-body"
        />
      </div>

      <div
        id="home-output-body"
        className="max-h-[26rem] overflow-y-auto px-3 py-3 scrollbar-slim"
      >
        {formatted ? (
          <div className="md-preview">
            <MarkdownDocument source={excerpt} />
          </div>
        ) : (
          <pre
            dir="ltr"
            aria-label={t.home.previewLabel}
            className="font-mono text-[11px] leading-[1.7] text-foreground"
          >
            <code>
              {excerpt.split("\n").map((line, index) => (
                <span
                  key={index}
                  data-code-line
                  className={
                    line.startsWith("#")
                      ? "block break-words font-semibold text-accent"
                      : "block whitespace-pre-wrap break-words text-foreground"
                  }
                >
                  {line || "\u00A0"}
                </span>
              ))}
            </code>
          </pre>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[10px] leading-snug text-muted">
            {t.home.exampleHint}
          </span>
          {/* The chosen family, spelled out: it is the one token that changes
              the whole document's voice, so proving it here is worth the line. */}
          <code className="shrink-0 font-mono text-[10px] text-muted" dir="ltr">
            --font-heading: {literalFontStack(state.font).split(",")[0]}
          </code>
        </div>
        <AppLinkButton
          href={href(locale, RESULTS_PATH)}
          variant="secondary"
          size="sm"
          className="shrink-0"
          iconAfter={<Download size={13} strokeWidth={2} aria-hidden="true" />}
        >
          {t.home.openResult}
        </AppLinkButton>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileJson,
  RotateCcw,
  Upload,
} from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { useDesignActions } from "@/hooks/useDesignActions";
import { AppButton } from "@/components/ui/AppButton";
import { Badge } from "@/components/ui/Badge";
import { ProjectNameCard } from "@/components/flow/ProjectNameCard";
import { MarkdownDocument } from "@/components/flow/MarkdownDocument";
import {
  MarkdownViewToggle,
  type MarkdownView,
} from "@/components/flow/MarkdownViewToggle";
import { StepProgress } from "@/components/flow/StepProgress";
import { CopyField } from "@/components/ui/CopyField";
import { STEP_COUNT, href } from "@/lib/steps/registry";
import { interpolate } from "@/lib/locale";

/**
 * Final page: name the project, read the file, then download, copy or export.
 * The primary action is the same download the flow promised on home.
 */
export function ResultsContent() {
  const { t, locale } = useI18n();
  const actions = useDesignActions();
  const { markdown } = actions;
  /*
   * The formatted document is what opens on this page: a person came here to
   * read the design they just specified, not to squint at frontmatter. The raw
   * markdown is one icon away, for the reader who wants to copy a fence or see
   * the exact frontmatter the file will carry.
   */
  const [view, setView] = useState<MarkdownView>("formatted");
  const formatted = view === "formatted";
  const scope = useRef<HTMLDivElement>(null);
  const lineCount = markdown.split("\n").length;

  /*
   * The paste-ready instruction. The file name is the one that was actually
   * downloaded, so an agent told to read this exact file finds it; the sentence
   * around it is a translation, not a template the reader has to finish.
   */
  const promptFile = actions.mdFileName;
  const promptText = interpolate(t.prompt.instruction, { file: promptFile });
  const promptBody = interpolate(t.prompt.body, { file: promptFile });

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const tween = gsap.from(
        scope.current.querySelectorAll("[data-result-reveal]"),
        {
          y: 14,
          opacity: 0,
          duration: 0.45,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
      return () => {
        tween.kill();
      };
    },
    { scope },
  );

  const {
    copied,
    busy,
    downloadMd,
    copyMd,
    downloadJson,
    importJsonFile,
    importedFileRef,
    reset,
    resetConfirming,
    requestReset,
    clearResetConfirm,
    feedback,
  } = actions;

  return (
    <div ref={scope} className="pb-4">
      <StepProgress current={STEP_COUNT} />

      <header className="mt-4">
        <Link
          href={href(locale)}
          /*
           * Padding rather than a bare glyph row. At 11px the link measured
           * 46x17 — a text line pretending to be a control, well under the 24px
           * minimum and hard to hit with a thumb. The padding buys the target
           * without changing how the label looks, and the negative margin keeps
           * the optical alignment against the heading.
           */
          className="-ms-2 inline-flex min-h-6 items-center gap-1 rounded px-2 py-1 text-[11.5px] font-semibold text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ArrowLeft
            size={13}
            strokeWidth={1.75}
            aria-hidden="true"
            className="rtl:-scale-x-100"
          />
          {t.steps.backHome}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {t.home.resultHeading}
        </h1>
      </header>

      <div
        data-result-reveal
        className="mt-4 flex flex-wrap items-center gap-2"
      >
        <AppButton
          variant="primary"
          icon={
            copied ? (
              <Check size={16} strokeWidth={2.25} aria-hidden="true" />
            ) : (
              <Download size={16} strokeWidth={1.9} aria-hidden="true" />
            )
          }
          onPress={downloadMd}
          className="px-4 py-2.5 text-sm"
        >
          {t.downloadBar.download}
        </AppButton>
        <AppButton
          variant="secondary"
          isDisabled={busy}
          icon={
            copied ? (
              <Check size={15} strokeWidth={2.25} aria-hidden="true" />
            ) : (
              <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
            )
          }
          onPress={() => {
            void copyMd();
          }}
        >
          {copied ? t.downloadBar.copied : t.downloadBar.copy}
        </AppButton>
        <AppButton
          variant="secondary"
          icon={<FileJson size={15} strokeWidth={1.75} aria-hidden="true" />}
          onPress={downloadJson}
        >
          {t.downloadBar.exportJson}
        </AppButton>
        <AppButton
          variant="ghost"
          icon={<Upload size={15} strokeWidth={1.75} aria-hidden="true" />}
          onClick={() => importedFileRef.current?.click()}
        >
          {t.downloadBar.importJson}
        </AppButton>
        <input
          ref={importedFileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label={t.downloadBar.importAria}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void importJsonFile(file);
            event.target.value = "";
          }}
        />
        {resetConfirming ? (
          <span className="inline-flex items-center gap-1.5">
            <AppButton variant="secondary" size="sm" onPress={reset}>
              {t.downloadBar.confirmReset}
            </AppButton>
            <AppButton variant="ghost" size="sm" onPress={clearResetConfirm}>
              {t.downloadBar.cancel}
            </AppButton>
          </span>
        ) : (
          <AppButton
            variant="ghost"
            icon={<RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />}
            onPress={requestReset}
          >
            {t.downloadBar.reset}
          </AppButton>
        )}
      </div>

      <div data-result-reveal className="mt-4">
        <ProjectNameCard />
      </div>

      {/*
       * The file alone is inert. What makes an agent apply it is the sentence
       * that points at it — so this sits directly under the file name, where
       * the reader has just seen what the file will be called. The message is
       * already written, with the real file name inside it.
       */}
      <section
        data-result-reveal
        aria-labelledby="prompt-heading"
        className="mt-4 border border-border bg-surface p-4"
        style={{ borderRadius: "var(--app-radius-panel)" }}
      >
        <h2
          id="prompt-heading"
          className="text-[13px] font-semibold text-foreground"
        >
          {t.prompt.title}
        </h2>
        <p className="mt-1 max-w-[52rem] text-[12px] leading-relaxed text-body">
          {promptBody}
        </p>
        <div className="mt-3">
          <CopyField
            value={promptText}
            label={t.prompt.copy}
            copiedLabel={t.prompt.copied}
            variant="block"
          />
        </div>
      </section>

      <section
        data-result-reveal
        aria-labelledby="result-file-heading"
        className="mt-4 overflow-hidden border border-border bg-surface"
        style={{ borderRadius: "var(--app-radius-panel)" }}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
          <h2
            id="result-file-heading"
            className="text-xs font-bold text-foreground"
          >
            {t.home.exampleTitle}
          </h2>
          <span className="font-mono text-[11.5px] text-muted" dir="ltr">
            {interpolate(t.md.linesCount, { count: lineCount })}
          </span>
          <span className="ms-auto flex items-center gap-2">
            <span className="font-mono text-[11.5px] text-muted" dir="ltr">
              {actions.mdFileName}
            </span>
            <MarkdownViewToggle
              view={view}
              onChange={setView}
              controls="result-markdown-body"
            />
          </span>
        </div>

        <div id="result-markdown-body">
          {formatted ? (
            <MarkdownDocument
              source={markdown}
              className="max-h-[26rem] overflow-y-auto p-4 scrollbar-slim"
            />
          ) : (
            <pre
              dir="ltr"
              aria-label={t.home.previewLabel}
              className="max-h-[26rem] overflow-auto p-3 font-mono text-[11.5px] leading-relaxed text-foreground scrollbar-slim"
            >
              {markdown}
            </pre>
          )}
        </div>
      </section>

      {feedback.kind !== "idle" ? (
        <div className="mt-2">
          <Badge tone={feedback.kind === "success" ? "success" : "error"}>
            {feedback.message}
          </Badge>
        </div>
      ) : null}
    </div>
  );
}

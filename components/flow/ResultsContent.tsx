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
import { StepProgress } from "@/components/flow/StepProgress";
import { STEP_COUNT, STEPS, href, stepHref } from "@/lib/steps/registry";
import { interpolate } from "@/lib/locale";
import { cn } from "@/lib/cn";

/**
 * Final page: name the project, read the file, then download, copy or export.
 * The primary action is the same download the flow promised on home.
 */
export function ResultsContent() {
  const { t, locale } = useI18n();
  const actions = useDesignActions();
  const { markdown } = actions;
  const [open] = useState(true);
  const scope = useRef<HTMLDivElement>(null);
  const lineCount = markdown.split("\n").length;

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const tween = gsap.from(scope.current.querySelectorAll("[data-result-reveal]"), {
        y: 14,
        opacity: 0,
        duration: 0.45,
        stagger: 0.07,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
      return () => {
        tween.kill();
      };
    },
    { scope },
  );

  const { copied, busy, downloadMd, copyMd, downloadJson, importJsonFile, importedFileRef, reset, resetConfirming, requestReset, clearResetConfirm, feedback } = actions;

  return (
    <div ref={scope} className="pb-4">
      <StepProgress current={STEP_COUNT} />

      <header className="mt-4">
        <Link
          href={href(locale)}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-app-muted hover:text-app-text"
        >
          <ArrowLeft size={13} strokeWidth={1.75} aria-hidden="true" className="rtl:-scale-x-100" />
          {t.steps.backHome}
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-app-text sm:text-3xl">
          {t.home.resultHeading}
        </h1>
      </header>

      <div data-result-reveal className="mt-4">
        <ProjectNameCard />
      </div>

      <section
        data-result-reveal
        aria-labelledby="result-file-heading"
        className="mt-4 overflow-hidden border border-app-border bg-app-surface"
        style={{ borderRadius: "var(--app-radius-panel)" }}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-app-border px-3 py-2">
          <h2 id="result-file-heading" className="text-xs font-bold text-app-text">
            {t.home.exampleTitle}
          </h2>
          <span className="font-mono text-[10px] text-app-muted" dir="ltr">
            {interpolate(t.md.linesCount, { count: lineCount })}
          </span>
          <span className="ms-auto font-mono text-[10px] text-app-muted" dir="ltr">
            {actions.mdFileName}
          </span>
        </div>

        {open ? (
          <pre
            dir="ltr"
            aria-label={t.home.previewLabel}
            className="max-h-[24rem] overflow-auto p-3 font-mono text-[11px] leading-relaxed text-app-text scrollbar-slim"
          >
            {markdown}
          </pre>
        ) : null}
      </section>

      <div data-result-reveal className="mt-4 flex flex-wrap items-center gap-2">
        <AppButton
          variant="primary"
          icon={
            copied ? (
              <Check size={16} strokeWidth={2.25} aria-hidden="true" />
            ) : (
              <Download size={16} strokeWidth={1.9} aria-hidden="true" />
            )
          }
          onClick={downloadMd}
          className="px-4 py-2.5 text-sm"
        >
          {t.downloadBar.download}
        </AppButton>
        <AppButton
          variant="secondary"
          disabled={busy}
          icon={<Copy size={15} strokeWidth={1.75} aria-hidden="true" />}
          onClick={() => {
            void copyMd();
          }}
        >
          {t.downloadBar.copy}
        </AppButton>
        <AppButton
          variant="secondary"
          icon={<FileJson size={15} strokeWidth={1.75} aria-hidden="true" />}
          onClick={downloadJson}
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
            <AppButton variant="secondary" size="sm" onClick={reset}>
              {t.downloadBar.confirmReset}
            </AppButton>
            <AppButton variant="ghost" size="sm" onClick={clearResetConfirm}>
              {t.downloadBar.cancel}
            </AppButton>
          </span>
        ) : (
          <AppButton
            variant="ghost"
            icon={<RotateCcw size={15} strokeWidth={1.75} aria-hidden="true" />}
            onClick={requestReset}
          >
            {t.downloadBar.reset}
          </AppButton>
        )}
      </div>

      {feedback.kind !== "idle" ? (
        <div className="mt-2">
          <Badge tone={feedback.kind === "success" ? "success" : "error"}>
            {feedback.message}
          </Badge>
        </div>
      ) : null}

      <nav
        aria-label={t.steps.progressLabel}
        className="mt-6 border-t border-app-border pt-3"
      >
        <ol className="flex flex-wrap gap-1.5">
          {STEPS.map((step) => (
            <li key={step.id}>
              <Link
                href={stepHref(step, locale)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border border-app-border px-2 py-0.5 text-[10px] font-semibold text-app-muted hover:border-app-primary hover:text-app-primary-ink",
                )}
              >
                <span className="font-mono" dir="ltr">
                  {String(step.index).padStart(2, "0")}
                </span>
                {t.sectionMeta[step.id].title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

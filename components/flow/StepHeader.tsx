"use client";

import Link from "next/link";
import { ArrowLeft, Eye, Maximize2, Minimize2 } from "lucide-react";
import { useRef, useState } from "react";
import { useI18n } from "@/context/I18nContext";
import { ColorModeToggle } from "@/components/preview/ColorModeToggle";
import { PreviewStage } from "@/components/preview/PreviewStage";
import { ViewportToggle, type PreviewViewport } from "@/components/preview/ViewportToggle";
import { cn } from "@/lib/cn";
import type { SectionId } from "@/lib/presets";
import { STEP_COUNT, STEP_BY_ID, href } from "@/lib/steps/registry";

interface StepHeaderProps {
  stepId: SectionId;
}

/**
 * Top of every step page: breadcrumb, step title and the live preview.
 * The preview is collapsed to a strip by default so it informs without
 * pushing the controls down; it expands in place, and on phones it stays
 * pinned to the top of the scroll while you change options.
 */
export function StepHeader({ stepId }: StepHeaderProps) {
  const { t, locale } = useI18n();
  const meta = t.sectionMeta[stepId];
  const step = STEP_BY_ID[stepId];
  const [viewport, setViewport] = useState<PreviewViewport>("desktop");
  const [expanded, setExpanded] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);

  return (
    <header data-reveal-title className="min-w-0">
      <Link
        href={href(locale)}
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-app-muted hover:text-app-text"
      >
        <ArrowLeft size={13} strokeWidth={1.75} aria-hidden="true" className="rtl:-scale-x-100" />
        {t.steps.backHome}
      </Link>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-[11px] font-medium text-app-muted" dir="ltr">
          {String(step.index).padStart(2, "0")} / {String(STEP_COUNT).padStart(2, "0")}
        </span>
        <h1 className="text-xl font-bold tracking-tight text-app-text sm:text-2xl">
          {meta.title}
        </h1>
      </div>
      <p className="mt-1 max-w-prose text-[13px] leading-relaxed text-app-muted">
        {meta.summary}
      </p>

      <div
        className="mt-3 overflow-hidden border border-app-border bg-app-bg dot-grid sticky top-0 z-20 shadow-[0_1px_0_rgba(0,0,0,0.04)] lg:static lg:z-auto lg:shadow-none"
        style={{ borderRadius: "var(--app-radius-panel)" }}
      >
        <div className="flex items-center gap-1.5 border-b border-app-border bg-app-surface/95 px-2.5 py-1.5 backdrop-blur">
          <Eye size={13} strokeWidth={1.75} aria-hidden="true" className="text-app-muted" />
          <span className="truncate text-[11px] font-semibold text-app-muted">
            {t.preview.liveLabel}
          </span>
          <div className="ms-auto flex items-center gap-1.5">
            <ColorModeToggle />
            <ViewportToggle
              value={viewport}
              onChange={setViewport}
              labels={{ desktop: t.preview.viewDesktop, mobile: t.preview.viewMobile }}
            />
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls="step-preview-stage"
              aria-label={expanded ? t.preview.collapse : t.preview.expand}
              title={expanded ? t.preview.collapse : t.preview.expand}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-app-muted transition-colors hover:bg-app-muted-bg hover:text-app-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary"
            >
              {expanded ? (
                <Minimize2 size={13} strokeWidth={1.9} aria-hidden="true" />
              ) : (
                <Maximize2 size={13} strokeWidth={1.9} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div
          id="step-preview-stage"
          className={cn(
            "overflow-hidden transition-[max-height] duration-300 ease-out",
            expanded ? "max-h-[34rem]" : "max-h-[15rem]",
          )}
        >
          <PreviewStage viewport={viewport} surfaceRef={surfaceRef} />
        </div>
      </div>
    </header>
  );
}

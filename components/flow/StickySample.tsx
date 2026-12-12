"use client";

import { useRef, useState } from "react";
import { ChevronDown, Eye } from "lucide-react";
import type { SectionId } from "@/lib/presets";
import { useI18n } from "@/context/I18nContext";
import { ColorModeToggle } from "@/components/preview/ColorModeToggle";
import { PreviewStage } from "@/components/preview/PreviewStage";
import { ViewportToggle, type PreviewViewport } from "@/components/preview/ViewportToggle";
import { cn } from "@/lib/cn";

interface StickySampleProps {
  stepId: SectionId;
  /** Rendered by the step (a per-step result sample). */
  children: React.ReactNode;
}

/**
 * The result column. On large screens it is pinned next to the options, so
 * scrolling the choices never scrolls the example away: the example stays put
 * and only the options move. On phones it collapses to a single toggle, which
 * is the only sane use of vertical space on a small screen.
 */
export function StickySample({ stepId, children }: StickySampleProps) {
  const { t } = useI18n();
  const [viewport, setViewport] = useState<PreviewViewport>("desktop");
  const [openOnMobile, setOpenOnMobile] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);

  return (
    <div
      data-step-reveal
      className="min-w-0 lg:sticky lg:top-3 lg:max-h-[calc(100dvh-1.5rem)] lg:self-start lg:overflow-y-auto lg:pb-1 scrollbar-slim"
    >
      <div
        className="overflow-hidden border border-app-border bg-app-surface"
        style={{ borderRadius: "var(--app-radius-panel)" }}
      >
        <div className="flex items-center gap-2 border-b border-app-border px-3 py-2">
          <h2 className="min-w-0 flex-1 truncate text-xs font-bold text-app-text">
            {t.sectionMeta[stepId].sample}
          </h2>
          <div className="hidden items-center gap-1.5 sm:flex">
            <ColorModeToggle />
            <ViewportToggle
              value={viewport}
              onChange={setViewport}
              labels={{ desktop: t.preview.viewDesktop, mobile: t.preview.viewMobile }}
            />
          </div>
          <button
            type="button"
            onClick={() => setOpenOnMobile((value) => !value)}
            aria-expanded={openOnMobile}
            aria-controls="sticky-sample-body"
            className="inline-flex cursor-pointer items-center gap-1 rounded-[7px] px-1.5 py-1 text-[11px] font-semibold text-app-muted hover:bg-app-muted-bg hover:text-app-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary lg:hidden"
          >
            <Eye size={13} strokeWidth={1.9} aria-hidden="true" />
            {openOnMobile ? t.preview.collapse : t.preview.expand}
            <ChevronDown
              size={13}
              strokeWidth={2}
              aria-hidden="true"
              className={cn("transition-transform", openOnMobile && "rotate-180")}
            />
          </button>
        </div>

        <div
          id="sticky-sample-body"
          className={cn("p-3", !openOnMobile && "hidden lg:block")}
        >
          {children}
        </div>
      </div>

      {/* The live product preview, available on demand from the same column. */}
      <details className="group mt-2 hidden lg:block">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-[var(--app-radius-control)] border border-app-border bg-app-surface px-2.5 py-1.5 text-[11px] font-semibold text-app-muted hover:text-app-text">
          <Eye size={12} strokeWidth={1.9} aria-hidden="true" />
          {t.preview.title}
          <ChevronDown
            size={12}
            strokeWidth={2}
            aria-hidden="true"
            className="ms-auto transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="mt-1.5 overflow-hidden border border-app-border bg-app-bg dot-grid" style={{ borderRadius: "var(--app-radius-control)" }}>
          <PreviewStage viewport={viewport} surfaceRef={surfaceRef} />
        </div>
      </details>
    </div>
  );
}

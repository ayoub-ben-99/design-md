"use client";

import type { RefObject } from "react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { resolveDirection } from "@/lib/theme";
import { PreviewSpecimen } from "@/components/preview/PreviewSpecimen";
import { VIEWPORT_WIDTH, type PreviewViewport } from "@/components/preview/ViewportToggle";

interface PreviewStageProps {
  viewport: PreviewViewport;
  surfaceRef: RefObject<HTMLDivElement | null>;
  onPrimaryAction?: () => void;
}

/**
 * Scrollable frame around the preview surface. The generated tokens are set as
 * CSS variables here so they never leak into the builder chrome.
 */
export function PreviewStage({ viewport, surfaceRef, onPrimaryAction }: PreviewStageProps) {
  const { state, varsStyle } = useDesign();
  const { locale } = useI18n();

  return (
    <div className="max-h-[52vh] overflow-y-auto px-3 pb-3 scrollbar-slim sm:max-h-[56vh] lg:max-h-[calc(100dvh-10rem)] lg:px-4 lg:pb-4">
      <div
        className="mx-auto w-full overflow-hidden border border-border dot-grid"
        style={{
          maxWidth: VIEWPORT_WIDTH[viewport],
          borderRadius: "calc(var(--app-radius-panel) - 4px)",
          transition: "max-width 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div
          id="preview-surface"
          ref={surfaceRef}
          dir={resolveDirection(state.direction, locale)}
          className="w-full"
          style={{
            ...varsStyle,
            backgroundColor: "var(--color-background)",
            color: "var(--color-text)",
            fontFamily: "var(--font-body)",
          }}
        >
          <PreviewSpecimen onPrimaryAction={onPrimaryAction} />
        </div>
      </div>
    </div>
  );
}

"use client";

import type { RefObject } from "react";
import { useDesign } from "@/context/DesignContext";
import { usePreviewDirection } from "@/hooks/usePreviewCopy";
import { PreviewSpecimen } from "@/components/preview/PreviewSpecimen";
interface PreviewStageProps {
  surfaceRef: RefObject<HTMLDivElement | null>;
  onPrimaryAction?: () => void;
}

/**
 * Scrollable frame around the preview surface, shown at the width it will have
 * in production. The generated tokens are set as CSS variables here so they
 * never leak into the builder chrome.
 */
export function PreviewStage({
  surfaceRef,
  onPrimaryAction,
}: PreviewStageProps) {
  const { varsStyle } = useDesign();
  const dir = usePreviewDirection();

  return (
    <div className="max-h-[52vh] overflow-y-auto px-3 pb-3 scrollbar-slim sm:max-h-[56vh] lg:max-h-[calc(100dvh-10rem)] lg:px-4 lg:pb-4">
      <div
        className="mx-auto w-full overflow-hidden border border-border dot-grid"
        style={{ borderRadius: "calc(var(--app-radius-panel) - 4px)" }}
      >
        <div
          id="preview-surface"
          ref={surfaceRef}
          dir={dir}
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

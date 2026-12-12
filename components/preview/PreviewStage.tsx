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
 * Frame around the preview surface, shown at the width it will have in
 * production. The generated tokens are set as CSS variables here so they never
 * leak into the builder chrome.
 *
 * This frame deliberately does **not** scroll. It used to carry its own
 * `max-height` + `overflow-y-auto`, nested inside the sample panel which is
 * already a scroller on large screens — so a wheel over the preview hit two
 * scroll containers and the panel showed two scrollbars side by side. One
 * surface, one scroll: the panel owns it, this only sets the width and the
 * frame.
 */
export function PreviewStage({
  surfaceRef,
  onPrimaryAction,
}: PreviewStageProps) {
  const { varsStyle } = useDesign();
  const dir = usePreviewDirection();

  return (
    <div className="px-1 pb-1 lg:px-2 lg:pb-2">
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

"use client";

import { X } from "lucide-react";
import { dialogSurface } from "@/components/preview/previewStyles";
import { PreviewActionButton } from "@/components/preview/PreviewActionButton";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { useDesign } from "@/context/DesignContext";

interface PreviewDialogProps {
  open: boolean;
  onClose: () => void;
}

/** Dialog sample: Escape and backdrop dismissal, focusable close button. */
export function PreviewDialog({ open, onClose }: PreviewDialogProps) {
  const { state } = useDesign();
  const c = usePreviewCopy();
  const iconProps = { size: state.iconSize, strokeWidth: state.iconStroke };

  if (!open) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ backgroundColor: "var(--color-scrim)" }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="preview-dialog-title"
        style={dialogSurface}
        className="w-full max-w-sm"
      >
        <div className="flex items-start justify-between gap-3">
          <h4
            id="preview-dialog-title"
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "var(--text-lg)",
              fontWeight: 700,
            }}
          >
            {c.dialogTitle}
          </h4>
          <button
            type="button"
            aria-label={c.dialogClose}
            onClick={onClose}
            style={{ color: "var(--color-muted)", borderRadius: "var(--radius-sm)" }}
            className="inline-flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          >
            <X {...iconProps} aria-hidden="true" />
          </button>
        </div>
        <p
          style={{
            color: "var(--color-muted)",
            fontSize: "var(--text-sm)",
            lineHeight: "var(--leading-normal)",
            marginTop: 8,
          }}
        >
          {c.dialogBody}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <PreviewActionButton styleKey="ghost" sizeKey={state.buttonSize} onClick={onClose}>
            {c.cancel}
          </PreviewActionButton>
          <PreviewActionButton
            styleKey={state.buttonStyle}
            sizeKey={state.buttonSize}
            onClick={onClose}
          >
            {c.confirm}
          </PreviewActionButton>
        </div>
      </div>
    </div>
  );
}

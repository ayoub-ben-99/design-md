"use client";

import { Check, Copy, Download, FileJson, RotateCcw, Upload } from "lucide-react";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { AppButton } from "@/components/ui/AppButton";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import type { DesignActions } from "@/hooks/useDesignActions";

function CheckGlyph({ visible }: { visible: boolean }) {
  const scope = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (!visible || !scope.current || prefersReducedMotion()) return;
      const tween = gsap.fromTo(
        scope.current,
        { scale: 0.3, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(2)" },
      );
      return () => {
        tween.kill();
      };
    },
    { scope, dependencies: [visible], revertOnUpdate: true },
  );

  return (
    <span ref={scope} className="inline-flex">
      <Check size={12} strokeWidth={2.75} aria-hidden="true" />
    </span>
  );
}

export function DownloadBar({ actions }: { actions: DesignActions }) {
  const { t } = useI18n();
  const {
    feedback,
    busy,
    copied,
    downloadMd,
    copyMd,
    downloadJson,
    requestReset,
    clearResetConfirm,
    reset,
    resetConfirming,
    importJsonFile,
    importedFileRef,
  } = actions;

  return (
    <div
      aria-label={t.downloadBar.ariaLabel}
      role="toolbar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-app-border bg-app-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[var(--app-shadow-floating)] backdrop-blur-md sm:px-6 lg:px-6">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2">
        <AppButton
          variant="primary"
          icon={<Download size={16} strokeWidth={1.75} aria-hidden="true" />}
          onClick={downloadMd}
        >
          {t.downloadBar.download}
        </AppButton>
        <AppButton
          variant="secondary"
          disabled={busy}
          icon={
            copied ? (
              <Check size={16} strokeWidth={2.25} aria-hidden="true" />
            ) : (
              <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
            )
          }
          onClick={() => {
            void copyMd();
          }}
        >
          {copied ? t.downloadBar.copied : t.downloadBar.copy}
        </AppButton>
        <AppButton
          variant="secondary"
          icon={<FileJson size={16} strokeWidth={1.75} aria-hidden="true" />}
          onClick={downloadJson}
        >
          {t.downloadBar.exportJson}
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
        <AppButton
          variant="ghost"
          icon={<Upload size={16} strokeWidth={1.75} aria-hidden="true" />}
          onClick={() => importedFileRef.current?.click()}
        >
          {t.downloadBar.importJson}
        </AppButton>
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
            icon={<RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />}
            onClick={requestReset}
          >
            {t.downloadBar.reset}
          </AppButton>
        )}
        <div className="ms-auto flex min-h-8 min-w-0 items-center" aria-live="polite">
          {feedback.kind !== "idle" ? (
            <Badge
              tone={feedback.kind === "success" ? "success" : "error"}
              className={cn("max-w-[18rem]")}
              icon={feedback.kind === "success" ? <CheckGlyph visible /> : undefined}
            >
              {feedback.message}
            </Badge>
          ) : (
            <span className="text-[11px] text-app-muted">{t.downloadBar.localNote}</span>
          )}
        </div>
      </div>
    </div>
  );
}

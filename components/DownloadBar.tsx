"use client";

import { Check, Copy, Download, FileJson, RotateCcw, Upload } from "lucide-react";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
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
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-app-border bg-app-surface/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[var(--app-shadow-floating)] backdrop-blur-md sm:px-6 lg:px-6">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-2">
        <AppButton
          variant="primary"
          icon={<Download size={16} strokeWidth={1.75} aria-hidden="true" />}
          onClick={downloadMd}
        >
          تحميل design.md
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
          {copied ? "تم النسخ" : "نسخ المحتوى"}
        </AppButton>
        <AppButton
          variant="secondary"
          icon={<FileJson size={16} strokeWidth={1.75} aria-hidden="true" />}
          onClick={downloadJson}
        >
          تصدير JSON
        </AppButton>
        <input
          ref={importedFileRef}
          type="file"
          accept="application/json,.json"
          className="sr-only"
          aria-label="ملف JSON لاستيراد الحالة"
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
          استيراد JSON
        </AppButton>
        {resetConfirming ? (
          <span className="inline-flex items-center gap-1.5">
            <AppButton variant="secondary" size="sm" onClick={reset}>
              تأكيد إعادة الضبط
            </AppButton>
            <AppButton variant="ghost" size="sm" onClick={clearResetConfirm}>
              إلغاء
            </AppButton>
          </span>
        ) : (
          <AppButton
            variant="ghost"
            icon={<RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />}
            onClick={requestReset}
          >
            إعادة ضبط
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
            <span className="text-[11px] text-app-muted">
              كل شيء محلي — لا يُرسل أي محتوى إلى خادم.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

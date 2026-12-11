"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useDesign } from "@/context/DesignContext";
import { generateDesignMd } from "@/lib/generateDesignMd";
import { buildJsonExport } from "@/lib/exportBlocks";
import { sanitizeState } from "@/lib/designState";
import {
  copyTextToClipboard,
  designFileName,
  downloadTextFile,
} from "@/lib/download";

export type FeedbackKind = "idle" | "success" | "error";

export interface Feedback {
  kind: FeedbackKind;
  message: string;
}

export interface DesignActions {
  markdown: string;
  mdFileName: string;
  feedback: Feedback;
  busy: boolean;
  copied: boolean;
  downloadMd: () => void;
  copyMd: () => Promise<void>;
  downloadJson: () => void;
  reset: () => void;
  clearResetConfirm: () => void;
  requestReset: () => void;
  resetConfirming: boolean;
  importJsonFile: (file: File) => Promise<void>;
  importedFileRef: React.RefObject<HTMLInputElement | null>;
}

const IDLE: Feedback = { kind: "idle", message: "" };

export function useDesignActions(): DesignActions {
  const { state, resetDesign, importDesign } = useDesign();
  const [feedback, setFeedback] = useState<Feedback>(IDLE);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resetConfirming, setResetConfirming] = useState(false);
  const timerRef = useRef<number | null>(null);
  const importedFileRef = useRef<HTMLInputElement | null>(null);

  const markdown = useMemo(() => generateDesignMd(state), [state]);
  const mdFileName = designFileName(state.projectName, "md");

  const report = useCallback((kind: FeedbackKind, message: string) => {
    setFeedback({ kind, message });
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const duration = kind === "success" ? 2600 : 4200;
    timerRef.current = window.setTimeout(() => setFeedback(IDLE), duration);
  }, []);

  const downloadMd = useCallback(() => {
    const result = downloadTextFile(markdown, mdFileName);
    report(
      result.ok ? "success" : "error",
      result.ok ? `تم تحميل ${mdFileName}` : (result.error ?? "تعذر تحميل الملف."),
    );
  }, [markdown, mdFileName, report]);

  const copyMd = useCallback(async () => {
    setBusy(true);
    const result = await copyTextToClipboard(markdown);
    report(
      result.ok ? "success" : "error",
      result.ok ? "تم نسخ محتوى design.md" : (result.error ?? "تعذر النسخ."),
    );
    if (result.ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
    setBusy(false);
  }, [markdown, report]);

  const downloadJson = useCallback(() => {
    const result = downloadTextFile(
      buildJsonExport(state),
      designFileName(state.projectName, "json"),
      "application/json;charset=utf-8",
    );
    report(
      result.ok ? "success" : "error",
      result.ok ? "تم تصدير الحالة JSON" : (result.error ?? "تعذر التصدير."),
    );
  }, [state, report]);

  const reset = useCallback(() => {
    resetDesign();
    setResetConfirming(false);
    report("success", "تمت إعادة الضبط إلى القيم الافتراضية");
  }, [resetDesign, report]);

  const requestReset = useCallback(() => setResetConfirming(true), []);
  const clearResetConfirm = useCallback(() => setResetConfirming(false), []);

  const importJsonFile = useCallback(
    async (file: File) => {
      setBusy(true);
      try {
        const text = await file.text();
        const parsed: unknown = JSON.parse(text);
        const payload =
          typeof parsed === "object" && parsed !== null && "design" in parsed
            ? (parsed as { design: unknown }).design
            : parsed;
        const ok = sanitizeState(payload) !== null && importDesign(payload);
        report(
          ok ? "success" : "error",
          ok ? "تم استيراد الحالة بنجاح" : "ملف JSON غير صالح لنظام التصميم.",
        );
      } catch {
        report("error", "تعذر قراءة ملف JSON.");
      } finally {
        setBusy(false);
      }
    },
    [importDesign, report],
  );

  return {
    markdown,
    mdFileName,
    feedback,
    busy,
    copied,
    downloadMd,
    copyMd,
    downloadJson,
    reset,
    requestReset,
    clearResetConfirm,
    resetConfirming,
    importJsonFile,
    importedFileRef,
  };
}

export type DownloadErrorCode =
  | "fileError"
  | "clipboardUnsupported"
  | "clipboardError";

export interface DownloadResult {
  ok: boolean;
  errorCode?: DownloadErrorCode;
}

export function downloadTextFile(
  content: string,
  fileName: string,
  mimeType = "text/markdown;charset=utf-8",
): DownloadResult {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true };
  } catch {
    return { ok: false, errorCode: "fileError" };
  }
}

export async function copyTextToClipboard(text: string): Promise<DownloadResult> {
  try {
    if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
      return { ok: false, errorCode: "clipboardUnsupported" };
    }
    await navigator.clipboard.writeText(text);
    return { ok: true };
  } catch {
    return { ok: false, errorCode: "clipboardError" };
  }
}

/** File-safe slug used for `project-name-design.md`. */
export function designFileName(projectName: string, extension: "md" | "json"): string {
  const base = projectName
    .trim()
    .toLowerCase()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 60);
  const safeBase = base.length > 0 ? base : "design";
  return `${safeBase}-design.${extension}`;
}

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

/**
 * File-safe slug used for `project-name-design.md`.
 *
 * The suffix is only added when the name does not already end in it: a project
 * called "Design" used to produce `design-design.md`, and "Design.md" produced
 * `design.md-design.md`. The suffix is a hint about the file's contents, not
 * something the reader should have to de-duplicate by hand.
 */
export function designFileName(projectName: string, extension: "md" | "json"): string {
  const base = projectName
    .trim()
    .toLowerCase()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .replace(/\.md$/, "")
    .replace(/-design$/, "")
    .slice(0, 60);

  /*
   * `anchor.download` is not guaranteed to survive a round trip. Chromium
   * silently replaces any filename that is not pure ASCII with the literal
   * string "download" — no extension, no relationship to the project — so an
   * Arabic project name, which is the default locale here, downloaded as
   * `download`. Keep Latin letters and digits, and fall back to "design" when a
   * name has nothing that can be spelled in ASCII.
   */
  const ascii = base.replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-+|-+$/g, "");

  const safeBase = ascii.length > 0 ? ascii : "design";
  /* A name that is *just* "design" would otherwise read `design-design`. */
  return safeBase === "design" ? `design.${extension}` : `${safeBase}-design.${extension}`;
}

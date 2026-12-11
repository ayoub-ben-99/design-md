"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { designFileName } from "@/lib/download";

/** Project name input on the results page; it feeds the downloaded filename. */
export function ProjectNameCard() {
  const { state, dispatch } = useDesign();
  const { t } = useI18n();
  const fileName = designFileName(state.projectName, "md");

  return (
    <div
      className="border border-app-border bg-app-surface p-4"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 flex-1">
          <label htmlFor="project-name" className="block text-xs font-semibold text-app-text">
            {t.project.label}
          </label>
          <input
            id="project-name"
            type="text"
            value={state.projectName}
            onChange={(event) =>
              dispatch({ type: "setProjectName", value: event.target.value })
            }
            maxLength={80}
            placeholder={t.project.placeholder}
            autoComplete="off"
            className="mt-1.5 block w-full border border-app-border-strong bg-app-surface px-3 py-2 text-sm font-semibold text-app-text placeholder:font-normal placeholder:text-app-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary"
            style={{ borderRadius: "var(--app-radius-control)" }}
          />
        </div>
        <div className="shrink-0">
          <span className="block text-[10px] font-semibold text-app-muted">
            {t.project.fileName}
          </span>
          <code
            className="mt-1.5 block max-w-[16rem] truncate border border-app-border bg-app-muted-bg px-2.5 py-2 font-mono text-[11px] text-app-text"
            style={{ borderRadius: "var(--app-radius-control)" }}
            dir="ltr"
            title={fileName}
          >
            {fileName}
          </code>
        </div>
      </div>
      <p className="mt-2 text-[11px] text-app-muted">{t.project.hint}</p>
    </div>
  );
}

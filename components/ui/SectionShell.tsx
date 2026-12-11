"use client";

import type { ReactNode } from "react";
import { useI18n } from "@/context/I18nContext";
import { interpolate } from "@/lib/locale";

interface SectionShellProps {
  id: string;
  index: number;
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}

export function SectionShell({
  id,
  index,
  title,
  description,
  icon,
  children,
}: SectionShellProps) {
  const { t } = useI18n();

  return (
    <section
      id={`section-${id}`}
      aria-labelledby={`heading-${id}`}
      data-option-card
      className="border border-app-border bg-app-surface p-4 sm:p-5"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <header className="mb-4 flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center border border-app-border bg-app-muted-bg text-app-muted"
          style={{ borderRadius: "calc(var(--app-radius-control) - 1px)" }}
        >
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={`heading-${id}`}
            className="flex items-center gap-2 text-sm font-bold text-app-text sm:text-base"
          >
            <span className="font-mono text-[11px] font-medium text-app-muted">
              {String(index + 1).padStart(2, "0")}
            </span>
            {title}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-app-muted sm:text-[13px]">
            {description}
          </p>
        </div>
        <a
          href={`#section-${id}`}
          className="sr-only focus:not-sr-only focus:rounded focus:bg-app-muted-bg focus:px-2 focus:py-1 focus:text-xs focus:text-app-text"
        >
          {interpolate(t.nav.directLink, { title })}
        </a>
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

"use client";

import type { ReactNode } from "react";

interface SectionShellProps {
  id: string;
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
}

export function SectionShell({
  id,
  title,
  description,
  icon,
  children,
}: SectionShellProps) {
  return (
    <section
      id={`section-${id}`}
      aria-labelledby={`heading-${id}`}
      data-option-card
      className="border border-app-border bg-app-surface p-4 sm:p-5"
      style={{ borderRadius: "var(--app-radius-panel)" }}
    >
      <h2 id={`heading-${id}`} className="sr-only">
        {title}
      </h2>
      <header className="mb-4 flex items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center border border-app-border bg-app-muted-bg text-app-muted"
          style={{ borderRadius: "calc(var(--app-radius-control) - 1px)" }}
        >
          {icon}
        </span>
        <p className="min-w-0 flex-1 pt-1.5 text-xs leading-relaxed text-app-muted">
          {description}
        </p>
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

"use client";

import { Check, Download, Sparkles } from "lucide-react";
import { useI18n } from "@/context/I18nContext";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";

export function BuilderHeader() {
  const { t } = useI18n();

  return (
    <header className="flex flex-col gap-4 pb-1 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <div
          data-reveal="badge"
          className="inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-surface px-2.5 py-1 text-[11px] font-semibold text-app-muted"
        >
          <Sparkles size={13} strokeWidth={1.75} aria-hidden="true" className="text-app-primary" />
          {t.header.badge}
        </div>
        <h1
          data-hero-title
          data-reveal="title"
          className="mt-3 text-2xl font-bold tracking-tight text-app-text sm:text-3xl lg:text-[2.1rem] lg:leading-[1.15]"
        >
          {t.header.title}{" "}
          <span className="whitespace-nowrap font-mono text-app-primary-ink">
            {t.header.titleAccent}
          </span>
        </h1>
        <p
          data-reveal="subtitle"
          className="mt-2 max-w-xl text-sm leading-relaxed text-app-muted sm:text-[15px]"
        >
          {t.header.subtitle}
        </p>
      </div>

      <div className="flex flex-col gap-3 lg:items-end">
        <LanguageSwitch />
        <ul data-reveal="checks" className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {t.header.checks.map((item) => (
            <li
              key={item}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-app-muted"
            >
              <span
                aria-hidden="true"
                className="flex h-4 w-4 items-center justify-center rounded-full bg-app-success-soft text-app-success"
              >
                <Check size={11} strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
          <li className="inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-surface px-2.5 py-1 text-[11px] font-semibold text-app-muted">
            <Download size={12} strokeWidth={1.75} aria-hidden="true" />
            {t.header.localBadge}
          </li>
        </ul>
      </div>
    </header>
  );
}

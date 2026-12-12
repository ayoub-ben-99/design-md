"use client";

import Link from "next/link";
import { FileCode2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { cn } from "@/lib/cn";
import { href } from "@/lib/steps/registry";

/**
 * Minimal top bar. It carries only three things: the identity link home, the
 * step count while inside a step, and the language switch. Everything else
 * lives in the page so the flow stays calm.
 */
export function FlowHeader() {
  const { t, locale } = useI18n();
  const pathname = usePathname();

  return (
    <header className="mx-auto w-full max-w-6xl px-4 pb-3 pt-4 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={href(locale)}
          className="inline-flex min-w-0 items-center gap-2 rounded-md text-app-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center border border-app-border bg-app-surface text-app-primary-ink"
            style={{ borderRadius: "9px" }}
          >
            <FileCode2 size={16} strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-bold leading-tight">
              {t.header.brand}
            </span>
            <span className="block font-mono text-[10px] leading-tight text-app-muted" dir="ltr">
              design.md
            </span>
          </span>
        </Link>

        <nav aria-label={t.steps.progressLabel} className="flex items-center gap-2">
          <Link
            href={href(locale)}
            className={cn(
              "hidden rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex",
              pathname === "/" ? "bg-app-muted-bg text-app-text" : "text-app-muted hover:text-app-text",
            )}
          >
            {t.steps.backHome}
          </Link>
          <LanguageSwitch />
        </nav>
      </div>
    </header>
  );
}

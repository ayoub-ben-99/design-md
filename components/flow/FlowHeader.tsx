"use client";

import Link from "next/link";
import { FileCode2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { LanguageSelect } from "@/components/ui/LanguageSelect";
import { cn } from "@/lib/cn";
import { href } from "@/lib/steps/registry";

/**
 * Framer-style top bar: a monogram tile, the wordmark, and nothing else except
 * the language select. On a black canvas the chrome stays silent so the page
 * statement leads.
 */
export function FlowHeader() {
  const { t, locale } = useI18n();
  const pathname = usePathname();

  return (
    <header className="mx-auto w-full max-w-6xl px-5 pb-2 pt-5 sm:px-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={href(locale)}
          className="inline-flex min-w-0 items-center gap-2.5 rounded-[10px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-foreground text-background"
          >
            <FileCode2 size={16} strokeWidth={2} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium leading-tight tracking-[-0.02em]">
              {t.header.brand}
            </span>
            <span className="block font-mono text-[10px] leading-tight text-muted" dir="ltr">
              design.md
            </span>
          </span>
        </Link>

        <nav aria-label={t.steps.progressLabel} className="flex items-center gap-2">
          <Link
            href={href(locale)}
            className={cn(
              "hidden rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors sm:inline-flex",
              pathname === `/${locale}`
                ? "bg-surface text-foreground"
                : "text-muted hover:bg-surface hover:text-foreground",
            )}
          >
            {t.steps.backHome}
          </Link>
          <LanguageSelect />
        </nav>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { House } from "lucide-react";
import { usePathname } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { LanguageSelect } from "@/components/ui/LanguageSelect";
import { BrandMark } from "@/components/ui/BrandMark";
import { href } from "@/lib/steps/registry";
import { cn } from "@/lib/cn";

/**
 * Framer-style top bar.
 *
 * The chrome adapts to where you are instead of showing every control always:
 *
 * - On the home page there is nowhere to go back to, so the home control is
 *   gone entirely — only the identity and the language select remain.
 * - Inside the flow it appears, as an icon only, so it never competes with the
 *   step content for attention.
 *
 * The brand is always a link home, which is the conventional way back. It is
 * the owner's own mark (`app/icon.svg`) with the favicon's dark tile dropped:
 * the chrome is already near-black, so the tile only drew a box around it.
 */
export function FlowHeader() {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const isHome = pathname === `/${locale}`;

  return (
    <header className="mx-auto w-full max-w-6xl px-5 pb-2 pt-5 sm:px-8">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={href(locale)}
          className="inline-flex min-w-0 items-center gap-2.5 rounded-[10px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <BrandMark className="text-foreground" />
          <span className="min-w-0">
            <span className="block truncate text-[13px] font-medium leading-tight tracking-[-0.02em]">
              {t.header.brand}
            </span>
            <span className="block font-mono text-[11.5px] leading-tight text-muted" dir="ltr">
              design.md
            </span>
          </span>
        </Link>

        <nav aria-label={t.steps.progressLabel} className="flex items-center gap-2">
          {!isHome ? (
            <Link
              href={href(locale)}
              prefetch
              aria-label={t.steps.backHome}
              title={t.steps.backHome}
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-[var(--radius-item)] border border-border text-muted transition-colors",
                "hover:border-foreground/25 hover:bg-surface hover:text-foreground",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
              )}
            >
              <House size={15} strokeWidth={1.9} aria-hidden="true" />
            </Link>
          ) : null}

          <LanguageSelect />
        </nav>
      </div>
    </header>
  );
}

"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FlowHeader } from "@/components/flow/FlowHeader";
import { useI18n } from "@/context/I18nContext";
import { useEffect } from "react";

/**
 * Chrome shared by every page of the guided flow: the header, the page body
 * and a quiet footer. The header stays compact so the step content leads.
 */
export function FlowShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useI18n();

  // Each route is a fresh page, so reset the scroll position on navigation.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <FlowHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10 sm:px-6">
        {children}
      </main>
      <FlowFooter />
    </div>
  );
}

function FlowFooter() {
  const { t } = useI18n();
  return (
    <footer className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-app-border pt-3 text-[11px] text-app-muted">
        <span>{t.footer.tagline}</span>
        <span className="font-mono" dir="ltr">
          design.md
        </span>
      </div>
    </footer>
  );
}

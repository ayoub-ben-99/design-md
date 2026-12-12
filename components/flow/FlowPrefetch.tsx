"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useI18n } from "@/context/I18nContext";
import { RESULTS_PATH, STEPS, href, stepHref } from "@/lib/steps/registry";

/**
 * Warms the next few step routes while the visitor is reading the current one.
 *
 * Next only prefetches links that are already in the viewport, and a step page
 * shows just two of them, so moving forward still paid a full payload fetch at
 * click time. Prefetching the whole flow here is cheap — nine small static
 * payloads — and turns every "Next" into a swap that has nothing left to wait
 * for.
 */
export function FlowPrefetch() {
  const router = useRouter();
  const { locale } = useI18n();

  useEffect(() => {
    // Wait for the current page to settle before spending bandwidth on others.
    const timer = window.setTimeout(() => {
      router.prefetch(href(locale, RESULTS_PATH));
      for (const step of STEPS) {
        router.prefetch(stepHref(step, locale));
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [router, locale]);

  return null;
}

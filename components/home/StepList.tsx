"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  ArrowUpRight,
  Layers,
  LayoutGrid,
  MousePointerClick,
  Palette,
  Ruler,
  Shapes,
  Square,
  Type,
  Zap,
} from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useI18n } from "@/context/I18nContext";
import { STEPS, stepHref } from "@/lib/steps/registry";
import type { SectionId } from "@/lib/presets";

const ICONS: Record<SectionId, typeof Type> = {
  fonts: Type,
  colors: Palette,
  shadows: Layers,
  radii: Square,
  spacing: Ruler,
  buttons: MousePointerClick,
  motion: Zap,
  icons: Shapes,
  layout: LayoutGrid,
};

/**
 * The nine steps as a quiet numbered list. Hover lifts one row; the number and
 * the icon already say where you are, so no extra badges are needed.
 */
export function StepList() {
  const { t, locale } = useI18n();
  const scope = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const rows = scope.current.querySelectorAll<HTMLElement>("[data-step-row]");
      const tween = gsap.from(rows, {
        y: 10,
        opacity: 0,
        duration: 0.42,
        stagger: 0.045,
        delay: 0.15,
        ease: "power2.out",
        clearProps: "transform,opacity",
      });
      return () => {
        tween.kill();
      };
    },
    { scope, revertOnUpdate: true },
  );

  return (
    <ol ref={scope} className="overflow-hidden rounded-[var(--app-radius-panel)] border border-border bg-surface">
      {STEPS.map((step) => {
        const Icon = ICONS[step.id];
        const meta = t.sectionMeta[step.id];
        return (
          <li key={step.id} data-step-row className="border-b border-separator last:border-b-0">
            <Link
              href={stepHref(step, locale)}
              className="group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border border-border bg-surface-secondary text-muted transition-colors group-hover:border-foreground/25 group-hover:text-foreground"
                aria-hidden="true"
              >
                <Icon size={15} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-[10px] text-muted" dir="ltr">
                    {String(step.index).padStart(2, "0")}
                  </span>
                  <span className="truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
                    {meta.title}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-muted">
                  {meta.summary}
                </span>
              </span>
              <ArrowUpRight
                size={15}
                strokeWidth={1.75}
                aria-hidden="true"
                className="shrink-0 text-border transition-colors group-hover:text-foreground rtl:-scale-x-100"
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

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
    <ol ref={scope} className="divide-y divide-app-border border-y border-app-border">
      {STEPS.map((step) => {
        const Icon = ICONS[step.id];
        const meta = t.sectionMeta[step.id];
        return (
          <li key={step.id} data-step-row>
            <Link
              href={stepHref(step, locale)}
              className="group flex items-center gap-3 py-3 transition-colors hover:bg-app-muted-bg/50"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-app-border bg-app-surface text-app-muted transition-colors group-hover:border-app-primary group-hover:text-app-primary-ink"
                style={{ borderRadius: "10px" }}
                aria-hidden="true"
              >
                <Icon size={16} strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="font-mono text-[10px] text-app-muted" dir="ltr">
                    {String(step.index).padStart(2, "0")}
                  </span>
                  <span className="truncate text-[13px] font-bold text-app-text">
                    {meta.title}
                  </span>
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-app-muted">
                  {meta.summary}
                </span>
              </span>
              <ArrowUpRight
                size={15}
                strokeWidth={1.75}
                aria-hidden="true"
                className="shrink-0 text-app-border-strong transition-colors group-hover:text-app-primary rtl:-scale-x-100"
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

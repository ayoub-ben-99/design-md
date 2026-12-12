"use client";

import Link from "next/link";
import { useRef } from "react";
import {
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
 * The nine steps as a compact grid of tiles.
 *
 * A vertical list of nine rows made the home page tall and pushed the preview
 * far below the fold. Tiles keep the same information in a third of the height,
 * and the stagger reads as the system assembling itself rather than as a menu.
 */
export function StepList() {
  const { t, locale } = useI18n();
  const scope = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      if (!scope.current || prefersReducedMotion()) return;
      const tiles = scope.current.querySelectorAll<HTMLElement>("[data-step-tile]");
      const tween = gsap.from(tiles, {
        y: 14,
        opacity: 0,
        duration: 0.42,
        stagger: { each: 0.04, from: "start" },
        delay: 0.18,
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
    <ul
      ref={scope}
      className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-3"
    >
      {STEPS.map((step) => {
        const Icon = ICONS[step.id];
        const meta = t.sectionMeta[step.id];
        return (
          <li key={step.id} data-step-tile>
            <Link
              href={stepHref(step, locale)}
              prefetch
              className="group flex h-full flex-col gap-2 rounded-[var(--app-radius-panel)] border border-border bg-surface p-3.5 transition-colors hover:border-foreground/20 hover:bg-surface-secondary"
            >
              <span className="flex items-center justify-between">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-surface-secondary text-muted transition-colors group-hover:text-foreground"
                >
                  <Icon size={14} strokeWidth={1.75} />
                </span>
                <span className="font-mono text-[10px] text-border" dir="ltr">
                  {String(step.index).padStart(2, "0")}
                </span>
              </span>
              <span className="text-[13px] font-medium leading-tight tracking-[-0.01em] text-foreground">
                {meta.title}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

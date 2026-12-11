"use client";

import { useEffect, useRef, useState } from "react";
import {
  LayoutGrid,
  Layers,
  MousePointerClick,
  Palette,
  Ruler,
  Shapes,
  Square,
  Type,
  Zap,
} from "lucide-react";
import { SECTIONS, type SectionId } from "@/lib/presets";
import { cn } from "@/lib/cn";

const ICONS = {
  fonts: Type,
  colors: Palette,
  shadows: Layers,
  radii: Square,
  spacing: Ruler,
  buttons: MousePointerClick,
  motion: Zap,
  icons: Shapes,
  layout: LayoutGrid,
} as const;

const SHORT_LABELS: Record<SectionId, string> = {
  fonts: "الخطوط",
  colors: "الألوان",
  shadows: "الظلال",
  radii: "الحواف",
  spacing: "المسافات",
  buttons: "الأزرار",
  motion: "الحركة",
  icons: "الأيقونات",
  layout: "التخطيط",
};

export function SectionNav({ iconSize }: { iconSize: number }) {
  const [active, setActive] = useState<SectionId>("fonts");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const elements = SECTIONS.map((section) =>
      document.getElementById(`section-${section.id}`),
    ).filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const id = visible.target.id.replace("section-", "") as SectionId;
          setActive(id);
        }
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.4, 0.75] },
    );

    for (const element of elements) observerRef.current.observe(element);

    return () => {
      observerRef.current?.disconnect();
    };
  }, []);

  return (
    <nav
      aria-label="التنقل بين أقسام الخيارات"
      className="sticky top-[var(--preview-sticky-height,0px)] z-20 -mx-4 border-b border-app-border bg-app-bg/95 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:rounded-[var(--app-radius-panel)] lg:border lg:bg-app-surface lg:px-2 lg:shadow-[var(--app-shadow-panel)] lg:backdrop-blur-none"
    >
      <ul className="flex gap-1 overflow-x-auto scrollbar-slim" role="list">
        {SECTIONS.map((section, index) => {
          const Icon = ICONS[section.id];
          const isActive = active === section.id;
          return (
            <li key={section.id} className="shrink-0">
              <a
                href={`#section-${section.id}`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                  isActive
                    ? "border-app-primary bg-app-primary text-app-on-primary"
                    : "border-transparent text-app-muted hover:bg-app-muted-bg hover:text-app-text",
                )}
              >
                <Icon size={Math.min(iconSize, 14)} strokeWidth={2} aria-hidden="true" />
                <span className="font-mono text-[9px] opacity-60">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {SHORT_LABELS[section.id]}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

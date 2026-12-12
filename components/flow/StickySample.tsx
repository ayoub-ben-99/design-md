"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, MonitorPlay, Monitor, Smartphone } from "lucide-react";
import type { SectionId } from "@/lib/presets";
import { useI18n } from "@/context/I18nContext";
import { ColorModeToggle } from "@/components/preview/ColorModeToggle";
import { PreviewStage } from "@/components/preview/PreviewStage";
import type { PreviewViewport } from "@/components/preview/ViewportToggle";
import { cn } from "@/lib/cn";

interface StickySampleProps {
  stepId: SectionId;
  /** Rendered by the step (a per-step result sample). */
  children: React.ReactNode;
}

type SampleMode = "sample" | "live";

const VIEWPORTS = [
  { key: "desktop" as const, icon: Monitor },
  { key: "mobile" as const, icon: Smartphone },
];

const iconButton =
  "inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * The result column. On large screens it is pinned next to the options, so
 * scrolling the choices never scrolls the example away: the example stays put
 * and only the options move.
 *
 * Its whole toolbar is icon-only and sits on one line at the top of the panel:
 * the live-preview switch, the monitor/phone width pair, and the eye that
 * shows or hides the body. Choosing a width also switches to the live preview,
 * because a width only means something for the real specimen.
 */
export function StickySample({ stepId, children }: StickySampleProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<SampleMode>("sample");
  const [viewport, setViewport] = useState<PreviewViewport>("desktop");
  /*
   * `null` is the un-decided state: the sample is open on large screens, where
   * it has its own column, and collapsed on phones, where it would otherwise
   * push the options below the fold. One tap decides it explicitly.
   *
   * The breakpoint has to be read in JS rather than left to CSS, because
   * `aria-expanded` must describe what is actually on screen — a toggle that
   * says "expanded" over a hidden body is a lie to screen readers and to the
   * tests that guard this.
   */
  const [open, setOpen] = useState<boolean | null>(null);
  const [isWide, setIsWide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const expanded = open ?? isWide;
  const surfaceRef = useRef<HTMLDivElement>(null);

  const live = mode === "live";

  return (
    <div
      data-step-reveal
      className="min-w-0 lg:sticky lg:top-3 lg:max-h-[calc(100dvh-6rem)] lg:self-start lg:overflow-y-auto lg:pb-1 scrollbar-slim"
    >
      <div className="overflow-hidden rounded-[var(--app-radius-panel)] border border-border bg-surface">
        <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
          <h2 className="min-w-0 flex-1 truncate ps-1 text-[12px] font-bold text-foreground">
            {live ? t.preview.liveLabel : t.sectionMeta[stepId].sample}
          </h2>

          <ColorModeToggle />

          {/* Live preview switch — an icon, sitting next to the width pair. */}
          <button
            type="button"
            onClick={() => setMode((value) => (value === "live" ? "sample" : "live"))}
            aria-pressed={live}
            aria-label={t.preview.title}
            title={t.preview.title}
            className={cn(
              iconButton,
              live
                ? "border-foreground/30 bg-surface-secondary text-foreground"
                : "border-border bg-surface text-muted hover:text-foreground",
            )}
          >
            <MonitorPlay size={14} strokeWidth={1.9} aria-hidden="true" />
          </button>

          {/* Width pair — only meaningful for the live preview, so picking one
              opens it instead of quietly changing nothing. */}
          <div
            role="group"
            aria-label={t.preview.viewDesktop}
            className="flex shrink-0 items-center gap-0.5 rounded-[7px] border border-border bg-surface p-0.5"
          >
            {VIEWPORTS.map(({ key, icon: Icon }) => {
              const active = live && viewport === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  aria-label={key === "desktop" ? t.preview.viewDesktop : t.preview.viewMobile}
                  title={key === "desktop" ? t.preview.viewDesktop : t.preview.viewMobile}
                  onClick={() => {
                    setViewport(key);
                    setMode("live");
                    setOpen(true);
                  }}
                  className={cn(
                    "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                    active ? "bg-accent text-background" : "text-muted hover:text-foreground",
                  )}
                >
                  <Icon size={13} strokeWidth={1.75} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setOpen(!expanded)}
            aria-expanded={expanded}
            aria-controls="sticky-sample-body"
            aria-label={expanded ? t.preview.collapse : t.preview.expand}
            title={expanded ? t.preview.collapse : t.preview.expand}
            className={cn(
              iconButton,
              open === true
                ? "border-foreground/30 bg-surface-secondary text-foreground"
                : "border-border bg-surface text-muted hover:text-foreground",
            )}
          >
            {expanded ? (
              <Eye size={14} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <EyeOff size={14} strokeWidth={1.9} aria-hidden="true" />
            )}
          </button>
        </div>

        <div
          id="sticky-sample-body"
          className={cn("p-3", !expanded && "hidden")}
        >
          {live ? (
            <div className="overflow-hidden rounded-[calc(var(--app-radius-control)-2px)] border border-border bg-background">
              <PreviewStage viewport={viewport} surfaceRef={surfaceRef} />
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/cn";

export type PreviewViewport = "desktop" | "mobile";

export const VIEWPORT_WIDTH: Record<PreviewViewport, string> = {
  desktop: "100%",
  mobile: "380px",
};

const OPTIONS = [
  { key: "desktop", icon: Monitor },
  { key: "mobile", icon: Smartphone },
] as const;

interface ViewportToggleProps {
  value: PreviewViewport;
  onChange: (value: PreviewViewport) => void;
  labels: Record<PreviewViewport, string>;
}

/** Desktop / mobile width switch for the live preview. */
export function ViewportToggle({ value, onChange, labels }: ViewportToggleProps) {
  return (
    <div className="hidden items-center gap-1 rounded-[var(--app-radius-control)] border border-app-border bg-app-surface p-0.5 sm:flex">
      {OPTIONS.map(({ key, icon: Icon }) => (
        <button
          key={key}
          type="button"
          aria-label={labels[key]}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={cn(
            "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary",
            value === key
              ? "bg-app-primary text-app-on-primary"
              : "text-app-muted hover:text-app-text",
          )}
        >
          <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

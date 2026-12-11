"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface ControlRowProps {
  label: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Label + hint + control layout used by every option section. */
export function ControlRow({ label, hint, action, children, className }: ControlRowProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-semibold text-app-text">{label}</p>
        {action ? <div className="shrink-0 text-[10px] text-app-muted">{action}</div> : null}
      </div>
      {children}
      {hint ? <p className="text-[11px] leading-relaxed text-app-muted">{hint}</p> : null}
    </div>
  );
}

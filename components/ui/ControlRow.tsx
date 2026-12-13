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
        <p className="text-xs font-semibold text-foreground">{label}</p>
        {action ? <div className="shrink-0 text-[11.5px] text-muted">{action}</div> : null}
      </div>
      <div className="space-y-2">{children}</div>
      {hint ? <p className="text-[12px] leading-relaxed text-muted">{hint}</p> : null}
    </div>
  );
}

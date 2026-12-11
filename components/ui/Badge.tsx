import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeTone = "neutral" | "success" | "error" | "primary" | "warning";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
  id?: string;
}

const tones: Record<BadgeTone, string> = {
  neutral: "bg-app-muted-bg text-app-muted border-app-border",
  success: "bg-app-success-soft text-app-success border-transparent",
  error: "bg-app-error-soft text-app-error border-transparent",
  primary: "bg-app-primary-soft text-app-primary-ink border-transparent",
  warning: "bg-app-warning-soft text-app-warning border-transparent",
};

export function Badge({ children, tone = "neutral", icon, className, id }: BadgeProps) {
  return (
    <span
      id={id}
      className={cn(
        "inline-flex min-h-6 min-w-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-5",
        tones[tone],
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex shrink-0">
          {icon}
        </span>
      ) : null}
      <span className="truncate">{children}</span>
    </span>
  );
}

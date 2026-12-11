"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type AppLinkVariant = "primary" | "secondary" | "ghost";

interface AppLinkButtonProps {
  href: string;
  variant?: AppLinkVariant;
  size?: "sm" | "md";
  icon?: ReactNode;
  iconAfter?: ReactNode;
  children: ReactNode;
  className?: string;
}

const variants: Record<AppLinkVariant, string> = {
  primary:
    "border-transparent bg-app-primary text-app-on-primary hover:brightness-[1.05] active:brightness-95",
  secondary:
    "border-app-border-strong bg-app-surface text-app-text hover:bg-app-muted-bg",
  ghost:
    "border-transparent bg-transparent text-app-muted hover:bg-app-muted-bg hover:text-app-text",
};

/**
 * Navigation control that looks exactly like <AppButton>. A real anchor is used
 * so it gets link semantics, middle-click, and open-in-new-tab, which a nested
 * `<button>` inside `<Link>` would break.
 */
export function AppLinkButton({
  href,
  variant = "secondary",
  size = "md",
  icon,
  iconAfter,
  children,
  className,
}: AppLinkButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex select-none items-center justify-center gap-1.5 border font-semibold transition-[background,color,border,filter] duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary",
        variants[variant],
        size === "md" ? "h-10 px-4 text-sm" : "h-8 px-2.5 text-xs",
        className,
      )}
      style={{ borderRadius: "var(--app-radius-control)" }}
    >
      {icon ? (
        <span aria-hidden="true" className="shrink-0">
          {icon}
        </span>
      ) : null}
      <span className="truncate">{children}</span>
      {iconAfter ? (
        <span aria-hidden="true" className="shrink-0">
          {iconAfter}
        </span>
      ) : null}
    </Link>
  );
}

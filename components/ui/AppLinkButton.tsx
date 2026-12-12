"use client";

import type { ReactNode } from "react";
import { Link } from "@heroui/react";
import { cn } from "@/lib/cn";

interface AppLinkButtonProps {
  href: string;
  variant?: "primary" | "secondary" | "tertiary" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  iconAfter?: ReactNode;
  children: ReactNode;
  className?: string;
}

const sizeClass: Record<"sm" | "md" | "lg", string> = {
  sm: "h-8 px-3 text-[12px]",
  md: "h-9 px-3.5 text-[13px]",
  lg: "h-11 px-5 text-[14px]",
};

/**
 * Navigation rendered in the button visual language. A real anchor, so
 * middle-click and open-in-new-tab keep working — a button cannot do that.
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
        "button inline-flex items-center justify-center gap-1.5 rounded-[var(--app-radius-pill)] font-medium no-underline transition-colors",
        `button--${variant}`,
        sizeClass[size],
        className,
      )}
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

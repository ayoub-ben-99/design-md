"use client";

import NextLink from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ButtonContent, buttonGridClass } from "@/components/ui/ButtonContent";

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
 * Navigation rendered in the button visual language.
 *
 * This deliberately uses `next/link` rather than an anchor: the guided flow is
 * nine pages that all share one layout, and Next can prefetch them so a click
 * swaps the content instead of reloading the document. The `.button` classes
 * come from the HeroUI theme, so it still looks and presses like a Button.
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
  const hasIcons = icon != null || iconAfter != null;

  return (
    <NextLink
      href={href}
      prefetch
      className={cn(
        "button items-center justify-center rounded-[var(--app-radius-pill)] font-medium no-underline transition-colors",
        buttonGridClass,
        hasIcons ? "gap-1.5" : "gap-0",
        `button--${variant}`,
        sizeClass[size],
        className,
      )}
    >
      <ButtonContent icon={icon} iconAfter={iconAfter}>
        {children}
      </ButtonContent>
    </NextLink>
  );
}

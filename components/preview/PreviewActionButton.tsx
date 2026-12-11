"use client";

import type { ReactNode } from "react";
import { BUTTON_SIZE_BY_KEY } from "@/lib/presets";
import {
  buttonSizeHeights,
  buttonStyleLookup,
} from "@/components/preview/previewStyles";
import type { ButtonSizeKey, ButtonStyleKey } from "@/types/design";

interface PreviewActionButtonProps {
  styleKey: ButtonStyleKey;
  sizeKey: ButtonSizeKey;
  children: ReactNode;
  icon?: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}

/** Button sample styled entirely by the generated CSS variables. */
export function PreviewActionButton({
  styleKey,
  sizeKey,
  children,
  icon,
  onClick,
  type = "button",
}: PreviewActionButtonProps) {
  const size = BUTTON_SIZE_BY_KEY[sizeKey];
  return (
    <button
      type={type}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center justify-center font-semibold transition-[background-color,color,border-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
      style={{
        ...buttonStyleLookup[styleKey],
        height: buttonSizeHeights[sizeKey],
        paddingInline: size.paddingInline,
        fontSize: size.fontSize,
        borderRadius: "var(--radius-base)",
        borderWidth: "var(--border-width)",
        borderStyle: "solid",
        gap: Math.max(6, size.fontSize / 2.5),
        transitionDuration: "var(--duration)",
        transitionTimingFunction: "var(--ease)",
      }}
    >
      {icon ? <span className="inline-flex shrink-0">{icon}</span> : null}
      {children}
    </button>
  );
}

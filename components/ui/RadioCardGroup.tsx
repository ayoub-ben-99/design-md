"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface RadioCardOption<T extends string | number> {
  value: T;
  label: string;
  meta?: string;
  description?: string;
  preview?: ReactNode;
}

interface RadioCardGroupProps<T extends string | number> {
  legend: string;
  name: string;
  options: readonly RadioCardOption<T>[];
  value: T;
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4 | "auto";
  previewClassName?: string;
}

const columnClass: Record<2 | 3 | 4 | "auto", string> = {
  2: "grid-cols-2",
  3: "grid-cols-2 sm:grid-cols-3",
  4: "grid-cols-2 sm:grid-cols-4",
  auto: "grid-cols-[repeat(auto-fill,minmax(104px,1fr))]",
};

/**
 * Accessible radio group rendered as cards. Native inputs keep arrow-key,
 * space-key, and screen reader semantics intact.
 */
export function RadioCardGroup<T extends string | number>({
  legend,
  name,
  options,
  value,
  onChange,
  columns = 2,
  previewClassName,
}: RadioCardGroupProps<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">{legend}</legend>
      <div className={cn("grid gap-2", columnClass[columns])}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <label
              key={String(option.value)}
              className={cn(
                "relative flex min-w-0 cursor-pointer flex-col gap-1 border p-2 transition-[border-color,background-color,box-shadow] duration-150",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-app-primary",
                selected
                  ? "border-app-primary bg-app-primary-soft shadow-[inset_0_0_0_1px_var(--app-primary)]"
                  : "border-app-border bg-app-surface hover:border-app-border-strong",
              )}
              style={{ borderRadius: "var(--app-radius-control)" }}
            >
              <input
                type="radio"
                name={name}
                value={String(option.value)}
                checked={selected}
                onChange={() => onChange(option.value)}
                aria-label={option.label}
                className="sr-only"
              />
              {option.preview ? (
                <span
                  aria-hidden="true"
                  className={cn("block overflow-hidden", previewClassName)}
                >
                  {option.preview}
                </span>
              ) : null}
              <span className="flex min-w-0 items-baseline justify-between gap-1">
                <span
                  className={cn(
                    "truncate text-xs font-semibold",
                    selected ? "text-app-primary-ink" : "text-app-text",
                  )}
                >
                  {option.label}
                </span>
                {option.meta ? (
                  <span className="shrink-0 font-mono text-[9px] text-app-muted">
                    {option.meta}
                  </span>
                ) : null}
              </span>
              {option.description ? (
                <span className="truncate text-[10px] leading-snug text-app-muted">
                  {option.description}
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

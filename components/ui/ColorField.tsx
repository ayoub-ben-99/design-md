"use client";

import { useEffect, useId, useState } from "react";
import { isHexColor } from "@/lib/designState";
import { cn } from "@/lib/cn";

interface ColorFieldProps {
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
}

/** HEX text input paired with a native color picker. */
export function ColorField({ label, description, value, onChange }: ColorFieldProps) {
  const baseId = useId();
  const pickerId = `${baseId}-picker`;
  const hexId = `${baseId}-hex`;
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const commit = (next: string) => {
    if (isHexColor(next)) onChange(next.toLowerCase());
  };

  return (
    <div className="flex items-center gap-2.5">
      <label
        htmlFor={pickerId}
        className="relative block h-9 w-9 shrink-0 cursor-pointer overflow-hidden border border-app-border-strong focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-app-primary"
        style={{
          borderRadius: "min(var(--app-radius-control), 10px)",
          backgroundColor: value,
        }}
        title={`اختر ${label}`}
      >
        <span className="sr-only">اختر لون {label}</span>
        <input
          id={pickerId}
          type="color"
          value={value}
          onChange={(event) => {
            setDraft(event.target.value);
            commit(event.target.value);
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={`منتقي لون ${label}`}
        />
      </label>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={hexId} className="text-xs font-semibold text-app-text">
            {label}
          </label>
          <span className="truncate text-[10px] text-app-muted" title={description}>
            {description}
          </span>
        </div>
        <input
          id={hexId}
          type="text"
          inputMode="text"
          spellCheck={false}
          dir="ltr"
          value={draft.toUpperCase()}
          onChange={(event) => {
            const raw = event.target.value;
            setDraft(raw);
            commit(raw);
          }}
          onBlur={() => setDraft(value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit(draft);
              event.currentTarget.blur();
            }
          }}
          aria-label={`قيمة HEX للون ${label}`}
          aria-invalid={!isHexColor(draft)}
          className={cn(
            "mt-1 block w-full border bg-app-surface px-2 py-1 font-mono text-xs uppercase tracking-wide text-app-text",
            "outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-primary",
            isHexColor(draft) ? "border-app-border" : "border-app-error",
          )}
          style={{ borderRadius: "min(var(--app-radius-control), 8px)" }}
        />
      </div>
    </div>
  );
}

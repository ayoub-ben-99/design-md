"use client";

/** Small numbered section heading used on the home page columns. */
export function SectionLabel({
  id,
  text,
  hint,
}: {
  id: string;
  text: string;
  hint: string;
}) {
  return (
    <div className="min-w-0">
      <h2 id={id} className="text-[13px] font-bold uppercase tracking-wide text-app-text">
        {text}
      </h2>
      <p className="mt-0.5 text-[11px] text-app-muted">{hint}</p>
    </div>
  );
}

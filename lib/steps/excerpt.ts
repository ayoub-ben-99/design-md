import type { SectionId } from "@/lib/presets";

/**
 * Which heading of the generated design.md documents each step. Keeping the
 * map here means a step page can show the exact fragment the user is creating,
 * not a hand-written approximation.
 */
export const STEP_MD_HEADING: Record<SectionId, string> = {
  fonts: "## Typography",
  colors: "## Colors",
  shadows: "## Shadows",
  radii: "## Radius and borders",
  spacing: "## Spacing",
  buttons: "## Buttons and components",
  motion: "## Motion",
  icons: "## Icons",
  layout: "## Layout",
};

export interface MdExcerpt {
  heading: string;
  body: string;
  /** True when the fragment was shortened for display. */
  truncated: boolean;
}

/**
 * Pulls the Markdown section for one step out of the full document. The output
 * stays literal Markdown so the same text can be copied into a prompt.
 */
export function excerptForStep(markdown: string, step: SectionId, maxLines = 16): MdExcerpt {
  const heading = STEP_MD_HEADING[step];
  const lines = markdown.split("\n");
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start === -1) {
    return { heading, body: markdown.split("\n").slice(0, maxLines).join("\n"), truncated: true };
  }

  const collected: string[] = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.startsWith("## ")) break;
    collected.push(line);
  }

  // Drop leading blank lines, then cap the fragment.
  while (collected.length > 0 && collected[0].trim() === "") collected.shift();
  while (collected.length > 0 && collected[collected.length - 1].trim() === "") collected.pop();

  const truncated = collected.length > maxLines;
  const body = (truncated ? collected.slice(0, maxLines) : collected).join("\n");
  return { heading, body, truncated };
}

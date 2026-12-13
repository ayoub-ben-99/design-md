"use client";

import { useMemo, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A deliberately small markdown renderer for design.md.
 *
 * The file this tool produces is written by one generator, so it only ever
 * contains a fixed slice of markdown: headings, paragraphs, bullet and numbered
 * lists, tables, fenced code, inline code and bold. Rendering that subset with
 * a few dozen lines keeps the bundle free of a full parser and — more
 * importantly — keeps the *default* view of the result readable: the formatted
 * document is what a person opens, and the source is one icon away.
 *
 * Not a markdown library on purpose: no HTML passthrough, no scripts, no
 * dependency to audit.
 */

type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "code"; lang: string; lines: string[] }
  | { kind: "rule" };

const LIST_ITEM = /^\s*(?:([-*+])|(\d+)\.)\s+(.*)$/;
const TABLE_ROW = /^\s*\|(.+)\|\s*$/;
const TABLE_DIVIDER = /^\s*\|[\s:|-]+\|\s*$/;
const HEADING = /^(#{1,6})\s+(.*)$/;
const FENCE = /^\s*```(\w*)\s*$/;

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function parseMarkdown(source: string): Block[] {
  const lines = source.split("\n");
  const blocks: Block[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];

    if (line.trim() === "") {
      index += 1;
      continue;
    }

    const fence = FENCE.exec(line);
    if (fence) {
      const lang = fence[1];
      const body: string[] = [];
      index += 1;
      while (index < lines.length && !FENCE.test(lines[index])) {
        body.push(lines[index]);
        index += 1;
      }
      index += 1; // closing fence
      blocks.push({ kind: "code", lang, lines: body });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      blocks.push({
        kind: "heading",
        level: heading[1].length,
        text: heading[2].trim(),
      });
      index += 1;
      continue;
    }

    if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
      blocks.push({ kind: "rule" });
      index += 1;
      continue;
    }

    /* A GFM table: a header row, a divider row, then body rows. */
    if (
      TABLE_ROW.test(line) &&
      index + 1 < lines.length &&
      TABLE_DIVIDER.test(lines[index + 1])
    ) {
      const head = splitRow(line);
      const rows: string[][] = [];
      index += 2;
      while (index < lines.length && TABLE_ROW.test(lines[index])) {
        rows.push(splitRow(lines[index]));
        index += 1;
      }
      blocks.push({ kind: "table", head, rows });
      continue;
    }

    const listMatch = LIST_ITEM.exec(line);
    if (listMatch) {
      const ordered = Boolean(listMatch[2]);
      const items: string[] = [];
      while (index < lines.length) {
        const item = LIST_ITEM.exec(lines[index]);
        if (!item || Boolean(item[2]) !== ordered) break;
        items.push(item[3].trim());
        index += 1;
      }
      blocks.push({ kind: "list", ordered, items });
      continue;
    }

    /* Paragraph: consume until a blank line or the start of another block. */
    const paragraph: string[] = [line.trim()];
    index += 1;
    while (index < lines.length) {
      const next = lines[index];
      if (
        next.trim() === "" ||
        HEADING.test(next) ||
        FENCE.test(next) ||
        LIST_ITEM.test(next) ||
        TABLE_ROW.test(next)
      ) {
        break;
      }
      paragraph.push(next.trim());
      index += 1;
    }
    blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

/** Inline `code` and **bold**, in one pass so the two never nest wrongly. */
function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("`")) {
      nodes.push(
        <code
          key={`${keyPrefix}-c${key++}`}
          dir="ltr"
          className="inline-block rounded-[4px] border border-border bg-background px-1 py-px font-mono text-[0.92em] text-foreground"
          style={{ unicodeBidi: "isolate" }}
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      nodes.push(
        <strong
          key={`${keyPrefix}-b${key++}`}
          className="font-semibold text-foreground"
        >
          {token.slice(2, -2)}
        </strong>,
      );
    }
    last = match.index + token.length;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

const HEADING_CLASS: Record<number, string> = {
  1: "mt-5 text-lg font-semibold tracking-tight text-foreground first:mt-0",
  2: "mt-5 border-t border-border pt-3 text-[15px] font-semibold tracking-tight text-foreground",
  3: "mt-4 text-[13px] font-semibold text-foreground",
  4: "mt-3 text-[12px] font-semibold text-foreground",
  5: "mt-3 text-[12px] font-semibold text-muted",
  6: "mt-3 text-[11.5px] font-semibold text-muted",
};

/**
 * The formatted document. `dir` is fixed to LTR because the generated file is
 * English-only: code, tables and hex values all read left-to-right, and an RTL
 * page reordering a `|` table would misrepresent the file rather than present
 * it.
 */
export function MarkdownDocument({
  source,
  className,
}: {
  source: string;
  className?: string;
}) {
  const blocks = useMemo(() => parseMarkdown(source), [source]);

  return (
    <article
      dir="ltr"
      className={cn(
        "max-w-none text-[12.5px] leading-relaxed text-muted",
        className,
      )}
    >
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "heading": {
            const Tag = `h${Math.min(6, block.level)}` as "h1";
            return (
              <Tag
                key={i}
                className={HEADING_CLASS[block.level] ?? HEADING_CLASS[4]}
              >
                {renderInline(block.text, `h${i}`)}
              </Tag>
            );
          }
          case "paragraph":
            return (
              <p key={i} className="mt-2">
                {renderInline(block.text, `p${i}`)}
              </p>
            );
          case "list":
            return block.ordered ? (
              <ol key={i} className="mt-2 list-decimal space-y-0.5 ps-5">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `li${i}-${j}`)}</li>
                ))}
              </ol>
            ) : (
              <ul key={i} className="mt-2 list-disc space-y-0.5 ps-5">
                {block.items.map((item, j) => (
                  <li key={j}>{renderInline(item, `li${i}-${j}`)}</li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={i} className="mt-2 overflow-x-auto scrollbar-slim">
                <table className="w-full border-collapse text-[11.5px]">
                  <thead>
                    <tr>
                      {block.head.map((cell, j) => (
                        <th
                          key={j}
                          className="border-b border-border px-1.5 py-1 text-start font-semibold text-foreground"
                        >
                          {renderInline(cell, `th${i}-${j}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr
                        key={r}
                        className="border-b border-border/60 last:border-0"
                      >
                        {row.map((cell, c) => (
                          <td key={c} className="px-1.5 py-1 align-top">
                            {renderInline(cell, `td${i}-${r}-${c}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "code":
            return (
              <pre
                key={i}
                className="mt-2 overflow-x-auto rounded-[var(--app-radius-control)] border border-border bg-background p-2.5 font-mono text-[11.5px] leading-relaxed text-foreground scrollbar-slim"
              >
                <code>{block.lines.join("\n")}</code>
              </pre>
            );
          case "rule":
            return <hr key={i} className="mt-3 border-border" />;
        }
      })}
    </article>
  );
}

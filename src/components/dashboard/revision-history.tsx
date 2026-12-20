"use client";

import { useMemo, useState } from "react";
import { formatDate } from "@/lib/utils";

type Snapshot = {
  id: string;
  title: string;
  subtitle: string | null;
  excerpt: string | null;
  content: unknown;
  editorNote: string | null;
  createdAt: Date | string;
};

type DiffLine = { kind: "same" | "added" | "removed"; text: string };

function documentText(value: unknown): string {
  const lines: string[] = [];
  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    const item = node as { type?: string; text?: string; content?: unknown[] };
    if (item.type === "text" && typeof item.text === "string") lines.push(item.text);
    if (Array.isArray(item.content)) {
      for (const child of item.content) walk(child);
      if (["paragraph", "heading", "listItem", "blockquote", "codeBlock"].includes(item.type || "")) lines.push("\n");
    }
  }
  walk(value);
  return lines.join("").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function diffLines(beforeText: string, afterText: string): DiffLine[] {
  const before = beforeText.split("\n");
  const after = afterText.split("\n");
  // Keep the dynamic-programming table bounded for unusually large articles.
  if (before.length * after.length > 180_000) {
    return [
      ...before.map((text): DiffLine => ({ kind: "removed", text })),
      ...after.map((text): DiffLine => ({ kind: "added", text })),
    ];
  }
  const table = Array.from({ length: before.length + 1 }, () => new Uint16Array(after.length + 1));
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      table[i][j] = before[i] === after[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < before.length || j < after.length) {
    if (i < before.length && j < after.length && before[i] === after[j]) {
      result.push({ kind: "same", text: before[i] });
      i++;
      j++;
    } else if (j < after.length && (i === before.length || table[i][j + 1] >= table[i + 1][j])) {
      result.push({ kind: "added", text: after[j++] });
    } else {
      result.push({ kind: "removed", text: before[i++] });
    }
  }
  return result;
}

export function RevisionHistory({
  revisions,
  current,
}: {
  revisions: Snapshot[];
  current: { title: string; subtitle: string | null; excerpt: string | null; content: unknown };
}) {
  const [selectedId, setSelectedId] = useState(revisions[0]?.id || "");
  const selected = revisions.find((revision) => revision.id === selectedId);
  const diff = useMemo(() => selected ? diffLines(documentText(selected.content), documentText(current.content)) : [], [selected, current.content]);

  if (!revisions.length) return <p className="text-sm text-muted-foreground">No revisions yet.</p>;

  return (
    <div className="space-y-5">
      <label className="block space-y-2 text-sm">
        <span className="font-medium">Compare current draft with</span>
        <select
          value={selectedId}
          onChange={(event) => setSelectedId(event.target.value)}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {revisions.map((revision) => (
            <option key={revision.id} value={revision.id}>
              {formatDate(new Date(revision.createdAt))} · {revision.editorNote || revision.title}
            </option>
          ))}
        </select>
      </label>

      {selected && (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-md border border-border/70 p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Saved snapshot</p>
              <p className="mt-1 font-medium">{selected.title}</p>
              {selected.subtitle && <p className="mt-1 text-sm text-muted-foreground">{selected.subtitle}</p>}
            </div>
            <div className="rounded-md border border-primary/30 bg-primary/[0.03] p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Current draft</p>
              <p className="mt-1 font-medium">{current.title}</p>
              {current.subtitle && <p className="mt-1 text-sm text-muted-foreground">{current.subtitle}</p>}
            </div>
          </div>
          {selected.excerpt !== current.excerpt && (
            <div className="space-y-2 text-sm">
              <p className="font-medium">Excerpt changed</p>
              <p className="rounded-md bg-destructive/5 p-3 text-muted-foreground line-through">{selected.excerpt || "No excerpt"}</p>
              <p className="rounded-md bg-primary/5 p-3">{current.excerpt || "No excerpt"}</p>
            </div>
          )}
          <div>
            <p className="mb-2 text-sm font-medium">Content changes</p>
            <div className="max-h-96 overflow-auto rounded-md border border-border bg-background font-mono text-xs">
              {diff.map((line, index) => (
                <div
                  key={`${index}-${line.kind}`}
                  className={`whitespace-pre-wrap px-3 py-1 ${line.kind === "added" ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : line.kind === "removed" ? "bg-destructive/10 text-destructive" : "text-muted-foreground"}`}
                >
                  <span className="mr-2 inline-block w-3 select-none">{line.kind === "added" ? "+" : line.kind === "removed" ? "−" : " "}</span>
                  {line.text || " "}
                </div>
              ))}
              {diff.every((line) => line.kind === "same") && <p className="p-3 text-muted-foreground">Content is unchanged from this snapshot.</p>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span><span className="text-emerald-700 dark:text-emerald-300">+</span> Added in current draft</span>
            <span><span className="text-destructive">−</span> Present in saved snapshot, removed from current draft</span>
          </div>
        </div>
      )}
    </div>
  );
}

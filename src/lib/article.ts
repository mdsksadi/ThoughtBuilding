import { slugifyText, readingTimeMinutes } from "@/lib/utils";

export function makeSlug(title: string) {
  const base = slugifyText(title);
  return base || `post-${Date.now()}`;
}

type TiptapNode = {
  type?: string;
  text?: string;
  content?: TiptapNode[];
  attrs?: Record<string, unknown>;
};

export function extractTextFromTiptap(doc: unknown): string {
  if (!doc || typeof doc !== "object") return "";
  const node = doc as TiptapNode;
  const parts: string[] = [];
  const walk = (n: TiptapNode) => {
    if (!n) return;
    if (typeof n.text === "string") parts.push(n.text);
    if (Array.isArray(n.content)) {
      for (const child of n.content) walk(child);
      // add spacing for block nodes
      if (["paragraph", "heading", "listItem", "blockquote", "codeBlock", "tableCell", "tableHeader"].includes(n.type || "")) {
        parts.push(" ");
      }
    }
  };
  walk(node);
  return parts.join("").replace(/\s+/g, " ").trim();
}

export function computeReadingTime(doc: unknown) {
  return readingTimeMinutes(extractTextFromTiptap(doc));
}

export function excerptFromDoc(doc: unknown, max = 180) {
  const text = extractTextFromTiptap(doc);
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, "").trim() + "…";
}

export function isTiptapDoc(value: unknown): value is { type: string; content?: unknown[] } {
  return !!value && typeof value === "object" && (value as any).type === "doc";
}

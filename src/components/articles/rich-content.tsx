import React from "react";
import Image from "next/image";

type Node = {
  type?: string;
  text?: string;
  content?: Node[];
  attrs?: Record<string, any>;
  marks?: { type: string; attrs?: Record<string, any> }[];
};

function renderMarks(text: string, marks: Node["marks"]) {
  let out: React.ReactNode = text;
  for (const mark of marks || []) {
    if (mark.type === "bold") out = <strong>{out}</strong>;
    else if (mark.type === "italic") out = <em>{out}</em>;
    else if (mark.type === "underline") out = <u>{out}</u>;
    else if (mark.type === "code") out = <code>{out}</code>;
    else if (mark.type === "link") {
      const rawHref = (mark.attrs?.href as string) || "#";
      const href = /^(https?:|mailto:|\/)/i.test(rawHref) ? rawHref : "#";
      out = <a href={href} target="_blank" rel="noreferrer noopener">{out}</a>;
    }
  }
  return out;
}

function renderChildren(nodes?: Node[], keyPrefix = "n") {
  return (nodes || []).map((n, i) => <RenderNode key={`${keyPrefix}-${i}`} node={n} index={i} />);
}

function RenderNode({ node, index }: { node: Node; index: number }) {
  if (node.type === "text") return <>{renderMarks(node.text || "", node.marks)}</>;

  const children = renderChildren(node.content, `${node.type || "node"}-${index}`);
  switch (node.type) {
    case "doc":
      return <>{children}</>;
    case "paragraph":
      return <p>{children.length ? children : <br />}</p>;
    case "heading": {
      const level = Number(node.attrs?.level || 2);
      if (level === 1) return <h1>{children}</h1>;
      if (level === 2) return <h2>{children}</h2>;
      if (level === 3) return <h3>{children}</h3>;
      return <h4>{children}</h4>;
    }
    case "bulletList":
      return <ul>{children}</ul>;
    case "orderedList":
      return <ol>{children}</ol>;
    case "listItem":
      return <li>{children}</li>;
    case "blockquote":
      return <blockquote>{children}</blockquote>;
    case "codeBlock":
      return <pre><code>{(node.content || []).map((c) => c.text || "").join("")}</code></pre>;
    case "hardBreak":
      return <br />;
    case "horizontalRule":
      return <hr />;
    case "image": {
      const src = String(node.attrs?.src || "");
      if (!/^(https?:\/\/|\/uploads\/)/i.test(src)) return null;
      return <Image src={src} alt={String(node.attrs?.alt || "")} width={1200} height={800} unoptimized className="h-auto max-w-full rounded-xl" />;
    }
    default:
      // Fallback: render children if unknown node
      return <>{children}</>;
  }
}

export function RichContent({ doc }: { doc: unknown }) {
  if (!doc || typeof doc !== "object" || (doc as any).type !== "doc") {
    return null;
  }
  return <div className="prose-article">{renderChildren((doc as any).content || [], "root")}</div>;
}

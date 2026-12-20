"use client";

import Image from "next/image";
import Link from "next/link";
import RichChart from "./RichChart";

const ALIGN = { left: "text-left", center: "text-center", right: "text-right" };

function RenderNode({ node, keyPrefix }) {
  if (!node || typeof node !== "object") return null;
  const children = (node.content || []).map((child, index) => (
    <RenderNode key={`${keyPrefix}-${index}`} node={child} keyPrefix={`${keyPrefix}-${index}`} />
  ));

  let content = children;
  if (node.type === "text") {
    content = node.text;
    (node.marks || []).forEach((mark) => {
      if (mark.type === "bold") content = <strong>{content}</strong>;
      if (mark.type === "italic") content = <em>{content}</em>;
      if (mark.type === "underline") content = <u>{content}</u>;
      if (mark.type === "strike") content = <s>{content}</s>;
      if (mark.type === "code") content = <code className="rounded bg-slate-100 px-1 py-0.5 text-[0.9em]">{content}</code>;
      if (mark.type === "link" && /^(https?:\/\/|mailto:|\/)/i.test(mark.attrs?.href || "")) {
        content = <a href={mark.attrs.href} target="_blank" rel="noopener noreferrer nofollow" className="text-maroon-700 underline">{content}</a>;
      }
    });
    return <>{content}</>;
  }

  switch (node.type) {
    case "doc": return <>{children}</>;
    case "paragraph": return <p className="my-4">{children}</p>;
    case "heading": {
      const level = [1, 2, 3, 4, 5, 6].includes(node.attrs?.level) ? node.attrs.level : 2;
      const styles = {
        1: "mt-8 mb-4 text-3xl font-extrabold text-navy-800",
        2: "mt-7 mb-3 text-2xl font-extrabold text-navy-800",
        3: "mt-6 mb-3 text-xl font-bold text-navy-800",
        4: "mt-5 mb-2 text-lg font-bold text-navy-800",
        5: "mt-4 mb-2 text-base font-bold text-navy-800",
        6: "mt-4 mb-2 text-sm font-bold uppercase tracking-wide text-navy-800",
      };
      const Tag = `h${level}`;
      return <Tag className={styles[level]}>{children}</Tag>;
    }
    case "bulletList": return <ul className="my-4 list-disc space-y-1 pl-6">{children}</ul>;
    case "orderedList": return <ol className="my-4 list-decimal space-y-1 pl-6">{children}</ol>;
    case "listItem": return <li>{children}</li>;
    case "blockquote": return <blockquote className="my-5 border-l-4 border-maroon-700 bg-[#FBF3F4] px-5 py-3 italic text-slate-700">{children}</blockquote>;
    case "horizontalRule": return <hr className="my-8 border-slate-200" />;
    case "hardBreak": return <br />;
    case "codeBlock": return <pre className="my-5 overflow-x-auto rounded-lg bg-navy-900 p-4 text-xs leading-6 text-white"><code>{children}</code></pre>;
    case "image": {
      const src = node.attrs?.src;
      if (typeof src !== "string" || !(src.startsWith("/") || src.startsWith("https://images.unsplash.com/"))) return null;
      return (
        <figure className={`my-6 ${ALIGN[node.attrs?.align] || "text-center"}`}>
          <div className="relative mx-auto overflow-hidden rounded-lg" style={{ maxWidth: Math.min(Number(node.attrs?.width) || 800, 1200) }}>
            <Image src={src} alt={node.attrs?.alt || ""} width={Number(node.attrs?.width) || 800} height={Math.round((Number(node.attrs?.width) || 800) * 0.56)} sizes="(max-width: 768px) 100vw, 800px" className="h-auto w-full rounded-lg object-cover" unoptimized />
          </div>
          {node.attrs?.caption && <figcaption className="mt-2 text-xs italic text-slate-500">{node.attrs.caption}</figcaption>}
        </figure>
      );
    }
    case "chart": return <div className="my-7"><RichChart config={node.attrs?.config} /></div>;
    case "group":
      return (
        <section className="my-7 rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-3 text-lg font-extrabold text-navy-800">{node.attrs?.name || "Group"}</h3>
          <div className="divide-y divide-slate-100">{children}</div>
        </section>
      );
    case "table": return <div className="my-6 overflow-x-auto rounded-lg border border-slate-200"><table className="w-full min-w-[600px] border-collapse text-left text-sm">{children}</table></div>;
    case "tableRow": return <tr>{children}</tr>;
    case "tableHeader":
    case "tableCell": {
      const Tag = node.type === "tableHeader" ? "th" : "td";
      const style = {
        background: node.attrs?.background || undefined,
        textAlign: node.attrs?.textAlign || undefined,
        border: "1px solid #E2E8F0",
        padding: "0.65rem 0.8rem",
      };
      return <Tag colSpan={node.attrs?.colspan || 1} rowSpan={node.attrs?.rowspan || 1} style={style}>{children}</Tag>;
    }
    default: return <>{children}</>;
  }
}

export default function RichTextRenderer({ content, className = "" }) {
  if (!content || !Array.isArray(content.content)) return null;
  return (
    <div className={`rich-text-content text-slate-700 ${className}`}>
      <RenderNode node={content} keyPrefix="root" />
    </div>
  );
}

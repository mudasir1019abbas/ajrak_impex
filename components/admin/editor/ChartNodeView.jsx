"use client";

import { NodeViewWrapper } from "@tiptap/react";
import RichChart from "@/components/admin/content/RichChart";

export default function ChartNodeView({ node, updateAttributes, deleteNode }) {
  return (
    <NodeViewWrapper className="my-4" data-type="chart">
      <div className="group relative rounded-xl border border-slate-200 bg-white p-4">
        <div className="absolute right-2 top-2 z-10 flex gap-1 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            type="button"
            onClick={() => {
              const title = window.prompt("Chart title", node.attrs.config?.title || "Chart");
              if (title !== null) updateAttributes({ config: { ...node.attrs.config, title } });
            }}
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-navy-800"
          >
            Edit title
          </button>
          <button type="button" onClick={deleteNode} className="rounded border border-rose-200 bg-white px-2 py-1 text-xs font-semibold text-maroon-700">
            Delete
          </button>
        </div>
        <RichChart config={node.attrs.config} compact />
      </div>
    </NodeViewWrapper>
  );
}

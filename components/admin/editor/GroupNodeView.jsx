"use client";

import { NodeViewContent, NodeViewWrapper } from "@tiptap/react";
import AdminIcon from "@/components/admin/icons";

export default function GroupNodeView({ node, updateAttributes, deleteNode, editor, getPos }) {
  return (
    <NodeViewWrapper className="my-4" data-type="group">
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-[#FBF3F4] px-3 py-2">
          <button
            type="button"
            aria-label={node.attrs.collapsed ? "Expand group" : "Collapse group"}
            className="rounded p-1 text-navy-800 hover:bg-white"
            onClick={() => updateAttributes({ collapsed: !node.attrs.collapsed })}
          >
            <AdminIcon name={node.attrs.collapsed ? "chevronRight" : "chevronDown"} className="h-4 w-4" />
          </button>
          <input
            value={node.attrs.name || "Group"}
            aria-label="Group name"
            onChange={(event) => updateAttributes({ name: event.target.value })}
            className="min-w-0 flex-1 border-b border-transparent bg-transparent py-1 text-sm font-bold text-navy-800 outline-none focus:border-maroon-700"
          />
          <button
            type="button"
            aria-label="Move group up"
            className="rounded p-1 text-slate-500 hover:bg-white"
            onClick={() => editor.chain().focus().moveGroupUp({ pos: getPos() }).run()}
          >
            <AdminIcon name="up" className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Move group down"
            className="rounded p-1 text-slate-500 hover:bg-white"
            onClick={() => editor.chain().focus().moveGroupDown({ pos: getPos() }).run()}
          >
            <AdminIcon name="down" className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Delete group" className="rounded p-1 text-maroon-700 hover:bg-white" onClick={deleteNode}>
            <AdminIcon name="trash" className="h-4 w-4" />
          </button>
        </div>
        <div className={node.attrs.collapsed ? "hidden" : "px-4 py-3"}>
          <NodeViewContent />
        </div>
      </section>
    </NodeViewWrapper>
  );
}

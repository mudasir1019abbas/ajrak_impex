"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import TiptapImage from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import Placeholder from "@tiptap/extension-placeholder";
import AdminIcon from "@/components/admin/icons";
import { Chart } from "./ChartNode";
import { ContentGroup } from "./GroupNode";
import { BlockOrder } from "./BlockOrder";
import ChartDialog from "./ChartDialog";
import ImageDialog from "./ImageDialog";

function ToolbarButton({ label, icon, active, disabled, onClick }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active || false}
      disabled={disabled || false}
      onClick={onClick}
      className={`rounded p-1.5 transition disabled:opacity-30 ${active ? "bg-navy-800 text-white" : "text-slate-700 hover:bg-slate-200"}`}
    >
      <AdminIcon name={icon} className="h-4 w-4" />
    </button>
  );
}

export default function TiptapEditor({ value, articleKey, onChange, mediaType = "blog" }) {
  const [imageOpen, setImageOpen] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const loadedKey = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: false, codeBlock: true }),
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer nofollow", target: "_blank" } }),
      TiptapImage.configure({ inline: false, allowBase64: false, HTMLAttributes: { class: "rounded-lg" } }),
      TableKit.configure({ table: { resizable: true } }),
      Placeholder.configure({ placeholder: "Start writing here…" }),
      Chart,
      ContentGroup,
      BlockOrder,
    ],
    content: value || { type: "doc", content: [{ type: "paragraph" }] },
    editorProps: { attributes: { class: "tiptap-content min-h-[380px] outline-none px-5 py-4 text-sm leading-7" } },
    onUpdate: ({ editor: instance }) => onChange(instance.getJSON()),
    immediatelyRender: false,
  });

  // Replace content only when the form intentionally loads a different article.
  useEffect(() => {
    if (!editor || articleKey === undefined) return;
    if (loadedKey.current === articleKey) return;
    loadedKey.current = articleKey;
    editor.commands.setContent(value || { type: "doc", content: [{ type: "paragraph" }] });
  }, [articleKey, editor, value]);

  if (!editor) return <div className="h-[500px] animate-pulse rounded-lg border border-slate-200 bg-slate-50" />;

  const groups = editor.state.doc.content.content
    .map((node, index) => ({ node, index }))
    .filter(({ node }) => node.type.name === "group");

  const run = (command) => () => {
    command(editor.chain().focus()).run();
  };

  function toggleBulletList() {
    const { from, to, $from, $to } = editor.state.selection;
    if (from !== to && $from.sameParent($to) && $from.parent.type.name === "paragraph") {
      const selectedContent = editor.state.doc.slice(from, to).content;
      const lines = [[]];
      let hasLineBreak = false;

      selectedContent.forEach((node) => {
        if (node.type.name === "hardBreak") {
          hasLineBreak = true;
          lines.push([]);
        } else if (node.isText && /[\r\n]/.test(node.text)) {
          const parts = node.text.split(/\r\n|\r|\n/);
          parts.forEach((part, index) => {
            if (part) lines[lines.length - 1].push(node.withText(part));
            if (index < parts.length - 1) {
              hasLineBreak = true;
              lines.push([]);
            }
          });
        } else {
          lines[lines.length - 1].push(node);
        }
      });

      const items = lines
        .filter((line) => line.some((node) => !node.isText || node.text.trim()))
        .map((line) => ({
          type: "listItem",
          content: [{ type: "paragraph", content: line.map((node) => node.toJSON()) }],
        }));

      if (hasLineBreak && items.length > 1) {
        editor.chain().focus().insertContentAt({ from, to }, { type: "bulletList", content: items }).run();
        return;
      }
    }

    editor.chain().focus().toggleBulletList().run();
  }

  function setLink() {
    const previous = editor.getAttributes("link").href || "";
    const href = window.prompt("Link URL (https:// or /path)", previous);
    if (href === null) return;
    if (!href) return run((chain) => chain.unsetLink())();
    if (!/^(https?:\/\/|mailto:|\/)/i.test(href)) {
      window.alert("Use a full https:// URL, mailto:, or a path starting with /.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href, target: "_blank" }).run();
  }

  function insertTable() {
    const rows = Math.min(10, Math.max(1, Number(window.prompt("Rows (1-10)", "3")) || 3));
    const cols = Math.min(8, Math.max(1, Number(window.prompt("Columns (1-8)", "3")) || 3));
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run();
  }

  function insertGroup() {
    const name = window.prompt("Group name", "New Group") || "New Group";
    editor.chain().focus().insertContent({
      type: "group",
      attrs: { name, collapsed: false },
      content: [{ type: "paragraph" }],
    }).run();
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-[#FBF3F4] px-2 py-2">
        <ToolbarButton label="Paragraph" icon="code" active={editor.isActive("paragraph")} onClick={run((chain) => chain.setParagraph())} />
        {[1, 2, 3].map((level) => (
          <ToolbarButton key={level} label={`Heading ${level}`} icon="blogs" active={editor.isActive("heading", { level })} onClick={run((chain) => chain.toggleHeading({ level }))} />
        ))}
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <ToolbarButton label="Bold" icon="bold" active={editor.isActive("bold")} onClick={run((chain) => chain.toggleBold())} />
        <ToolbarButton label="Italic" icon="italic" active={editor.isActive("italic")} onClick={run((chain) => chain.toggleItalic())} />
        <ToolbarButton label="Underline" icon="underline" active={editor.isActive("underline")} onClick={run((chain) => chain.toggleUnderline())} />
        <ToolbarButton label="Strikethrough" icon="strike" active={editor.isActive("strike")} onClick={run((chain) => chain.toggleStrike())} />
        <span className="mx-1 h-5 w-px bg-slate-300" />
        {["left", "center", "right"].map((alignment) => (
          <ToolbarButton key={alignment} label={`Align ${alignment}`} icon={`align${alignment[0].toUpperCase()}${alignment.slice(1)}`} active={editor.isActive({ textAlign: alignment })} onClick={run((chain) => chain.setTextAlign(alignment))} />
        ))}
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <ToolbarButton label="Bullet list" icon="list" active={editor.isActive("bulletList")} onClick={toggleBulletList} />
        <ToolbarButton label="Numbered list" icon="listOrdered" active={editor.isActive("orderedList")} onClick={run((chain) => chain.toggleOrderedList())} />
        <ToolbarButton label="Blockquote" icon="quote" active={editor.isActive("blockquote")} onClick={run((chain) => chain.toggleBlockquote())} />
        <ToolbarButton label="Link" icon="link" active={editor.isActive("link")} onClick={setLink} />
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <ToolbarButton label="Image" icon="image" onClick={() => setImageOpen(true)} />
        <ToolbarButton label="Table" icon="table" onClick={insertTable} />
        <ToolbarButton label="Chart" icon="chart" onClick={() => setChartOpen(true)} />
        <ToolbarButton label="Code block" icon="code" active={editor.isActive("codeBlock")} onClick={run((chain) => chain.toggleCodeBlock())} />
        <ToolbarButton label="Divider" icon="divider" onClick={run((chain) => chain.setHorizontalRule())} />
        <ToolbarButton label="Add Group" icon="group" onClick={insertGroup} />
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <ToolbarButton label="Move block up" icon="up" onClick={() => editor.chain().focus().moveBlockUp().run()} />
        <ToolbarButton label="Move block down" icon="down" onClick={() => editor.chain().focus().moveBlockDown().run()} />
        <ToolbarButton label="Move block out of group" icon="chevronLeft" onClick={() => editor.chain().focus().moveBlockOutOfGroup().run()} />
        <select
          aria-label="Move selected block to group"
          defaultValue=""
          disabled={groups.length === 0}
          onChange={(event) => {
            const groupIndex = event.target.value;
            if (groupIndex !== "") editor.chain().focus().moveBlockToGroup({ groupIndex: Number(groupIndex) }).run();
            event.target.value = "";
          }}
          className="mx-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-navy-800 disabled:opacity-40"
        >
          <option value="">Move to group…</option>
          {groups.map(({ node, index }) => (
            <option key={index} value={index}>{node.attrs.name || `Group ${index + 1}`}</option>
          ))}
        </select>
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <ToolbarButton label="Undo" icon="undo" disabled={!editor.can().undo()} onClick={run((chain) => chain.undo())} />
        <ToolbarButton label="Redo" icon="redo" disabled={!editor.can().redo()} onClick={run((chain) => chain.redo())} />
      </div>

      {editor.isActive("table") && (
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <span className="mr-1 font-bold text-slate-500">Table:</span>
          <button type="button" onClick={run((chain) => chain.addRowAfter())} className="rounded border border-slate-300 px-2 py-1">Add row</button>
          <button type="button" onClick={run((chain) => chain.addColumnAfter())} className="rounded border border-slate-300 px-2 py-1">Add column</button>
          <button type="button" onClick={run((chain) => chain.deleteRow())} className="rounded border border-slate-300 px-2 py-1">Delete row</button>
          <button type="button" onClick={run((chain) => chain.deleteColumn())} className="rounded border border-slate-300 px-2 py-1">Delete column</button>
          <button type="button" onClick={run((chain) => chain.toggleHeaderRow())} className="rounded border border-slate-300 px-2 py-1">Header row</button>
          <button type="button" onClick={run((chain) => chain.toggleHeaderColumn())} className="rounded border border-slate-300 px-2 py-1">Header column</button>
          <button type="button" onClick={run((chain) => chain.mergeCells())} className="rounded border border-slate-300 px-2 py-1">Merge cells</button>
          <button type="button" onClick={run((chain) => chain.splitCell())} className="rounded border border-slate-300 px-2 py-1">Split cell</button>
          <button type="button" onClick={run((chain) => chain.deleteTable())} className="rounded border border-rose-200 px-2 py-1 text-maroon-700">Delete table</button>
        </div>
      )}

      <EditorContent editor={editor} />

      {imageOpen && (
        <ImageDialog
          type={mediaType}
          onClose={() => setImageOpen(false)}
          onInsert={(attrs) => {
            editor.chain().focus().setImage(attrs).run();
            setImageOpen(false);
          }}
        />
      )}
      {chartOpen && (
        <ChartDialog
          onClose={() => setChartOpen(false)}
          onSave={(config) => {
            editor.chain().focus().insertContent({ type: "chart", attrs: { config } }).run();
            setChartOpen(false);
          }}
        />
      )}
    </div>
  );
}

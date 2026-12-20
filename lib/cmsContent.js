// Small, dependency-free helpers for CMS content validation.
// Rich text is stored as Tiptap JSON and rendered with a whitelist (never raw HTML).

export const ALLOWED_MEDIA_TYPES = ["blog", "news", "product", "thumbnail"];
export const ALLOWED_CHART_TYPES = ["bar", "line", "pie", "doughnut"];

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

export function cleanText(value, max = 300) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, max);
}

export function isSafeImagePath(src) {
  const value = cleanText(src, 600);
  return value.startsWith("/") || value.startsWith("https://images.unsplash.com/");
}

export function cleanChartConfig(raw = {}) {
  const source = raw && typeof raw === "object" ? raw : {};
  const labels = Array.isArray(source.labels)
    ? source.labels.slice(0, 30).map((item) => cleanText(item, 80))
    : [];
  const datasets = Array.isArray(source.datasets)
    ? source.datasets.slice(0, 8).map((dataset) => ({
        label: cleanText(dataset?.label, 80),
        values: Array.isArray(dataset?.values)
          ? dataset.values.slice(0, 30).map((value) => {
              const number = Number(value);
              return Number.isFinite(number) ? number : 0;
            })
          : [],
        color: /^#[0-9a-f]{3,8}$/i.test(dataset?.color || "") ? dataset.color : "#7A1C2A",
      }))
    : [];
  return {
    type: ALLOWED_CHART_TYPES.includes(source.type) ? source.type : "bar",
    title: cleanText(source.title, 160),
    labels,
    datasets,
    showLegend: source.showLegend !== false,
  };
}

const NODE_KEYS = new Set([
  "doc", "paragraph", "text", "heading", "bulletList", "orderedList", "listItem",
  "blockquote", "horizontalRule", "codeBlock", "hardBreak", "image", "table",
  "tableRow", "tableHeader", "tableCell", "colgroup", "col", "chart", "group",
]);

const MARK_KEYS = new Set(["bold", "italic", "underline", "strike", "code", "link"]);

function cleanAttrs(type, attrs = {}) {
  const value = attrs && typeof attrs === "object" ? attrs : {};
  if (type === "heading") return { level: [1, 2, 3, 4, 5, 6].includes(Number(value.level)) ? Number(value.level) : 2 };
  if (type === "image") {
    return {
      src: isSafeImagePath(value.src) ? cleanText(value.src, 600) : "/images/og/default-og.jpg",
      alt: cleanText(value.alt, 200),
      caption: cleanText(value.caption, 300),
      align: ["left", "center", "right"].includes(value.align) ? value.align : "center",
      width: Number(value.width) >= 40 && Number(value.width) <= 1600 ? Number(value.width) : 800,
    };
  }
  if (type === "chart") return { config: cleanChartConfig(value.config) };
  if (type === "group") {
    return { name: cleanText(value.name, 120) || "Group", collapsed: Boolean(value.collapsed) };
  }
  if (type === "tableCell" || type === "tableHeader") {
    return {
      colspan: Number(value.colspan) > 0 ? Number(value.colspan) : 1,
      rowspan: Number(value.rowspan) > 0 ? Number(value.rowspan) : 1,
      colwidth: Array.isArray(value.colwidth) ? value.colwidth.slice(0, 20).map((n) => Number(n) || null) : null,
      background: /^#[0-9a-f]{3,8}$/i.test(value.background || "") ? value.background : null,
      textAlign: ["left", "center", "right"].includes(value.textAlign) ? value.textAlign : null,
    };
  }
  if (type === "col") return { colwidth: Number(value.colwidth) > 0 ? Number(value.colwidth) : null };
  if (type === "codeBlock") return { language: cleanText(value.language, 40) || null };
  return {};
}

function cleanMark(mark) {
  if (!mark || !MARK_KEYS.has(mark.type)) return null;
  if (mark.type === "link") {
    const href = cleanText(mark.attrs?.href, 500);
    if (!/^(https?:\/\/|mailto:|\/)/i.test(href)) return null;
    return { type: "link", attrs: { href, target: "_blank", rel: "noopener noreferrer nofollow" } };
  }
  return { type: mark.type };
}

function cleanNode(node, depth = 0) {
  if (!node || typeof node !== "object" || depth > 40) return null;
  if (!NODE_KEYS.has(node.type)) return null;
  const result = { type: node.type, attrs: cleanAttrs(node.type, node.attrs) };
  if (typeof node.text === "string") result.text = node.text.slice(0, 10000);
  if (Array.isArray(node.marks)) {
    const marks = node.marks.map(cleanMark).filter(Boolean);
    if (marks.length) result.marks = marks;
  }
  if (Array.isArray(node.content)) {
    result.content = node.content.slice(0, 500).map((child) => cleanNode(child, depth + 1)).filter(Boolean);
  }
  return result;
}

export function sanitizeRichText(value) {
  const raw = typeof value === "string" ? value : JSON.stringify(value ?? null);
  if (!raw || raw.length > 500000) return null;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || parsed.type !== "doc" || !Array.isArray(parsed.content)) return null;
  return cleanNode(parsed);
}

export function richTextToPlainText(value) {
  const doc = typeof value === "object" && value ? value : sanitizeRichText(value);
  if (!doc) return "";
  const parts = [];
  function walk(node) {
    if (!node || typeof node !== "object") return;
    if (typeof node.text === "string") parts.push(node.text);
    if (node.attrs?.config?.title) parts.push(node.attrs.config.title);
    if (node.attrs?.name && node.type === "group") parts.push(node.attrs.name);
    if (Array.isArray(node.content)) node.content.forEach(walk);
  }
  walk(doc);
  return parts.join(" ").replace(/\s+/g, " ").trim().slice(0, 2000);
}

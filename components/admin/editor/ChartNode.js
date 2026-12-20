import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import ChartNodeView from "./ChartNodeView";

export const Chart = Node.create({
  name: "chart",
  group: "block",
  atom: true,

  addAttributes() {
    return {
      config: {
        default: { type: "bar", title: "Chart", labels: [], datasets: [], showLegend: true },
        parseHTML: (element) => {
          try {
            return JSON.parse(element.getAttribute("data-chart") || "null");
          } catch {
            return null;
          }
        },
        renderHTML: (attributes) => ({ "data-chart": JSON.stringify(attributes.config) }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="chart"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "chart" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(ChartNodeView);
  },
});

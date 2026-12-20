import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import GroupNodeView from "./GroupNodeView";

export const ContentGroup = Node.create({
  name: "group",
  group: "block",
  content: "block+",

  addAttributes() {
    return {
      name: { default: "Group" },
      collapsed: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-collapsed") === "true",
        renderHTML: (attributes) => ({ "data-collapsed": String(attributes.collapsed) }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'section[data-type="group"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["section", mergeAttributes(HTMLAttributes, { "data-type": "group" }), 0];
  },

  addNodeView() {
    return ReactNodeViewRenderer(GroupNodeView);
  },
});

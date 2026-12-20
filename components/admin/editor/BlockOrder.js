import { Extension } from "@tiptap/core";

// Commands for reordering top-level blocks/groups and moving blocks into groups.
// They rebuild only the top-level fragment, so Tiptap JSON structure is preserved.
function applyChildren(tr, children) {
  const nextDoc = tr.doc.type.create(null, children);
  tr.replaceWith(0, tr.doc.content.size, nextDoc.content);
  return true;
}

function swap(items, a, b) {
  const next = [...items];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

function location(state) {
  const $from = state.selection.$from;
  const topIndex = $from.index(0);
  const topNode = state.doc.child(topIndex);
  if ($from.depth >= 2 && topNode?.type.name === "group") {
    return { topIndex, innerIndex: $from.index(1) };
  }
  return { topIndex, innerIndex: -1 };
}

function indexAt(doc, pos) {
  if (pos == null) return -1;
  const resolved = doc.resolve(Math.min(Math.max(pos, 0), doc.content.size));
  return resolved.index(0);
}

export const BlockOrder = Extension.create({
  name: "blockOrder",

  addCommands() {
    return {
      moveBlockUp:
        () =>
        ({ state, tr, dispatch }) => {
          if (!dispatch) return true;
          const { topIndex, innerIndex } = location(state);
          const children = [...state.doc.content.content];
          if (innerIndex > 0) {
            const group = children[topIndex];
            children[topIndex] = group.type.create(group.attrs, swap([...group.content.content], innerIndex, innerIndex - 1));
          } else if (innerIndex === -1 && topIndex > 0) {
            return applyChildren(tr, swap(children, topIndex, topIndex - 1));
          } else {
            return false;
          }
          return applyChildren(tr, children);
        },

      moveBlockDown:
        () =>
        ({ state, tr, dispatch }) => {
          if (!dispatch) return true;
          const { topIndex, innerIndex } = location(state);
          const children = [...state.doc.content.content];
          if (innerIndex >= 0) {
            const group = children[topIndex];
            if (innerIndex >= group.childCount - 1) return false;
            const updated = group.type.create(group.attrs, swap([...group.content.content], innerIndex, innerIndex + 1));
            children[topIndex] = updated;
          } else if (innerIndex === -1 && topIndex < children.length - 1) {
            return applyChildren(tr, swap(children, topIndex, topIndex + 1));
          } else {
            return false;
          }
          return applyChildren(tr, children);
        },

      moveBlockToGroup:
        ({ groupIndex }) =>
        ({ state, tr, dispatch }) => {
          if (!dispatch) return true;
          const { topIndex, innerIndex } = location(state);
          const children = [...state.doc.content.content];
          let target = Number(groupIndex);
          if (!Number.isInteger(target) || !children[target] || children[target].type.name !== "group") return false;

          let block;
          if (innerIndex >= 0) {
            const source = children[topIndex];
            if (source.childCount <= 1 || target === topIndex) return false;
            const inner = [...source.content.content];
            [block] = inner.splice(innerIndex, 1);
            children[topIndex] = source.type.create(source.attrs, inner);
          } else {
            if (topIndex === target || children[topIndex]?.type.name === "group") return false;
            [block] = children.splice(topIndex, 1);
            if (topIndex < target) target -= 1;
          }

          const group = children[target];
          children[target] = group.type.create(group.attrs, [...group.content.content, block]);
          return applyChildren(tr, children);
        },

      moveBlockOutOfGroup:
        () =>
        ({ state, tr, dispatch }) => {
          if (!dispatch) return true;
          const { topIndex, innerIndex } = location(state);
          if (innerIndex < 0) return false;
          const children = [...state.doc.content.content];
          const group = children[topIndex];
          if (group.childCount <= 1) return false;
          const inner = [...group.content.content];
          const [block] = inner.splice(innerIndex, 1);
          children.splice(topIndex + 1, 0, block);
          children[topIndex] = group.type.create(group.attrs, inner);
          return applyChildren(tr, children);
        },

      moveGroupUp:
        ({ pos }) =>
        ({ state, tr, dispatch }) => {
          if (!dispatch) return true;
          const index = indexAt(state.doc, pos);
          if (index <= 0) return false;
          return applyChildren(tr, swap([...state.doc.content.content], index, index - 1));
        },

      moveGroupDown:
        ({ pos }) =>
        ({ state, tr, dispatch }) => {
          if (!dispatch) return true;
          const children = [...state.doc.content.content];
          const index = indexAt(state.doc, pos);
          if (index < 0 || index >= children.length - 1) return false;
          return applyChildren(tr, swap(children, index, index + 1));
        },
    };
  },
});

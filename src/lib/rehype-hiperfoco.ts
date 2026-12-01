import type { Element, ElementContent, Root, Text } from "hast";

/**
 * Transforma blockquotes do markdown nos dois elementos do blog:
 *
 * - Tangente:  `> [!tangente] texto`  →  <aside class="tangent">
 * - Citação:   `> frase` + última linha `> — autor`  →  <blockquote class="quote"> com <cite>
 */
export function rehypeHiperfoco() {
  return (tree: Root) => visit(tree);
}

const TANGENT = /^\s*\[!tangente\]\s*/i;

function visit(node: Root | Element) {
  for (const child of node.children) {
    if (child.type !== "element") continue;
    if (child.tagName === "blockquote") transformBlockquote(child);
    else visit(child);
  }
}

function paragraphs(el: Element) {
  return el.children.filter((c): c is Element => c.type === "element" && c.tagName === "p");
}

function firstText(el: Element): Text | undefined {
  for (const c of el.children) {
    if (c.type === "text") return c;
    if (c.type === "element") {
      const t = firstText(c);
      if (t) return t;
    }
  }
  return undefined;
}

function transformBlockquote(el: Element) {
  const ps = paragraphs(el);
  const first = ps[0] && firstText(ps[0]);

  if (first && TANGENT.test(first.value)) {
    first.value = first.value.replace(TANGENT, "");
    const body: Element = {
      type: "element",
      tagName: "div",
      properties: { className: ["tangent-body"] },
      children: el.children,
    };
    const label: Element = {
      type: "element",
      tagName: "button",
      properties: { type: "button", className: ["tangent-label"], ariaExpanded: "false" },
      children: [
        { type: "element", tagName: "span", properties: { className: ["dot"], ariaHidden: "true" }, children: [] },
        { type: "text", value: "tangente" },
      ],
    };
    el.tagName = "aside";
    el.properties = { className: ["tangent"], ariaLabel: "Tangente" };
    el.children = [label, body];
    return;
  }

  el.properties = { ...el.properties, className: ["quote"] };
  const last = ps[ps.length - 1];
  const lastText = last && firstText(last);
  if (ps.length > 1 && lastText && /^\s*[—–-]\s+/.test(lastText.value)) {
    lastText.value = lastText.value.replace(/^\s*[—–]\s+/, "— ").replace(/^\s*-\s+/, "— ");
    const cite: Element = { type: "element", tagName: "cite", properties: {}, children: last.children as ElementContent[] };
    el.children = el.children.map((c) => (c === last ? cite : c));
  }
}

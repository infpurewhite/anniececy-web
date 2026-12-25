/**
 * Minimal DOM construction helper. Text is always inserted as text nodes,
 * never parsed as HTML, so dataset content cannot inject markup.
 *
 * @module dom
 */

/**
 * Create an element.
 *
 * @param {string} tag Tag name.
 * @param {Record<string, unknown>} [attributes] Attributes. "class" sets
 *   className, "dataset" merges data attributes, functions under "on…" keys
 *   become event listeners, true sets a boolean attribute, and null, undefined
 *   or false are skipped.
 * @param {...(Node|string|number|null|undefined|false|Array)} children Child nodes or text.
 * @returns {HTMLElement}
 */
export function h(tag, attributes = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") element.className = String(value);
    else if (key === "dataset") Object.assign(element.dataset, value);
    else if (key.startsWith("on") && typeof value === "function") {
      element.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) element.setAttribute(key, "");
    else element.setAttribute(key, String(value));
  }
  append(element, children);
  return element;
}

/**
 * Expandable list of full references. Items carry the id "ref-<scope>-<source id>",
 * because the same source can be listed for several crops on one page.
 *
 * @param {string} scope Name of the list, unique on the page.
 * @param {string} title Text of the summary.
 * @param {{id: string, segments: import("./citations.js").ReferenceSegment[]}[]} references References in display order.
 * @returns {HTMLElement}
 */
export function referenceDetails(scope, title, references) {
  return h(
    "details",
    { class: "sources" },
    h("summary", {}, title),
    h(
      "ol",
      { class: "reference-list" },
      references.map(({ id, segments }) =>
        h(
          "li",
          { id: referenceAnchor(scope, id) },
          segments.map((segment) => {
            if (segment.href) return h("a", { href: segment.href, rel: "noopener" }, segment.text);
            return segment.italic ? h("i", {}, segment.text) : segment.text;
          }),
        ),
      ),
    ),
  );
}

/** Id of a reference within one expandable list. */
export function referenceAnchor(scope, sourceId) {
  return `ref-${scope}-${sourceId}`;
}

/**
 * Link from an in-text citation to its full reference; following it opens the list.
 *
 * @param {string} scope Name of the list that holds the reference.
 * @param {string} sourceId Source identifier.
 * @param {string} text Citation text.
 * @returns {HTMLElement}
 */
export function citationAnchor(scope, sourceId, text) {
  const id = referenceAnchor(scope, sourceId);
  const open = () => {
    const list = document.getElementById(id)?.closest("details");
    if (list) list.open = true;
  };
  return h("a", { class: "citation", href: `#${id}`, onclick: open }, text);
}

/**
 * Append children (nested arrays allowed) to a parent node.
 *
 * @param {Node} parent Parent node.
 * @param {Array} children Children to append.
 * @returns {Node} The parent node.
 */
export function append(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

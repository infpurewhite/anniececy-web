/**
 * Harvard (author–date) citation formatting for dataset sources.
 * Pure functions only; no DOM access.
 *
 * @module citations
 */

/**
 * Words used in citations and references. Pass another set to localise them;
 * titles, journals and publishers are never translated.
 *
 * @typedef {{and: string, availableAt: string, article: string, noDate: string}} CitationTerms
 */

/** English citation terms (the default). */
export const ENGLISH_TERMS = Object.freeze({
  and: "and",
  availableAt: "Available at:",
  article: "article",
  noDate: "n.d.",
});

/**
 * Name used for an author in citations.
 *
 * @param {{family?: string, given?: string, literal?: string}} author Author record.
 * @returns {string}
 */
function citationName(author) {
  return author.literal ?? author.family;
}

/**
 * Join names as "A", "A and B", or "A, B and C".
 *
 * @param {string[]} names Names to join.
 * @param {string} [conjunction] Word before the last name ("and"; "y" in Spanish).
 * @returns {string}
 */
export function joinNames(names, conjunction = ENGLISH_TERMS.and) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${conjunction} ${names.at(-1)}`;
}

/**
 * Author part of an in-text citation, e.g. "Wang and Zhu" or "Campos et al.".
 *
 * @param {object} source Source record.
 * @param {CitationTerms} [terms] Citation terms.
 * @returns {string}
 */
function citationAuthors(source, terms = ENGLISH_TERMS) {
  const names = source.authors.map(citationName);
  return names.length > 2 ? `${names[0]} et al.` : joinNames(names, terms.and);
}

/**
 * Year labels that keep author–date citations unique: works sharing the same
 * author part and year get "a", "b", … in reference-list (title) order.
 *
 * @param {object[]} sources Source records that will be cited together.
 * @returns {Map<string, string>} Source id → year label, e.g. "2012a".
 */
export function yearLabels(sources, terms = ENGLISH_TERMS) {
  const groups = new Map();
  for (const source of sortReferences(sources)) {
    const key = `${citationAuthors(source)}|${source.year}`;
    groups.set(key, [...(groups.get(key) ?? []), source]);
  }
  const labels = new Map();
  for (const group of groups.values()) {
    group.forEach((source, index) => {
      const year = String(source.year ?? terms.noDate);
      const suffix = group.length > 1 ? String.fromCharCode(97 + index) : "";
      labels.set(source.id, `${year}${suffix}`);
    });
  }
  return labels;
}

/**
 * In-text citation without parentheses, e.g. "Wang and Zhu, 2019" or
 * "Campos et al., 2006".
 *
 * @param {object} source Source record.
 * @param {string} [yearLabel] Year, possibly disambiguated (see {@link yearLabels}).
 * @param {CitationTerms} [terms] Citation terms.
 * @returns {string}
 */
export function inTextCitation(source, yearLabel, terms = ENGLISH_TERMS) {
  return `${citationAuthors(source, terms)}, ${yearLabel ?? String(source.year ?? terms.noDate)}`;
}

/**
 * DOI as a resolvable HTTPS URL.
 *
 * @param {string} doi Bare DOI, e.g. "10.1002/jsfa.2529".
 * @returns {string}
 */
export function doiUrl(doi) {
  return `https://doi.org/${doi}`;
}

/**
 * @typedef {object} ReferenceSegment
 * @property {string} text Text of the segment.
 * @property {boolean} [italic] Whether the segment is set in italics.
 * @property {string} [href] Link target, if the segment is a link.
 */

/**
 * Full Harvard reference as ordered segments, so that a renderer can apply
 * italics and links without parsing strings.
 *
 * @param {object} source Source record.
 * @param {string} [yearLabel] Year, possibly disambiguated (see {@link yearLabels}).
 * @param {{terms?: CitationTerms, translate?: (text: string) => string}} [options] Citation
 *   terms, and a translator for descriptive fields (edition, place); titles are never translated.
 * @returns {ReferenceSegment[]}
 */
export function referenceSegments(source, yearLabel, { terms = ENGLISH_TERMS, translate = (text) => text } = {}) {
  const year = yearLabel ?? String(source.year ?? terms.noDate);
  const authors = joinNames(
    source.authors.map((a) => (a.literal ? a.literal : `${a.family}, ${a.given}`)),
    terms.and,
  );
  const segments = [{ text: `${authors} (${year}) ` }];

  if (source.type === "article") {
    const issue = source.issue ? `(${source.issue})` : "";
    const pages = /^\d+$/.test(source.pages) ? `${terms.article} ${source.pages}` : `pp. ${source.pages}`;
    segments.push(
      { text: `‘${source.title}’, ` },
      { text: source.container, italic: true },
      { text: `, ${source.volume}${issue}, ${pages}.` },
    );
  } else {
    segments.push({ text: source.title, italic: true }, { text: "." });
    if (source.container) segments.push({ text: ` ${source.container}.` });
    if (source.edition) {
      const edition = translate(source.edition);
      segments.push({ text: ` ${edition}${edition.endsWith(".") ? "" : "."}` });
    }
    const imprint = [source.place && translate(source.place), source.publisher].filter(Boolean).join(": ");
    if (imprint) segments.push({ text: ` ${imprint}.` });
  }

  if (source.doi) {
    segments.push({ text: " " }, { text: `doi:${source.doi}`, href: doiUrl(source.doi) });
  } else if (source.url) {
    segments.push({ text: ` ${terms.availableAt} ` }, { text: source.url, href: source.url });
  }
  return segments;
}

/**
 * Identifiers of the sources that one crop record cites, without repeats:
 * its composition source, sources of single values, then those of its notes.
 *
 * @param {object} crop Crop record.
 * @returns {string[]}
 */
export function cropSourceIds(crop) {
  const { source, values = {} } = crop.composition;
  const cited = [source, ...Object.values(values).map((entry) => entry.source), ...crop.notes.flatMap((note) => note.refs)];
  return [...new Set(cited.filter(Boolean))];
}

/**
 * Full Harvard reference as plain text.
 *
 * @param {object} source Source record.
 * @param {string} [yearLabel] Year, possibly disambiguated (see {@link yearLabels}).
 * @returns {string}
 */
export function formatReference(source, yearLabel, options) {
  return referenceSegments(source, yearLabel, options)
    .map((segment) => segment.text)
    .join("");
}

/**
 * Identifier part of a source-record citation, without the record's quoted
 * name: "FDC ID 168874 (SR Legacy NDB 20035), 'Quinoa, uncooked'" becomes
 * "FDC ID 168874 (SR Legacy NDB 20035)". Used where the name, which is in the
 * source's language, should not be shown. Text without a quoted name is
 * returned unchanged.
 *
 * @param {string} record Source-record citation.
 * @returns {string}
 */
export function recordIdentifier(record) {
  const match = /^(.+?), '.+'$/.exec(record);
  return match ? match[1] : record;
}

/**
 * Sort sources alphabetically by first author, then year.
 *
 * @param {object[]} sources Source records.
 * @returns {object[]} New array.
 */
export function sortReferences(sources) {
  const key = (s) => citationName(s.authors[0]);
  return [...sources].sort(
    (a, b) =>
      key(a).localeCompare(key(b), "en-GB", { sensitivity: "base" }) ||
      (a.year ?? 0) - (b.year ?? 0) ||
      a.title.localeCompare(b.title, "en-GB"),
  );
}

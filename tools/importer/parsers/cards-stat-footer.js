/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-stat-footer
 * Source: /personas/la-liga "¿Cómo acumular opciones?" grid (section:nth-of-type(4) > div.grid)
 * Library convention (Cards, 2 columns): one row per card:
 *   cell 1: title paragraph + text paragraph(s) (keeps <strong>)
 *   cell 2 (footer band): "Acumulas<br><strong>N opciones</strong>" + optional note paragraph
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

function appendInline(src, target, document) {
  [...src.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const t = n.textContent.replace(/[​ ]/g, ' ').replace(/\s+/g, ' ');
      if (t) target.append(t);
      return;
    }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toUpperCase();
    if (['SVG', 'SCRIPT', 'STYLE'].includes(tag)) return;
    if (tag === 'BR') { target.append(document.createElement('br')); return; }
    if (tag === 'STRONG' || tag === 'B') {
      if (!clean(n.textContent)) { target.append(' '); return; }
      const s = document.createElement('strong');
      appendInline(n, s, document);
      target.append(s);
      return;
    }
    appendInline(n, target, document);
  });
}

function tidy(el) {
  el.innerHTML = el.innerHTML
    .replace(/\s*<br>\s*/g, '<br>')
    .replace(/<strong>\s+/g, ' <strong>')
    .replace(/\s+<\/strong>/g, '</strong> ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s+|\s+$/g, '')
    .replace(/^(<br>)+|(<br>)+$/g, '');
  return el;
}

function para(src, document) {
  const p = document.createElement('p');
  appendInline(src, p, document);
  tidy(p);
  return clean(p.textContent) ? p : null;
}

const BLOCK = /^(P|DIV|H[1-6]|UL|OL|LI|SECTION|ARTICLE|TABLE)$/;

// leaf text blocks of a container: paragraphs, leaf elements, and runs of loose inline nodes
// (the importer unwraps bare <span>s, e.g. the "POR ÚNICA VEZ ..." note becomes a loose text node)
function textBlocks(container) {
  const doc = container.ownerDocument;
  const out = [];
  let run = null;
  const flush = () => {
    if (run && clean(run.textContent)) out.push(run);
    run = null;
  };
  [...container.childNodes].forEach((child) => {
    if (child.nodeType === 1 && BLOCK.test(child.tagName)) {
      flush();
      if (!clean(child.textContent)) return;
      if (child.tagName === 'P' || !child.querySelector('p, div')) out.push(child);
      else out.push(...textBlocks(child));
      return;
    }
    if (child.nodeType !== 1 && child.nodeType !== 3) return;
    if (!run) run = doc.createElement('span');
    run.append(child.cloneNode(true));
  });
  flush();
  return out;
}

export default function parse(element, { document }) {
  const cells = [];
  const cards = element.querySelectorAll(':scope > article').length
    ? [...element.querySelectorAll(':scope > article')]
    : [...element.children];

  cards.forEach((card) => {
    const parts = [...card.children].filter((c) => clean(c.textContent));
    if (!parts.length) return;
    const bodySrc = parts[0];
    const bandSrc = parts.length > 1 ? parts[parts.length - 1] : null;

    const body = textBlocks(bodySrc).map((b) => para(b, document)).filter(Boolean);
    const band = bandSrc ? textBlocks(bandSrc).map((b) => para(b, document)).filter(Boolean) : [];

    cells.push([body, band]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-stat-footer', cells });
  element.replaceWith(block);
}

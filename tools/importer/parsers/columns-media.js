/* eslint-disable */
/* global WebImporter */
/**
 * Parser: columns-media
 * Source: /personas/seguros claims help (div.bg-section > div.container.mx-auto > div.flex)
 * Library convention (Columns): one row, one cell per column -> [image | H3, paragraph(s), CTA]
 * The CTA is an outline pill on the source: authored as <em><a> (secondary button).
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

function copyRich(src, target, document) {
  [...src.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      if (n.textContent.trim()) target.append(n.textContent.replace(/\s+/g, ' '));
    } else if (n.tagName === 'BR') {
      target.append(document.createElement('br'));
    } else if (n.tagName === 'STRONG' || n.tagName === 'B') {
      const s = document.createElement('strong');
      s.textContent = clean(n.textContent);
      target.append(s);
    } else if (clean(n.textContent)) {
      target.append(clean(n.textContent));
    }
  });
  if (target.firstChild && target.firstChild.nodeType === 3) target.firstChild.textContent = target.firstChild.textContent.replace(/^\s+/, '');
  if (target.lastChild && target.lastChild.nodeType === 3) target.lastChild.textContent = target.lastChild.textContent.replace(/\s+$/, '');
  return target;
}

export default function parse(element, { document }) {
  const imageCell = [];
  const srcImg = element.querySelector('img');
  if (srcImg && srcImg.getAttribute('src')) {
    const img = document.createElement('img');
    img.src = srcImg.getAttribute('src');
    img.alt = srcImg.getAttribute('alt') || '';
    imageCell.push(img);
  }

  const textCell = [];
  const heading = element.querySelector('h1, h2, h3, h4');
  if (heading && clean(heading.textContent)) textCell.push(copyRich(heading, document.createElement('h3'), document));
  element.querySelectorAll('p').forEach((p) => {
    if (clean(p.textContent)) textCell.push(copyRich(p, document.createElement('p'), document));
  });
  const cta = [...element.querySelectorAll('a[href]')].find((a) => clean(a.textContent));
  if (cta) {
    const p = document.createElement('p');
    const em = document.createElement('em');
    const a = document.createElement('a');
    a.href = cta.getAttribute('href');
    a.textContent = clean(cta.textContent);
    em.append(a);
    p.append(em);
    textCell.push(p);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-media', cells: [[imageCell, textCell]] });
  element.replaceWith(block);
}

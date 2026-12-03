/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-document
 * Source: /personas/seguros "Nuestras Normativas" desktop grid (section.container div.lg:grid.grid-cols-3)
 * Library convention (Cards): one row per card -> [image/icon | text]
 * Icon cell: :pdf:. Text cell: one link paragraph (document title linked to the file).
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];
  [...element.querySelectorAll('a[href]')].forEach((doc) => {
    const title = clean((doc.querySelector('p') || doc).textContent);
    if (!title) return;
    const holder = doc.querySelector('[data-excat-icon]');
    const iconCell = `:${holder ? holder.getAttribute('data-excat-icon') : 'pdf'}:`;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = doc.getAttribute('href');
    a.textContent = title;
    p.append(a);
    cells.push([iconCell, [p]]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-document', cells });
  element.replaceWith(block);
}

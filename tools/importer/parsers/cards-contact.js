/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-contact
 * Source: /personas/seguros "Contacto" grid (section.container div.grid.md:grid-cols-3)
 * Library convention (Cards): one row per card -> [image/icon | text]
 * Icon cell: :telefono: / :smartphone: / :pin: (stashed as data-excat-icon in preprocess).
 * Text cell (source order): label paragraph, link-only value paragraph, hours paragraph(s) with <br>.
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];
  [...element.children].forEach((card) => {
    if (!clean(card.textContent)) return;
    const holder = card.querySelector('[data-excat-icon]');
    const iconCell = holder ? `:${holder.getAttribute('data-excat-icon')}:` : '';

    const textCell = [];
    card.querySelectorAll('p, a[href]').forEach((src) => {
      if (!clean(src.textContent)) return;
      const p = document.createElement('p');
      if (src.tagName === 'A') {
        const a = document.createElement('a');
        a.href = src.getAttribute('href');
        a.textContent = clean(src.textContent);
        p.append(a);
      } else {
        if (src.closest('a')) return;
        [...src.childNodes].forEach((n) => {
          if (n.nodeType === 3) { if (n.textContent.trim()) p.append(clean(n.textContent)); }
          else if (n.tagName === 'BR') p.append(document.createElement('br'));
          else if (clean(n.textContent)) p.append(clean(n.textContent));
        });
      }
      textCell.push(p);
    });

    cells.push([iconCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-contact', cells });
  element.replaceWith(block);
}

/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-icon-tiles
 * Source: #beneficiosHome_categorias .categorias > div.w-full (category tiles)
 * Rows: one per tile -> [icon | label link]
 * Source icons are icon-font glyphs (span.icos-*); they are emitted as EDS
 * :icon-name: tokens (rendered from /icons/<name>.svg).
 */
const ICONS_BY_SLUG = {
  sabores: 'restaurant-fork-knife-1',
  viajes: 'plane-take-off',
  sustentable: 'plant',
  bienestar: 'fitness-dumbbell',
  panoramas: 'ticket-1',
  marcas: 'tags-1',
  delivery: 'scooter',
};

export default function parse(element, { document }) {
  const cells = [];
  const tiles = [...element.querySelectorAll('a.card__categoria')];

  tiles.forEach((tile) => {
    const iconCell = [];
    const img = tile.querySelector('img');
    if (img) {
      const i = document.createElement('img');
      i.src = img.getAttribute('src');
      i.alt = img.getAttribute('alt') || '';
      iconCell.push(i);
    } else {
      const glyph = [...tile.querySelectorAll('span')]
        .map((s) => (s.className.match(/\bicos-([a-z0-9-]+)/) || [])[1])
        .find(Boolean);
      // Fallback when empty glyph spans were stripped before parsing
      const slug = (tile.getAttribute('href') || '').split('?')[0].replace(/\/$/, '').split('/').pop();
      const name = glyph || ICONS_BY_SLUG[slug];
      if (name) iconCell.push(document.createTextNode(`:${name}:`));
    }

    const labelEl = [...tile.querySelectorAll('span')].find((s) => s.textContent.trim());
    const labelText = labelEl ? labelEl.textContent.trim() : tile.textContent.trim();
    const contentCell = [];
    const href = tile.getAttribute('href');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = labelText;
      contentCell.push(a);
    } else if (labelText) {
      contentCell.push(document.createTextNode(labelText));
    }

    cells.push([iconCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon-tiles', cells });
  element.replaceWith(block);
}

/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-icon-tiles (la-liga prize grid; personas' cards-icon-tiles parser expects link tiles)
 * Source: main.modyo-widget > section:nth-of-type(3) div.grid
 * Library convention (Cards, 2 columns): one row per tile: [:icon-name: token | label text]. No links.
 * Icon names are stashed as data-excat-icon in preprocess (icon-font spans and the inline SVG ball
 * are dropped by the importer).
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();
const ICONS = { 'icos-plane-take-off': 'plane-take-off', 'icos-building-1': 'building-1' };

function iconName(tile) {
  const holder = tile.hasAttribute('data-excat-icon') ? tile : tile.querySelector('[data-excat-icon]');
  if (holder) return holder.getAttribute('data-excat-icon');
  const glyph = tile.querySelector('span[class*="icos-"]');
  const cls = glyph && [...glyph.classList].find((c) => ICONS[c]);
  if (cls) return ICONS[cls];
  if (tile.querySelector('svg')) return 'soccer-ball';
  return '';
}

export default function parse(element, { document }) {
  const cells = [];
  [...element.children].forEach((tile) => {
    const label = clean(tile.textContent);
    const icon = iconName(tile);
    if (!label && !icon) return;
    cells.push([icon ? `:${icon}:` : '', label]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon-tiles (prize)', cells });
  element.replaceWith(block);
}

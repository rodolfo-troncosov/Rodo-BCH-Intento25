import { decorateIcons } from '../../scripts/aem.js';

const ICON_TOKEN = /^:([a-z0-9-]+):$/i;

/**
 * Turns a cell that only holds an icon token (e.g. ":plant:") into an EDS icon span.
 * The publishing pipeline normally does this; raw previews may still contain the token text.
 * @param {Element} cell
 */
function decorateIconToken(cell) {
  if (cell.querySelector('.icon, img, picture')) return;
  const match = cell.textContent.trim().match(ICON_TOKEN);
  if (!match) return;
  const span = document.createElement('span');
  span.className = `icon icon-${match[1].toLowerCase()}`;
  cell.replaceChildren(span);
  decorateIcons(cell);
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    [...row.children].forEach(decorateIconToken);

    const li = document.createElement('li');
    const icon = row.querySelector('picture, img, .icon');
    const link = row.querySelector('a');
    const label = [...row.children].map((c) => c.textContent.trim()).filter(Boolean).join(' ');

    const tile = document.createElement(link ? 'a' : 'div');
    tile.className = 'cards-icon-tiles-tile';
    if (link) {
      tile.href = link.href;
      if (link.title) tile.title = link.title;
      if (link.target) tile.target = link.target;
    }
    if (icon) {
      const iconWrap = document.createElement('span');
      iconWrap.className = 'cards-icon-tiles-icon';
      // SVG icons are painted as a mask so they follow the tile text color
      const svg = icon.matches('.icon') ? icon.querySelector('img[src$=".svg"]') : null;
      if (svg) {
        iconWrap.classList.add('cards-icon-tiles-icon-mask');
        iconWrap.style.setProperty('--cards-icon-tiles-mask', `url("${svg.src}")`);
      }
      iconWrap.append(icon.closest('picture') || icon);
      tile.append(iconWrap);
    }
    if (label) {
      const text = document.createElement('span');
      text.className = 'cards-icon-tiles-label';
      text.textContent = label;
      tile.append(text);
    }
    if (!tile.children.length) return;
    li.append(tile);
    ul.append(li);
  });
  block.replaceChildren(ul);
}

import { createOptimizedPicture } from '../../scripts/aem.js';
import decorateIconTokens from '../../scripts/icon-tokens.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]));
  });
}

const isLinkOnly = (p) => {
  const link = p.querySelector('a');
  return !!link && p.textContent.trim() === link.textContent.trim();
};
const mediaOf = (el) => el.closest('picture') || el;
const isMediaOnly = (el) => !!el.querySelector('picture, img') && !el.textContent.trim();

function buildCard(row) {
  const cells = [...row.children];
  const imageCell = cells.find(isMediaOnly);
  const bodyCells = cells.filter((c) => c !== imageCell && (c.textContent.trim() || c.querySelector('img, .icon')));

  const li = document.createElement('li');
  li.className = 'cards-badge-image-card';

  const media = document.createElement('div');
  media.className = 'cards-badge-image-media';
  const image = imageCell?.querySelector('picture') || imageCell?.querySelector('img');
  if (image) media.append(image);

  const body = document.createElement('div');
  body.className = 'cards-badge-image-body';
  bodyCells.forEach((cell) => body.append(...cell.childNodes));

  // a cell with bare text (no <p>) is wrapped so the slot logic below can work on paragraphs
  if (!body.querySelector('p') && body.textContent.trim()) {
    const p = document.createElement('p');
    p.append(...body.childNodes);
    body.append(p);
  }

  const paragraphs = [...body.querySelectorAll(':scope > p')]
    .filter((p) => p.textContent.trim() || p.querySelector('img, .icon'));
  const ctas = paragraphs.filter(isLinkOnly);
  const rest = paragraphs.filter((p) => !ctas.includes(p));
  const title = rest.find((p) => p.querySelector('.icon, img')) || rest[rest.length - 1];
  const badge = rest.find((p) => p !== title) || null;

  if (badge) {
    badge.classList.add('cards-badge-image-badge');
    // styling hook from the badge's first line, e.g. data-badge="prima-mensual"
    const firstLine = (badge.firstChild?.textContent || badge.textContent).trim();
    const key = firstLine.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    if (key) li.dataset.badge = key;
    media.prepend(badge);
  }

  if (title) {
    title.classList.add('cards-badge-image-title');
    const icon = title.querySelector('.icon') || title.querySelector('img');
    if (icon) {
      const iconEl = icon.closest('.icon') || mediaOf(icon);
      const wrap = document.createElement('span');
      wrap.className = 'cards-badge-image-icon';
      wrap.append(iconEl);
      const text = document.createElement('span');
      text.className = 'cards-badge-image-name';
      text.append(...title.childNodes);
      title.replaceChildren(wrap, text);
    }
  }

  ctas.forEach((p) => {
    p.classList.add('cards-badge-image-cta');
    p.querySelector('a').classList.add('cards-badge-image-button');
  });

  if (media.children.length) li.append(media);
  li.append(body);
  return li;
}

export default function decorate(block) {
  decorateIconTokens(block);
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('img')) return;
    ul.append(buildCard(row));
  });
  optimizeImages(ul);
  block.replaceChildren(ul);
}

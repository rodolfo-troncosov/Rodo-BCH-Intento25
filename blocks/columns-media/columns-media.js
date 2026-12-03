import { createOptimizedPicture } from '../../scripts/aem.js';
import decorateIconTokens from '../../scripts/icon-tokens.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ media: '(min-width: 900px)', width: '1200' }, { width: '750' }]));
  });
}

const isLinkOnly = (el) => {
  const links = [...el.querySelectorAll('a')];
  return links.length > 0
    && el.textContent.trim() === links.map((a) => a.textContent).join('').trim();
};

export default function decorate(block) {
  decorateIconTokens(block);
  const rows = [...block.querySelectorAll(':scope > div')];
  rows.forEach((row) => {
    row.classList.add('columns-media-row');
    const cells = [...row.children];
    const media = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
    cells.forEach((cell) => {
      if (cell === media) {
        cell.classList.add('columns-media-image');
        return;
      }
      if (!cell.textContent.trim() && !cell.children.length) {
        cell.remove();
        return;
      }
      cell.classList.add('columns-media-text');
      [...cell.querySelectorAll(':scope > p')].forEach((p) => {
        if (isLinkOnly(p)) p.classList.add('columns-media-cta');
      });
    });
    // image first in the DOM so it stacks on top on mobile and sits left on desktop
    if (media && media !== row.firstElementChild) row.prepend(media);
    if (!media) row.classList.add('no-image');
  });
  optimizeImages(block);
}

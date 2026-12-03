import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]));
  });
}

function isLinkOnly(el) {
  const a = el.querySelector('a');
  return el.tagName === 'P' && a && el.textContent.trim() === a.textContent.trim();
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.querySelector('picture, .icon') && !div.textContent.trim()) div.className = 'cards-icon-icon';
      else div.className = 'cards-icon-body';
    });
    const body = li.querySelector('.cards-icon-body');
    if (body) {
      const links = [...body.children].filter(isLinkOnly);
      const last = links[links.length - 1];
      if (last && last === body.lastElementChild) last.classList.add('cards-icon-link');
    }
    ul.append(li);
  });
  optimizeImages(ul);
  block.replaceChildren(ul);
}

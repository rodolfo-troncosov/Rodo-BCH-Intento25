import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '300' }]));
  });
}

function isLinkOnly(el) {
  const a = el.querySelector('a');
  return el.tagName === 'P' && a && el.textContent.trim() === a.textContent.trim();
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-horizontal-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-horizontal-card';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.querySelector('picture') && !div.textContent.trim()) div.className = 'cards-horizontal-card-image';
      else div.className = 'cards-horizontal-card-body';
    });
    const body = li.querySelector('.cards-horizontal-card-body');
    if (body) {
      const textEls = [...body.children].filter((el) => !isLinkOnly(el));
      // Eyebrow: first of two or more text elements, when it is a plain paragraph
      if (textEls.length > 1 && textEls[0].tagName === 'P' && !textEls[0].querySelector('strong, b, a')) {
        textEls[0].classList.add('cards-horizontal-eyebrow');
      }
      const linkEls = [...body.children].filter(isLinkOnly);
      linkEls.forEach((el) => el.classList.add('cards-horizontal-link'));
      const links = body.querySelectorAll('a');
      if (links.length === 1) li.classList.add('cards-horizontal-card-linked');
    }
    ul.append(li);
  });
  optimizeImages(ul);
  block.replaceChildren(ul);
}

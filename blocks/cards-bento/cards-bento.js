import { createOptimizedPicture } from '../../scripts/aem.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function isLinkOnly(el) {
  const a = el.querySelector('a');
  return el.tagName === 'P' && a && el.textContent.trim() === a.textContent.trim();
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-bento-list';
  [...block.children].forEach((row, idx) => {
    const li = document.createElement('li');
    li.className = idx === 0 ? 'cards-bento-featured' : 'cards-bento-item';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.querySelector('picture') && !div.textContent.trim()) div.className = 'cards-bento-image';
      else div.className = 'cards-bento-body';
    });

    const body = li.querySelector('.cards-bento-body');
    if (body) {
      // A paragraph holding only a picture inside the text cell is the app icon
      [...body.children].forEach((el) => {
        if (el.querySelector('picture') && !el.textContent.trim()) el.classList.add('cards-bento-icon');
      });
      const links = [...body.children].filter(isLinkOnly);
      links.forEach((el) => el.classList.add('cards-bento-link'));
      if (body.querySelectorAll('a').length === 1) li.classList.add('cards-bento-linked');
    }
    ul.append(li);
  });
  optimizeImages(ul);
  block.replaceChildren(ul);
}

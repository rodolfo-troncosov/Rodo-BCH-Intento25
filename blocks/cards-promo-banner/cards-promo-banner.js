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
  ul.className = 'cards-promo-banner-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-promo-banner-card';
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.querySelector('picture') && !div.textContent.trim()) div.className = 'cards-promo-banner-image';
      else div.className = 'cards-promo-banner-body';
    });
    const body = li.querySelector('.cards-promo-banner-body');
    if (body) {
      const textEls = [...body.children].filter((el) => !isLinkOnly(el));
      if (textEls.length > 1 && textEls[0].tagName === 'P' && !textEls[0].querySelector('strong, b')) {
        textEls[0].classList.add('cards-promo-banner-eyebrow');
      }
      textEls.filter((el) => !el.classList.contains('cards-promo-banner-eyebrow'))
        .forEach((el) => el.classList.add('cards-promo-banner-text'));
      [...body.children].filter(isLinkOnly).forEach((el) => {
        el.classList.add('cards-promo-banner-cta');
        el.querySelector('a').classList.add('button');
      });
      if (body.querySelectorAll('a').length === 1) li.classList.add('cards-promo-banner-linked');
    }
    ul.append(li);
  });
  optimizeImages(ul);
  block.replaceChildren(ul);
}

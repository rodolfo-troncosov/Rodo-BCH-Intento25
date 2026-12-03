/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-badge-image
 * Source: /personas/la-liga "¿Qué Seguros participan?" slider (#seguros .slider-seguros)
 * Library convention (Cards, 2 columns): one row per slide:
 *   cell 1: product image
 *   cell 2: badge paragraph ("prima única<br><strong>50 opciones</strong>"),
 *           title paragraph (icon img + <strong>name</strong>, source <br> collapsed to a space),
 *           CTA paragraph holding only the Contratar link
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

function copyImg(src, document) {
  const img = document.createElement('img');
  img.src = src.getAttribute('src');
  img.alt = src.getAttribute('alt') || '';
  return img;
}

// badge: first-line text + <br> + <strong> value, from the source span > p
function badgePara(src, document) {
  const strongSrc = src.querySelector('strong, b');
  const value = strongSrc ? clean(strongSrc.textContent) : '';
  let first = '';
  const walker = src.ownerDocument.createTreeWalker(src, 4);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!(strongSrc && strongSrc.contains(node))) first += node.textContent;
  }
  first = clean(first);
  const p = document.createElement('p');
  if (first) p.append(first);
  if (first && value) p.append(document.createElement('br'));
  if (value) {
    const strong = document.createElement('strong');
    strong.textContent = value;
    p.append(strong);
  }
  return clean(p.textContent) ? p : null;
}

export default function parse(element, { document }) {
  const cells = [];
  const slides = element.querySelectorAll('.swiper-slide').length
    ? [...element.querySelectorAll('.swiper-slide')]
    : [...(element.querySelector('.swiper-wrapper') || element).children];

  slides.forEach((slide) => {
    if (slide.classList.contains('swiper-slide-duplicate')) return;
    if (!clean(slide.textContent) && !slide.querySelector('img')) return;

    // title row: the block holding the small icon and the product name
    const titleRow = [...slide.querySelectorAll('div')]
      .find((d) => d.querySelector(':scope > img') && d.querySelector(':scope > p'));
    const productImg = [...slide.querySelectorAll('img')].find((img) => !(titleRow && titleRow.contains(img)));

    const imageCell = productImg ? [copyImg(productImg, document)] : [];
    const textCell = [];

    const badgeSrc = slide.querySelector('span p') || slide.querySelector('span');
    if (badgeSrc && !(titleRow && titleRow.contains(badgeSrc))) {
      const p = badgePara(badgeSrc, document);
      if (p) textCell.push(p);
    }

    if (titleRow) {
      const p = document.createElement('p');
      const icon = titleRow.querySelector(':scope > img');
      if (icon) p.append(copyImg(icon, document));
      const name = clean(titleRow.textContent);
      if (name) {
        const strong = document.createElement('strong');
        strong.textContent = name;
        p.append(strong);
      }
      textCell.push(p);
    }

    const ctaSrc = [...slide.querySelectorAll('a[href]')].find((a) => clean(a.textContent));
    if (ctaSrc) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = ctaSrc.getAttribute('href');
      a.textContent = clean(ctaSrc.textContent);
      p.append(a);
      textCell.push(p);
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-badge-image', cells });
  element.replaceWith(block);
}

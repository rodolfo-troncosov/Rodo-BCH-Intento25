/* eslint-disable */
/* global WebImporter */
/**
 * Parser: carousel-featured
 * Source: #beneficiosHome_slider (featured daily benefit slider)
 * Rows: one per slide -> [image | tag paragraph, H3 offer, validity paragraph, slide link paragraph]
 */
export default function parse(element, { document }) {
  const cells = [];
  const slideLinks = [...element.querySelectorAll('.slides a.slide__picture')];

  slideLinks.forEach((link) => {
    const imageCell = [];
    const srcImg = link.querySelector('img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = srcImg.getAttribute('src');
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell.push(img);
    }

    const contentCell = [];
    const tagEl = link.querySelector(':scope > span.bg-primary');
    const offerEl = link.querySelector(':scope > p');
    const validityEl = link.querySelector(':scope > span:not(.bg-primary)');
    const tagText = tagEl ? tagEl.textContent.trim() : '';

    if (tagText) {
      const p = document.createElement('p');
      p.textContent = tagText;
      contentCell.push(p);
    }
    if (offerEl && offerEl.textContent.trim()) {
      const h3 = document.createElement('h3');
      h3.textContent = offerEl.textContent.trim();
      contentCell.push(h3);
    }
    if (validityEl && validityEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = validityEl.textContent.trim();
      contentCell.push(p);
    }
    const href = link.getAttribute('href');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = tagText || (srcImg && srcImg.getAttribute('alt')) || href;
      const p = document.createElement('p');
      p.append(a);
      contentCell.push(p);
    }

    cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-featured', cells });
  element.replaceWith(block);
}

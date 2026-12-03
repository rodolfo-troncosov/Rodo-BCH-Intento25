/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-icon
 * Source: #ayudayaccesos .cards (help & access cards)
 * Rows: one per card -> [icon image | H3 title, description, link paragraph]
 */
export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('a[href]')].filter((a) => a.querySelector('figure, h3'));

  cards.forEach((card) => {
    const imageCell = [];
    const srcImg = card.querySelector('img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = srcImg.getAttribute('src');
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell.push(img);
    }

    const contentCell = [];
    const title = card.querySelector('h3, h2, h4');
    if (title && title.textContent.trim()) {
      const h3 = document.createElement('h3');
      h3.textContent = title.textContent.trim();
      contentCell.push(h3);
    }
    const desc = card.querySelector('figcaption p');
    if (desc && desc.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = desc.textContent.trim();
      contentCell.push(p);
    }
    const ctaEl = card.querySelector('span.uppercase');
    const a = document.createElement('a');
    a.href = card.getAttribute('href');
    a.textContent = (ctaEl && ctaEl.textContent.trim()) || (title ? title.textContent.trim() : a.href);
    const p = document.createElement('p');
    p.append(a);
    contentCell.push(p);

    cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-icon', cells });
  element.replaceWith(block);
}

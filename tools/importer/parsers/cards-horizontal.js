/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-horizontal
 * Sources:
 *  - #beneficiosHome_campanas (eyebrow span + description + "Conoce más")
 *  - .otros-beneficios > div.flex-1 (title paragraph + "Conoce más" button)
 * Rows: one per card -> [thumbnail | optional eyebrow, bold title, link paragraph]
 */
export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('a.beneficio__card')];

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
    const content = card.querySelector('.beneficio__content') || card;

    // Variant A (campanas): eyebrow span + description div
    const eyebrowEl = content.querySelector(':scope > span');
    const descEl = content.querySelector(':scope > .beneficio__description');
    // Variant B (otros beneficios): title paragraph directly in content
    const titleParaEl = content.querySelector(':scope > p:not(.uppercase)');

    if (eyebrowEl && eyebrowEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = eyebrowEl.textContent.trim();
      contentCell.push(p);
    }
    const titleEl = descEl || titleParaEl;
    if (titleEl && titleEl.textContent.trim()) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = titleEl.textContent.replace(/\s+/g, ' ').trim();
      p.append(strong);
      contentCell.push(p);
    }

    // CTA label: ".beneficio__button p" (B) or uppercase p (A)
    const ctaEl = content.querySelector('.beneficio__button p, :scope > p.uppercase');
    const href = card.getAttribute('href');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = (ctaEl && ctaEl.textContent.trim()) || 'Conoce más';
      const p = document.createElement('p');
      p.append(a);
      contentCell.push(p);
    }

    cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-horizontal', cells });
  element.replaceWith(block);
}

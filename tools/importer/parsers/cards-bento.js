/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-bento
 * Source: #canalesdigitales > div.mx-auto (app feature bento grid)
 * Rows: one per card (first = featured) ->
 *   [main image | optional app icon (picture-only paragraph), title / bold text, description, "Conoce más" link]
 */
function copyInline(srcP, document) {
  const p = document.createElement('p');
  srcP.childNodes.forEach((n) => {
    const text = n.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    const sep = p.childNodes.length ? ' ' : '';
    if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
      if (sep) p.append(document.createTextNode(sep));
      const s = document.createElement('strong');
      s.textContent = text;
      p.append(s);
    } else {
      p.append(document.createTextNode(`${sep}${text}`));
    }
  });
  return p;
}

export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('a[href]')].filter((a) => a.querySelector('img'));

  cards.forEach((card) => {
    const imgs = [...card.querySelectorAll('img')];
    const iconImg = card.querySelector('figure.inline-block img');
    const mainImg = imgs.filter((i) => i !== iconImg).pop();

    const imageCell = [];
    if (mainImg) {
      const img = document.createElement('img');
      img.src = mainImg.getAttribute('src');
      img.alt = mainImg.getAttribute('alt') || '';
      imageCell.push(img);
    }

    const contentCell = [];
    if (iconImg) {
      const p = document.createElement('p');
      const img = document.createElement('img');
      img.src = iconImg.getAttribute('src');
      img.alt = iconImg.getAttribute('alt') || '';
      p.append(img);
      contentCell.push(p);
    }

    const paras = [...card.querySelectorAll('p')].filter((p) => p.textContent.trim());
    const ctaEl = paras.find((p) => p.classList.contains('uppercase'));
    const textParas = paras.filter((p) => p !== ctaEl);
    textParas.forEach((srcP, i) => {
      if (i === 0 && srcP.classList.contains('font-bold') && !srcP.querySelector('strong')) {
        // Featured card title
        const h3 = document.createElement('h3');
        h3.textContent = srcP.textContent.replace(/\s+/g, ' ').trim();
        contentCell.push(h3);
      } else {
        contentCell.push(copyInline(srcP, document));
      }
    });

    const a = document.createElement('a');
    a.href = card.getAttribute('href');
    a.textContent = (ctaEl && ctaEl.textContent.trim()) || 'Conoce más';
    const p = document.createElement('p');
    p.append(a);
    contentCell.push(p);

    cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-bento', cells });
  element.replaceWith(block);
}

/* eslint-disable */
/* global WebImporter */
/**
 * Parser: carousel-peek
 * Source: #campanasHome > div.container.mx-auto (initiatives and campaigns carousel)
 * Rows: one per slide -> [image | offer text paragraph(s), link paragraph]
 * Slide photos are CSS background images on a layer inside each slide link;
 * they are extracted into <img>.
 */
function getBackgroundUrl(el, document) {
  const nodes = [el, ...el.querySelectorAll('*')];
  for (const node of nodes) {
    const style = node.getAttribute('style');
    const m = style && style.match(/url\((['"]?)([^'")]+)\1\)/i);
    if (m) return m[2];
  }
  const view = document.defaultView;
  if (view && view.getComputedStyle) {
    for (const node of nodes) {
      const bg = view.getComputedStyle(node).backgroundImage;
      const m = bg && bg.match(/url\((['"]?)([^'")]+)\1\)/i);
      if (m) return m[2];
    }
  }
  for (const node of nodes) {
    const data = node.getAttribute('data-bg') || node.getAttribute('data-background') || node.getAttribute('data-src');
    if (data) return data;
  }
  return null;
}

export default function parse(element, { document }) {
  const cells = [];
  const slides = [...element.querySelectorAll('#campana-item > a[href]')];
  const items = slides.length ? slides : [...element.querySelectorAll('a[href]')];

  items.forEach((slide) => {
    const texts = [...slide.querySelectorAll('p')]
      .filter((p) => p.id !== 'campanasHomeConoceMas' && p.textContent.trim());
    const cta = slide.querySelector('#campanasHomeConoceMas');

    const imageCell = [];
    const imgEl = slide.querySelector('img');
    const src = imgEl ? imgEl.getAttribute('src') : getBackgroundUrl(slide, document);
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = (imgEl && imgEl.getAttribute('alt')) || (texts[0] ? texts[0].textContent.trim() : '');
      imageCell.push(img);
    }

    const contentCell = [];
    texts.forEach((srcP) => {
      const p = document.createElement('p');
      p.textContent = srcP.textContent.replace(/\s+/g, ' ').trim();
      contentCell.push(p);
    });
    const href = slide.getAttribute('href');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = (cta && cta.textContent.replace(/[›»]/g, '').trim()) || 'Conoce más';
      const p = document.createElement('p');
      p.append(a);
      contentCell.push(p);
    }

    cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-peek', cells });
  element.replaceWith(block);
}

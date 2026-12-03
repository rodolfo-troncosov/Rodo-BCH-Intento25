/* eslint-disable */
/* global WebImporter */
/**
 * Parser: hero-split
 * Source: /personas/la-liga hero (main.modyo-widget > section:nth-of-type(1))
 * Library convention (Hero, 1 column):
 *   row 1: background image (the section's inline background-image url)
 *   row 2: h1, h2, intro paragraph, CTA-only paragraph
 *   row 3: players image (optional media row; the decorator moves any media-only cell
 *          other than the first-row background into the split's media column)
 * The decorative inline SVG brackets are dropped.
 */
const FORM_URL = 'https://sitiospublicos.bancochile.cl/personas/modals/inscripcion-la-liga';
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

function bgUrl(element) {
  const style = element.getAttribute('style') || '';
  const m = style.match(/background-image\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
  if (m) return m[1];
  return element.getAttribute('data-excat-bg') || '';
}

export default function parse(element, { document }) {
  const cells = [];

  // row 1: background
  const bg = bgUrl(element);
  if (bg) {
    const img = document.createElement('img');
    img.src = bg;
    img.alt = '';
    cells.push([img]);
  }

  // row 2: content
  const content = [];
  const h1Src = element.querySelector('h1');
  if (h1Src && clean(h1Src.textContent)) {
    const h1 = document.createElement('h1');
    h1.textContent = clean(h1Src.textContent);
    content.push(h1);
  }
  const h2Src = element.querySelector('h2');
  if (h2Src && clean(h2Src.textContent)) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(h2Src.textContent);
    content.push(h2);
  }
  element.querySelectorAll('p').forEach((src) => {
    if (src.closest('h1, h2, a') || !clean(src.textContent)) return;
    const p = document.createElement('p');
    p.textContent = clean(src.textContent);
    content.push(p);
  });

  // CTA: the Inscríbete button (converted to a link to the form in preprocess)
  const ctaSrc = element.querySelector('a[data-excat-cta], a[href*="inscripcion-la-liga"]')
    || [...element.querySelectorAll('a[href]')].find((a) => clean(a.textContent));
  const a = document.createElement('a');
  a.href = ctaSrc ? ctaSrc.getAttribute('href') : FORM_URL;
  a.textContent = ctaSrc ? clean(ctaSrc.textContent) : 'inscríbete';
  const ctaP = document.createElement('p');
  const strong = document.createElement('strong');
  strong.append(a);
  ctaP.append(strong);
  content.push(ctaP);
  cells.push([content]);

  // row 3: players image
  const mediaSrc = [...element.querySelectorAll('img')].find((img) => /hero/i.test(img.getAttribute('src') || ''))
    || element.querySelector('img');
  if (mediaSrc) {
    const media = document.createElement('img');
    media.src = mediaSrc.getAttribute('src');
    media.alt = mediaSrc.getAttribute('alt') || '';
    cells.push([media]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-split', cells });
  element.replaceWith(block);
}

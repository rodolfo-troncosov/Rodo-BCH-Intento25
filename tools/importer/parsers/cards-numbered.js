/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-numbered
 * Source: /personas/la-liga "Participa y gana" steps (section:nth-of-type(6) div.grid)
 * Library convention (Cards, 2 columns): one row per step:
 *   cell 1: step number ("01".."05")
 *   cell 2: H3 title, text paragraph(s) (keeps <strong>), final paragraph holding only the link
 * The Inscríbete buttons were converted to links to the form in preprocess.
 */
const FORM_URL = 'https://sitiospublicos.bancochile.cl/personas/modals/inscripcion-la-liga';
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();
const NUMBER = /^\d{1,3}\.?$/;

function appendInline(src, target, document) {
  [...src.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const t = n.textContent.replace(/[​ ]/g, ' ').replace(/\s+/g, ' ');
      if (t) target.append(t);
      return;
    }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toUpperCase();
    if (['SVG', 'SCRIPT', 'STYLE'].includes(tag)) return;
    if (tag === 'BR') { target.append(document.createElement('br')); return; }
    if (tag === 'STRONG' || tag === 'B') {
      if (!clean(n.textContent)) { target.append(' '); return; }
      const s = document.createElement('strong');
      appendInline(n, s, document);
      target.append(s);
      return;
    }
    appendInline(n, target, document);
  });
}

function tidy(el) {
  el.innerHTML = el.innerHTML
    .replace(/\s*<br>\s*/g, '<br>')
    .replace(/<strong>\s+/g, ' <strong>')
    .replace(/\s+<\/strong>/g, '</strong> ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s+|\s+$/g, '')
    .replace(/^(<br>)+|(<br>)+$/g, '');
  return el;
}

export default function parse(element, { document }) {
  const cells = [];
  [...element.children].forEach((card, idx) => {
    if (!clean(card.textContent)) return;

    const leaves = [...card.querySelectorAll('span, p')]
      .filter((el) => !el.querySelector('span, p') && clean(el.textContent) && !el.closest('a'));
    const numberEl = leaves.find((el) => NUMBER.test(clean(el.textContent)));
    const number = numberEl ? clean(numberEl.textContent) : String(idx + 1).padStart(2, '0');
    const titleEl = leaves.find((el) => el !== numberEl && el.tagName !== 'P' && !el.closest('p'));
    const textEls = leaves.filter((el) => el !== titleEl && el !== numberEl)
      .map((el) => el.closest('p') || el)
      .filter((el, i, all) => el.tagName === 'P' && all.indexOf(el) === i);

    const content = [];
    if (titleEl) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(titleEl.textContent);
      content.push(h3);
    }
    textEls.forEach((src) => {
      const p = document.createElement('p');
      appendInline(src, p, document);
      tidy(p);
      if (clean(p.textContent)) content.push(p);
    });

    const linkSrc = [...card.querySelectorAll('a[href]')].find((a) => clean(a.textContent));
    const holder = card.querySelector('[data-excat-cta]');
    if (linkSrc || holder) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = linkSrc ? linkSrc.getAttribute('href') : FORM_URL;
      a.textContent = linkSrc ? clean(linkSrc.textContent) : holder.getAttribute('data-excat-cta');
      p.append(a);
      content.push(p);
    }

    cells.push([number, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-numbered', cells });
  element.replaceWith(block);
}

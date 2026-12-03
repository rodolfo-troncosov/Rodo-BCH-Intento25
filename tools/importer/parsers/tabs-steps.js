/* eslint-disable */
/* global WebImporter */
/**
 * Parser: tabs-steps
 * Source: /personas/seguros "¡Contratarlo es muy fácil!" tab labels
 * (section.bg-brand-background > div.container.mx-auto.mb-7 > div.flex.justify-center.gap-7);
 * the steps slider is its next sibling and is consumed (removed) here.
 * Library convention (Tabs): one row per tab -> [tab label | tab content]
 * Label: ":icon: text". Content: ordered list, one item per step (":icon: line one<br><strong>line two</strong>").
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

function stepItem(stepEl, document) {
  const li = document.createElement('li');
  const icon = stepEl.getAttribute('data-excat-icon');
  if (icon) li.append(`:${icon}: `);
  const p = stepEl.querySelector('p');
  if (!p) return null;
  [...p.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      if (n.textContent.trim()) li.append(n.textContent.replace(/\s+/g, ' ').replace(/^\s+/, ''));
    } else if (n.tagName === 'BR') {
      li.append(document.createElement('br'));
    } else if (n.tagName === 'STRONG' || n.tagName === 'B') {
      const s = document.createElement('strong');
      s.textContent = clean(n.textContent);
      li.append(s);
    } else if (clean(n.textContent)) {
      li.append(clean(n.textContent));
    }
  });
  return clean(li.textContent) ? li : null;
}

export default function parse(element, { document }) {
  const container = element.parentElement;
  const slider = container ? container.querySelector('[id="slider"]') : null;
  const sliderWrap = slider ? [...container.children].find((c) => c !== element && c.contains(slider)) : null;
  const slides = slider ? [...slider.querySelectorAll('[id="slide"]')] : [];

  const labels = [...element.children].map((tab) => {
    const p = tab.querySelector('p');
    const holder = tab.querySelector('[data-excat-icon]');
    const text = clean((p || tab).textContent);
    if (!text) return null;
    return holder ? `:${holder.getAttribute('data-excat-icon')}: ${text}` : text;
  }).filter(Boolean);

  const cells = [];
  labels.forEach((label, i) => {
    const slide = slides[i];
    const ol = document.createElement('ol');
    if (slide) {
      [...slide.querySelectorAll('[data-excat-icon], div')]
        .filter((d) => d.querySelector(':scope > p') && !d.parentElement.closest('[data-excat-icon]'))
        .forEach((d) => {
          const li = stepItem(d, document);
          if (li) ol.append(li);
        });
    }
    cells.push([label, ol.children.length ? ol : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-steps', cells });
  element.replaceWith(block);
  if (sliderWrap) sliderWrap.remove();
}

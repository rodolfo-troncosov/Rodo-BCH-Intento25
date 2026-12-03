/* eslint-disable */
/* global WebImporter */
/**
 * Parser: tabs-vertical
 * Source: /personas/seguros category catalog (#catalogoSeguros ... div.flex.flex-col.gap-5)
 * Library convention (Tabs): one row per tab -> [tab label | tab content]
 * Seguros extras: optional first single-cell title row; label starts with :seguro-<key>:;
 * content = repeated cards (image paragraph, H3 linked title, description paragraph).
 * Every panel is read from the captured [data-excat-tab-panel] copies (the source renders
 * only the active one); the live panel (div#<key>) is the fallback.
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];

  const title = element.querySelector(':scope > div p, p.text-4');
  if (title && clean(title.textContent) && !title.closest('li')) cells.push([clean(title.textContent)]);

  const tabs = [...element.querySelectorAll('li')];
  tabs.forEach((li) => {
    const key = li.getAttribute('data-excat-tab') || (li.querySelector('input[value]') || {}).value;
    const label = li.getAttribute('data-excat-tab-label') || clean(li.textContent);
    if (!label) return;

    let panel = key ? element.querySelector(`[data-excat-tab-panel="${key}"]`) : null;
    if (!panel && key) {
      try { panel = element.querySelector(`#${key}`); } catch (e) { panel = null; }
    }

    const content = [];
    if (panel) {
      [...panel.querySelectorAll('a[href]')].filter((a) => a.querySelector('img, p')).forEach((card) => {
        const srcImg = card.querySelector('img');
        if (srcImg && srcImg.getAttribute('src')) {
          const p = document.createElement('p');
          const img = document.createElement('img');
          img.src = srcImg.getAttribute('src');
          img.alt = srcImg.getAttribute('alt') || '';
          p.append(img);
          content.push(p);
        }
        const texts = [...card.querySelectorAll('p')].filter((p) => !p.closest('.conoceMas') && clean(p.textContent));
        const [cardTitle, ...desc] = texts;
        if (cardTitle) {
          const h3 = document.createElement('h3');
          const a = document.createElement('a');
          a.href = card.getAttribute('href');
          a.textContent = clean(cardTitle.textContent);
          h3.append(a);
          content.push(h3);
        }
        desc.forEach((d) => {
          const p = document.createElement('p');
          p.textContent = clean(d.textContent);
          content.push(p);
        });
      });
    }

    const labelCell = key ? `:seguro-${key}: ${label}` : label;
    cells.push([labelCell, content]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'tabs-vertical', cells });
  element.replaceWith(block);
}

/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-expandable
 * Source: #productos > div.flex-col > div:nth-child(2) (product cards with + toggle)
 * Rows: one per card -> [photo | bold lead, optional text, bulleted list of links OR CTA link]
 * The card photo is a CSS background image (".bg-right" card); it is extracted into an <img>.
 */
function getBackgroundUrl(el, document) {
  const candidates = [el, ...el.querySelectorAll('[style]')];
  for (const node of candidates) {
    const style = node.getAttribute && node.getAttribute('style');
    const m = style && style.match(/background(?:-image)?\s*:[^;]*url\((['"]?)([^'")]+)\1\)/i);
    if (m) return m[2];
  }
  const view = document.defaultView;
  if (view && view.getComputedStyle) {
    for (const node of [el, ...el.querySelectorAll('div')]) {
      const bg = view.getComputedStyle(node).backgroundImage;
      const m = bg && bg.match(/url\((['"]?)([^'")]+)\1\)/i);
      if (m) return m[2];
    }
  }
  const data = el.getAttribute('data-bg') || el.getAttribute('data-background') || el.getAttribute('data-src');
  return data || null;
}

export default function parse(element, { document }) {
  const cells = [];
  const cards = [...element.querySelectorAll('.bg-right')];

  cards.forEach((card) => {
    const imageCell = [];
    const imgEl = card.querySelector('img');
    const bgUrl = imgEl ? imgEl.getAttribute('src') : getBackgroundUrl(card, document);
    if (bgUrl) {
      const img = document.createElement('img');
      img.src = bgUrl;
      const lead = card.querySelector('p strong');
      img.alt = (imgEl && imgEl.getAttribute('alt')) || (lead ? lead.textContent.trim() : '');
      imageCell.push(img);
    }

    const contentCell = [];
    // Visible text paragraphs (lead with <strong>, optional description)
    const textParas = [...card.querySelectorAll('p')].filter((p) => p.textContent.trim());
    textParas.forEach((srcP) => {
      const p = document.createElement('p');
      srcP.childNodes.forEach((n) => {
        if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
          const s = document.createElement('strong');
          s.textContent = n.textContent.trim();
          p.append(s);
        } else if (n.textContent.trim()) {
          p.append(document.createTextNode(`${p.childNodes.length ? ' ' : ''}${n.textContent.trim()}`));
        }
      });
      contentCell.push(p);
    });

    // Hidden panel links -> bulleted list
    const links = [...card.querySelectorAll('a[href]')].filter((a) => a !== card && a.textContent.trim());
    if (links.length) {
      // Panel title (e.g. "Financiamiento") above the link list
      const title = card.querySelector('h3');
      if (title && title.textContent.trim()) {
        const h3 = document.createElement('h3');
        h3.textContent = title.textContent.trim();
        contentCell.push(h3);
      }
      const ul = document.createElement('ul');
      links.forEach((link) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = link.getAttribute('href');
        a.textContent = link.textContent.trim();
        li.append(a);
        ul.append(li);
      });
      contentCell.push(ul);
    } else {
      // Card is itself the link (e.g. "solicitar producto")
      const href = card.getAttribute('href') || (card.closest('a[href]') && card.closest('a[href]').getAttribute('href'));
      const ctaEl = [...card.querySelectorAll('.rounded-full.uppercase')].find((el) => el.textContent.trim());
      const ctaText = ctaEl ? ctaEl.textContent.trim() : '';
      if (href && ctaText) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = ctaText;
        const p = document.createElement('p');
        p.append(a);
        contentCell.push(p);
      }
    }

    cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-expandable', cells });
  element.replaceWith(block);
}

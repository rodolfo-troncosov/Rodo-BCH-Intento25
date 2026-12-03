/* eslint-disable */
/* global WebImporter */
/**
 * Parser: cards-promo-banner
 * Source: #productos > div.flex-col > div:nth-child(1) (two wide promo banners)
 * Rows: one per banner -> [product image | eyebrow, bold-lead paragraph, CTA link]
 *
 * The source nests <a> inside <a>; depending on the DOM (HTML-parsed vs.
 * script-built) the anchors are either flattened into siblings or nested.
 * Parts are therefore collected independently and paired by document order,
 * which yields the same result in both shapes.
 */
export default function parse(element, { document }) {
  const cells = [];

  const images = [...element.querySelectorAll('img')];
  const eyebrows = [...element.querySelectorAll('p.uppercase')];
  const leads = [...element.querySelectorAll('p')].filter((p) => p.querySelector('strong'));
  const ctas = [...element.querySelectorAll('a.rounded-full[href]')].filter((a) => a.textContent.trim());

  const count = Math.max(images.length, leads.length, ctas.length);
  for (let i = 0; i < count; i += 1) {
    const imageCell = [];
    const srcImg = images[i];
    if (srcImg) {
      const img = document.createElement('img');
      img.src = srcImg.getAttribute('src');
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell.push(img);
    }

    const contentCell = [];
    const eyebrow = eyebrows[i];
    if (eyebrow && eyebrow.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = eyebrow.textContent.trim();
      contentCell.push(p);
    }
    const lead = leads[i];
    if (lead) {
      const p = document.createElement('p');
      lead.childNodes.forEach((n) => {
        if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
          const s = document.createElement('strong');
          s.textContent = n.textContent.trim();
          p.append(s);
        } else if (n.textContent.trim()) {
          p.append(document.createTextNode(` ${n.textContent.trim()}`));
        }
      });
      contentCell.push(p);
    }
    const cta = ctas[i];
    // Fallback: the CTA the cleanup transformer stashed on the eyebrow in preprocess
    const ctaHref = cta ? cta.getAttribute('href') : (eyebrow && eyebrow.getAttribute('data-excat-cta-href'));
    const ctaText = cta ? cta.textContent.trim() : (eyebrow && eyebrow.getAttribute('data-excat-cta-text'));
    if (ctaHref && ctaText) {
      const a = document.createElement('a');
      a.href = ctaHref;
      a.textContent = ctaText;
      const p = document.createElement('p');
      p.append(a);
      contentCell.push(p);
    }

    cells.push([imageCell, contentCell]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-promo-banner', cells });
  element.replaceWith(block);
}

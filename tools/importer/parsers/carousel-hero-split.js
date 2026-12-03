/* eslint-disable */
/* global WebImporter */
/**
 * Parser: carousel-hero-split
 * Source: /personas/seguros hero slider (#bch-seguros-home-23-10 > div.container.mx-auto #slider)
 * Library convention (Carousel): one row per slide -> [image only | text: heading, description, CTA]
 * Seguros extra: an optional banner at the end of the text cell (icon + text paragraph, button link).
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

function copyInline(src, document) {
  const p = document.createElement('p');
  [...src.childNodes].forEach((n) => {
    if (n.nodeType === 1 && /^(STYLE|SCRIPT)$/.test(n.tagName)) return;
    p.append(n.cloneNode(true));
  });
  while (p.firstChild && p.firstChild.nodeType === 3 && !p.firstChild.textContent.trim()) p.firstChild.remove();
  while (p.lastChild && p.lastChild.nodeType === 3 && !p.lastChild.textContent.trim()) p.lastChild.remove();
  return p;
}

export default function parse(element, { document }) {
  let slides = [...element.querySelectorAll('[id="slide"]')];
  if (!slides.length) slides = [...element.querySelectorAll('.slides > div')];
  const cells = [];

  slides.forEach((slide) => {
    const [main, banner] = [...slide.children].filter((c) => c.tagName === 'SECTION');
    const scope = main || slide;

    const imageCell = [];
    const srcImg = [...scope.querySelectorAll('img')].pop();
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = srcImg.getAttribute('src');
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell.push(img);
    }

    const contentCell = [];
    const heading = scope.querySelector('h1, h2, h3');
    if (heading && clean(heading.textContent)) {
      const h2 = document.createElement('h2');
      h2.textContent = clean(heading.textContent);
      contentCell.push(h2);
    }
    scope.querySelectorAll('p').forEach((srcP) => {
      if (!clean(srcP.textContent)) return;
      contentCell.push(copyInline(srcP, document));
    });
    const cta = [...scope.querySelectorAll('a[href]')].find((a) => clean(a.textContent));
    if (cta) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = cta.getAttribute('href');
      a.textContent = clean(cta.textContent);
      p.append(a);
      contentCell.push(p);
    }

    if (banner) {
      const bannerLink = banner.querySelector('a[href]');
      const bannerTitle = banner.querySelector('h3, h2, p');
      if (bannerTitle && clean(bannerTitle.textContent)) {
        const p = document.createElement('p');
        const icon = bannerTitle.querySelector('img');
        if (icon && icon.getAttribute('src')) {
          const img = document.createElement('img');
          img.src = icon.getAttribute('src');
          img.alt = icon.getAttribute('alt') || '';
          p.append(img, ' ');
        }
        p.append(clean(bannerTitle.textContent));
        contentCell.push(p);
      }
      if (bannerLink && clean(bannerLink.textContent)) {
        const p = document.createElement('p');
        const strong = document.createElement('strong');
        const a = document.createElement('a');
        a.href = bannerLink.getAttribute('href');
        a.textContent = clean(bannerLink.textContent);
        strong.append(a);
        p.append(strong);
        contentCell.push(p);
      }
    }

    if (imageCell.length || contentCell.length) cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-hero-split', cells });
  element.replaceWith(block);
}

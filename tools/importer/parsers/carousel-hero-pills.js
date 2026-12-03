/* eslint-disable */
/* global WebImporter */
/**
 * Parser: carousel-hero-pills
 * Source: #bch-custom-slider (Banco de Chile hero slider with pill navigation)
 * Rows: one per slide -> [image | heading, subtitle, primary CTA (strong), secondary CTA (em), pill label<br>sub-label]
 */
export default function parse(element, { document }) {
  const cells = [];
  const slides = [...element.querySelectorAll('.slide__body')];
  const pills = [...element.querySelectorAll('.pill__slide')];

  slides.forEach((slide, idx) => {
    // Image cell
    const imageCell = [];
    const srcImg = slide.querySelector('.slide__picture img, img.slide__img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = srcImg.getAttribute('src');
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell.push(img);
    }

    // Content cell
    const contentCell = [];
    const texts = slide.querySelector('.slide__texts') || slide;
    const headings = [...texts.querySelectorAll(':scope > h1, :scope > h2, :scope > h3, :scope > h4')];
    const titleEl = headings[0];
    if (titleEl && titleEl.textContent.trim()) {
      const h = document.createElement(idx === 0 ? 'h1' : 'h2');
      h.textContent = titleEl.textContent.trim();
      contentCell.push(h);
    }
    const subtitleEl = headings[1];
    if (subtitleEl && subtitleEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = subtitleEl.textContent.replace(/\s+/g, ' ').trim();
      contentCell.push(p);
    }

    const links = [...texts.querySelectorAll('a[href]')];
    links.forEach((link, i) => {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = link.textContent.trim();
      const wrap = document.createElement(i === 0 ? 'strong' : 'em');
      wrap.append(a);
      const p = document.createElement('p');
      p.append(wrap);
      contentCell.push(p);
    });

    // Pill label + sub-label (paired by document order; falls back to the
    // labels the cleanup transformer stashed on the slide in preprocess)
    const pill = pills[idx];
    let pillTexts = ['', ''];
    if (pill) {
      const label = pill.querySelector('.pill__content h3, .pill__content :first-child');
      const sub = pill.querySelector('.pill__content h4');
      const labelText = label ? label.textContent.trim() : '';
      const subText = sub ? sub.textContent.trim() : '';
      pillTexts = [labelText, subText];
    }
    if (!pillTexts[0] && slide.getAttribute('data-excat-pill-label')) {
      pillTexts = [slide.getAttribute('data-excat-pill-label'), slide.getAttribute('data-excat-pill-sub') || ''];
    }
    {
      const [labelText, subText] = pillTexts;
      if (labelText) {
        const p = document.createElement('p');
        p.append(document.createTextNode(labelText));
        if (subText) {
          p.append(document.createElement('br'));
          p.append(document.createTextNode(subText));
        }
        contentCell.push(p);
      }
    }

    cells.push([imageCell, contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-hero-pills', cells });
  element.replaceWith(block);
}

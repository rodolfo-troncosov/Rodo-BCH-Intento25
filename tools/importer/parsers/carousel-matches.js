/* eslint-disable */
/* global WebImporter */
/**
 * Parser: carousel-matches
 * Source: /personas/la-liga match swiper (.w-laliga-partidos)
 * Library convention (Carousel, 2 columns): one row per slide (match), sorted by
 * data-swiper-slide-index (the swiper DOM is in loop order).
 *   cell 1: home crest img, away crest img
 *   cell 2: "Fin de semana del <strong>date</strong>", "Home VS Away",
 *           optional <strong>-only label, <ul> of included items (icon img + text)
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();

function copyImg(src, document) {
  const img = document.createElement('img');
  img.src = src.getAttribute('src');
  img.alt = src.getAttribute('alt') || '';
  return img;
}

export default function parse(element, { document }) {
  const cells = [];

  const slides = [...element.querySelectorAll('article, .swiper-slide')]
    .filter((s, i, all) => !all.some((o) => o !== s && o.contains(s)))
    .filter((s) => !s.classList.contains('swiper-slide-duplicate'));
  const seen = new Set();
  const ordered = slides
    .map((s, i) => ({ s, i, idx: parseInt(s.getAttribute('data-swiper-slide-index'), 10) }))
    .filter(({ idx }) => {
      if (Number.isNaN(idx)) return true;
      if (seen.has(idx)) return false;
      seen.add(idx);
      return true;
    })
    .sort((a, b) => {
      const ai = Number.isNaN(a.idx) ? a.i : a.idx;
      const bi = Number.isNaN(b.idx) ? b.i : b.idx;
      return ai - bi;
    })
    .map(({ s }) => s);

  ordered.forEach((slide) => {
    const paragraphs = [...slide.querySelectorAll('p')];
    const vsP = paragraphs.find((p) => /^vs\.?$/i.test(clean(p.textContent)));
    const teamsRow = vsP ? vsP.parentElement : null;
    const teams = teamsRow ? [...teamsRow.children].filter((c) => c !== vsP) : [];

    // included items: the last child block holding images, outside the teams row
    const includesWrap = [...slide.children].reverse()
      .find((c) => c !== teamsRow && !(vsP && c.contains(vsP)) && c.querySelector('img'));

    const crests = teams.map((t) => t.querySelector('img')).filter(Boolean);
    const names = teams.map((t) => clean(t.textContent)).filter(Boolean);

    const mediaCell = crests.map((img) => copyImg(img, document));

    const textCell = [];
    // date: the first child block (label + date paragraphs)
    const dateWrap = [...slide.children].find((c) => c !== teamsRow && c !== includesWrap && c.tagName !== 'P' && clean(c.textContent));
    if (dateWrap) {
      const parts = [...dateWrap.querySelectorAll('p')].map((p) => clean(p.textContent)).filter(Boolean);
      const lines = parts.length ? parts : [clean(dateWrap.textContent)];
      const p = document.createElement('p');
      if (lines.length > 1) {
        p.append(`${lines.slice(0, -1).join(' ')} `);
        const strong = document.createElement('strong');
        strong.textContent = lines[lines.length - 1];
        p.append(strong);
      } else {
        p.textContent = lines[0];
      }
      textCell.push(p);
    }

    if (names.length) {
      const p = document.createElement('p');
      p.textContent = names.join(' VS ');
      textCell.push(p);
    }

    // optional label (e.g. Derbi Madrileño): a direct, non-empty paragraph of the slide
    const label = [...slide.children].find((c) => c.tagName === 'P' && clean(c.textContent));
    if (label) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = clean(label.textContent);
      p.append(strong);
      textCell.push(p);
    }

    if (includesWrap) {
      const ul = document.createElement('ul');
      [...includesWrap.children].forEach((item) => {
        const icon = item.querySelector('img');
        const text = clean(item.textContent);
        if (!icon && !text) return;
        const li = document.createElement('li');
        if (icon) li.append(copyImg(icon, document));
        if (text) li.append(icon ? ` ${text}` : text);
        ul.append(li);
      });
      if (ul.children.length) textCell.push(ul);
    }

    if (!mediaCell.length && !textCell.length) return;
    cells.push([mediaCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-matches', cells });
  element.replaceWith(block);
}

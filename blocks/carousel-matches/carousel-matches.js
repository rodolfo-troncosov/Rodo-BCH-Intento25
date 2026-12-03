import { createOptimizedPicture } from '../../scripts/aem.js';
import decorateIconTokens from '../../scripts/icon-tokens.js';

let instanceId = 0;

const VS = /\s+vs\.?\s+/i;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]));
  });
}

const mediaOf = (img) => img.closest('picture') || img;
const isStrongOnly = (p) => {
  const strong = p.querySelector('strong, b');
  return !!strong && strong.textContent.trim() === p.textContent.trim();
};

function buildTeam(name, crest, side) {
  const team = document.createElement('div');
  team.className = `carousel-matches-team carousel-matches-team-${side}`;
  if (crest) {
    const wrap = document.createElement('span');
    wrap.className = 'carousel-matches-crest';
    wrap.append(crest);
    team.append(wrap);
  }
  if (name) {
    const label = document.createElement('p');
    label.className = 'carousel-matches-team-name';
    label.textContent = name;
    team.append(label);
  }
  return team;
}

function buildIncludes(list) {
  list.className = 'carousel-matches-includes';
  [...list.children].forEach((li) => {
    li.className = 'carousel-matches-include';
    const icon = li.querySelector('.icon, picture, img');
    const iconEl = icon ? (icon.closest('.icon') || mediaOf(icon)) : null;
    if (iconEl) iconEl.remove();
    const text = document.createElement('span');
    text.className = 'carousel-matches-include-text';
    text.textContent = li.textContent.replace(/\s+/g, ' ').trim();
    li.replaceChildren();
    if (iconEl) {
      const wrap = document.createElement('span');
      wrap.className = 'carousel-matches-include-icon';
      wrap.append(iconEl);
      li.append(wrap);
    }
    if (text.textContent) li.append(text);
  });
  return list;
}

function buildCard(row) {
  const card = document.createElement('article');
  card.className = 'carousel-matches-card';

  // crests: images outside the included-items list, in authored order (home, away)
  const crests = [...row.querySelectorAll('img')]
    .filter((img) => !img.closest('ul, ol') && !img.closest('.icon'))
    .map(mediaOf);
  const list = row.querySelector('ul, ol');
  const paragraphs = [...row.querySelectorAll('p')]
    .filter((p) => !p.closest('ul, ol') && p.textContent.trim());

  const teamsP = paragraphs.find((p) => VS.test(p.textContent));
  const teamsIdx = paragraphs.indexOf(teamsP);
  const before = teamsIdx >= 0 ? paragraphs.slice(0, teamsIdx) : paragraphs.slice(0, 1);
  const after = teamsIdx >= 0 ? paragraphs.slice(teamsIdx + 1) : paragraphs.slice(1);

  if (before.length) {
    const date = document.createElement('div');
    date.className = 'carousel-matches-date';
    date.append(...before);
    card.append(date);
  }

  if (teamsP || crests.length) {
    const [home = '', away = ''] = teamsP
      ? teamsP.textContent.trim().split(VS).map((t) => t.trim())
      : [];
    const teams = document.createElement('div');
    teams.className = 'carousel-matches-teams';
    teams.append(buildTeam(home, crests[0], 'home'));
    const vs = document.createElement('span');
    vs.className = 'carousel-matches-vs';
    vs.textContent = 'VS';
    teams.append(vs, buildTeam(away, crests[1], 'away'));
    card.append(teams);
  }

  // label slot is always present so cards keep the same rhythm when the label is omitted
  const label = document.createElement('div');
  label.className = 'carousel-matches-label';
  const labelP = after.find(isStrongOnly);
  if (labelP) label.append(labelP);
  card.append(label);

  const extra = after.filter((p) => p !== labelP);
  if (extra.length) {
    const note = document.createElement('div');
    note.className = 'carousel-matches-note';
    note.append(...extra);
    card.append(note);
  }

  if (list) card.append(buildIncludes(list));
  return card;
}

export default function decorate(block) {
  instanceId += 1;
  const id = `carousel-matches-${instanceId}`;
  const rows = [...block.querySelectorAll(':scope > div')].filter((r) => r.textContent.trim() || r.querySelector('img'));
  if (!rows.length) return;

  decorateIconTokens(block);

  block.id = id;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');

  const track = document.createElement('ul');
  track.className = 'carousel-matches-slides';
  track.id = `${id}-slides`;
  track.tabIndex = 0;
  rows.forEach((row, idx) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-matches-slide';
    slide.dataset.slideIndex = idx;
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${idx + 1} / ${rows.length}`);
    slide.append(buildCard(row));
    track.append(slide);
  });
  optimizeImages(track);

  const viewport = document.createElement('div');
  viewport.className = 'carousel-matches-viewport';
  viewport.append(track);
  block.replaceChildren(viewport);

  const slides = [...track.children];
  let active = -1;

  function setActive(index) {
    if (index === active) return;
    active = index;
    slides.forEach((s, i) => {
      s.classList.toggle('active', i === index);
      s.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    const prev = block.querySelector('.carousel-matches-prev');
    const next = block.querySelector('.carousel-matches-next');
    if (prev) prev.disabled = index <= 0;
    if (next) next.disabled = index >= slides.length - 1;
  }

  function scrollToSlide(index, behavior = 'smooth') {
    const i = Math.max(0, Math.min(slides.length - 1, index));
    const slide = slides[i];
    const left = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    track.scrollTo({ left, behavior });
    setActive(i);
  }

  // the slide closest to the viewport center is the active one
  function nearestSlide() {
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    slides.forEach((s, i) => {
      const dist = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  const initial = Math.floor((slides.length - 1) / 2);
  if (slides.length < 2) {
    setActive(initial);
    return;
  }

  ['prev', 'next'].forEach((dir) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `carousel-matches-nav carousel-matches-${dir}`;
    btn.setAttribute('aria-label', dir === 'prev' ? 'Partido anterior' : 'Partido siguiente');
    btn.setAttribute('aria-controls', track.id);
    btn.addEventListener('click', () => scrollToSlide(active + (dir === 'prev' ? -1 : 1)));
    viewport.append(btn);
  });
  setActive(initial);

  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      setActive(nearestSlide());
    });
  }, { passive: true });

  slides.forEach((slide, i) => {
    slide.addEventListener('click', (e) => {
      if (i === active || e.target.closest('a')) return;
      scrollToSlide(i);
    });
  });

  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToSlide(active - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToSlide(active + 1);
    }
  });

  // center the initial slide once the track has a size (sections may load hidden)
  const ro = new ResizeObserver(() => {
    if (!track.clientWidth) return;
    scrollToSlide(active, 'instant');
  });
  ro.observe(track);
}

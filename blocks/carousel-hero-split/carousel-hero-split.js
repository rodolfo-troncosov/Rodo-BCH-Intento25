import { createOptimizedPicture } from '../../scripts/aem.js';
import decorateIconTokens from '../../scripts/icon-tokens.js';

const AUTOPLAY_MS = 8000;
let instanceId = 0;

function optimizeImages(root, eagerFirst) {
  root.querySelectorAll('picture > img').forEach((img, i) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const eager = eagerFirst && i === 0;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, eager, [{ media: '(min-width: 900px)', width: '1200' }, { width: '750' }]));
  });
}

const isLinkOnly = (el) => {
  const links = [...el.querySelectorAll('a')];
  return links.length > 0
    && el.textContent.trim() === links.map((a) => a.textContent).join('').trim();
};

const hasMedia = (el) => !!el.querySelector('picture, img, span.icon');

/**
 * The banner starts at the first paragraph (or heading) that holds an icon/image
 * plus text and is not itself a link. Everything from there on is banner content.
 */
function extractBanner(content) {
  const children = [...content.children];
  const start = children.findIndex((el) => hasMedia(el)
    && el.textContent.trim()
    && !isLinkOnly(el));
  if (start < 0) return null;
  const nodes = children.slice(start);
  nodes.forEach((n) => n.remove());
  return nodes;
}

function buildBanner(nodes) {
  const banner = document.createElement('div');
  banner.className = 'carousel-hero-split-banner';
  const inner = document.createElement('div');
  inner.className = 'carousel-hero-split-banner-inner';
  const text = document.createElement('div');
  text.className = 'carousel-hero-split-banner-text';
  const actions = document.createElement('div');
  actions.className = 'carousel-hero-split-banner-actions';

  nodes.forEach((node) => {
    if (isLinkOnly(node)) {
      node.querySelectorAll('a').forEach((a) => {
        a.classList.add('carousel-hero-split-banner-cta');
        actions.append(a);
      });
      return;
    }
    // icon / image + text
    node.querySelectorAll('picture, span.icon').forEach((media) => {
      const wrap = document.createElement('span');
      wrap.className = 'carousel-hero-split-banner-icon';
      media.replaceWith(wrap);
      wrap.append(media);
    });
    node.classList.add('carousel-hero-split-banner-label');
    text.append(node);
  });

  inner.append(text);
  if (actions.children.length) inner.append(actions);
  banner.append(inner);
  return banner;
}

function decorateContent(content) {
  [...content.querySelectorAll(':scope > p')].forEach((p) => {
    if (isLinkOnly(p)) p.classList.add('carousel-hero-split-cta');
  });
}

export default function decorate(block) {
  decorateIconTokens(block);
  instanceId += 1;
  const id = `carousel-hero-split-${instanceId}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  if (!rows.length) return;

  block.id = id;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');

  const track = document.createElement('ul');
  track.className = 'carousel-hero-split-slides';

  rows.forEach((row, idx) => {
    const cells = [...row.children];
    const slide = document.createElement('li');
    slide.className = 'carousel-hero-split-slide';
    slide.id = `${id}-slide-${idx}`;
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${idx + 1} / ${rows.length}`);

    const imageCell = cells.find((c) => c.querySelector('picture') && !c.textContent.trim());
    const textCells = cells
      .filter((c) => c !== imageCell && (c.textContent.trim() || c.children.length));
    const content = textCells[0] || document.createElement('div');

    // optional explicit third cell = banner
    let bannerNodes = null;
    if (textCells[1]) bannerNodes = [...textCells[1].children];
    else bannerNodes = extractBanner(content);

    const main = document.createElement('div');
    main.className = 'carousel-hero-split-main';
    content.className = 'carousel-hero-split-content';
    decorateContent(content);
    main.append(content);
    if (imageCell) {
      imageCell.className = 'carousel-hero-split-image';
      main.append(imageCell);
    } else {
      slide.classList.add('no-image');
    }
    slide.append(main);
    if (bannerNodes && bannerNodes.length) slide.append(buildBanner(bannerNodes));

    track.append(slide);
    row.remove();
  });

  optimizeImages(track, true);

  const slides = [...track.children];
  block.replaceChildren(track);

  if (slides.length < 2) {
    block.classList.add('is-single');
    slides[0].classList.add('active');
    return;
  }

  const nav = document.createElement('div');
  nav.className = 'carousel-hero-split-indicators';
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Slides');
  const dots = slides.map((slide, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-hero-split-indicator';
    dot.setAttribute('aria-controls', slide.id);
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    nav.append(dot);
    return dot;
  });
  block.append(nav);

  let active = 0;
  let timer = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const on = i === active;
      s.classList.toggle('active', on);
      s.setAttribute('aria-hidden', String(!on));
      if (on) s.removeAttribute('inert');
      else s.setAttribute('inert', '');
    });
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === active);
      if (i === active) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    if (reduced) return;
    timer = setInterval(() => show(active + 1), AUTOPLAY_MS);
  }

  dots.forEach((d, i) => d.addEventListener('click', () => { show(i); start(); }));
  block.addEventListener('mouseenter', stop);
  block.addEventListener('mouseleave', start);
  block.addEventListener('focusin', stop);
  block.addEventListener('focusout', start);

  // basic swipe
  let startX = null;
  track.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  track.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) { show(active + (dx < 0 ? 1 : -1)); start(); }
  });

  show(0);
  start();
}

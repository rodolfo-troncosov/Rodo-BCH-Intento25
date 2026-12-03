import { createOptimizedPicture } from '../../scripts/aem.js';

// matches the 9s progress-bar animation on the active pill (source slider timer)
const AUTOPLAY_MS = 9000;
let instanceId = 0;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ width: '2000' }]));
  });
}

/**
 * The last paragraph of the content cell (when it holds no link) is the pill label.
 * A <br> or a bold/italic run separates label and sub-label.
 */
function extractPill(content) {
  if (!content) return null;
  const paragraphs = [...content.querySelectorAll(':scope > p')];
  if (paragraphs.length < 2) return null;
  const last = paragraphs[paragraphs.length - 1];
  if (last.querySelector('a, picture')) return null;
  let label = '';
  let sublabel = '';
  const strong = last.querySelector('strong, b');
  if (last.querySelector('br')) {
    const parts = last.innerHTML.split(/<br\s*\/?>/i).map((s) => {
      const tmp = document.createElement('div');
      tmp.innerHTML = s;
      return tmp.textContent.trim();
    });
    [label, sublabel = ''] = parts;
  } else if (strong) {
    label = strong.textContent.trim();
    sublabel = last.textContent.replace(strong.textContent, '').trim();
  } else {
    label = last.textContent.trim();
  }
  last.remove();
  return label ? { label, sublabel } : null;
}

function decorateButtons(content) {
  content.querySelectorAll('a').forEach((a) => {
    const parent = a.parentElement;
    if (parent.tagName === 'STRONG') a.classList.add('carousel-hero-pills-cta-primary');
    else if (parent.tagName === 'EM') a.classList.add('carousel-hero-pills-cta-secondary');
  });
  const ctaParagraphs = [...content.querySelectorAll(':scope > p')]
    .filter((p) => p.querySelector('a') && p.textContent.trim() === [...p.querySelectorAll('a')].map((a) => a.textContent).join('').trim());
  if (ctaParagraphs.length) {
    const actions = document.createElement('div');
    actions.className = 'carousel-hero-pills-actions';
    ctaParagraphs[0].before(actions);
    ctaParagraphs.forEach((p) => actions.append(p));
  }
}

export default function decorate(block) {
  instanceId += 1;
  const id = `carousel-hero-pills-${instanceId}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  if (!rows.length) return;

  block.id = id;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');

  const viewport = document.createElement('div');
  viewport.className = 'carousel-hero-pills-viewport';
  const track = document.createElement('ul');
  track.className = 'carousel-hero-pills-slides';
  viewport.append(track);

  const pillsNav = document.createElement('nav');
  pillsNav.className = 'carousel-hero-pills-pills';
  pillsNav.setAttribute('aria-label', 'Slides');
  const pillsList = document.createElement('ol');
  pillsNav.append(pillsList);

  rows.forEach((row, idx) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-hero-pills-slide';
    slide.id = `${id}-slide-${idx}`;
    slide.dataset.slideIndex = idx;

    const cells = [...row.children];
    let image = cells.find((c) => c.querySelector('picture') && !c.textContent.trim());
    let content = cells.find((c) => c !== image);
    if (!image) {
      image = document.createElement('div');
    }
    if (!content) {
      content = document.createElement('div');
    }
    image.className = 'carousel-hero-pills-slide-image';
    content.className = 'carousel-hero-pills-slide-content';

    const pill = extractPill(content);
    decorateButtons(content);
    slide.append(image, content);
    const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
    track.append(slide);

    const pillItem = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'carousel-hero-pills-pill';
    button.dataset.targetSlide = idx;
    button.setAttribute('aria-controls', slide.id);
    const thumbImg = image.querySelector('img');
    if (thumbImg) {
      const thumb = document.createElement('span');
      thumb.className = 'carousel-hero-pills-pill-thumb';
      const img = document.createElement('img');
      img.src = thumbImg.src;
      img.alt = '';
      img.loading = 'lazy';
      thumb.append(img);
      button.append(thumb);
    }
    const text = document.createElement('span');
    text.className = 'carousel-hero-pills-pill-text';
    const label = document.createElement('span');
    label.className = 'carousel-hero-pills-pill-label';
    label.textContent = pill?.label || heading?.textContent.trim() || `Slide ${idx + 1}`;
    text.append(label);
    if (pill?.sublabel) {
      const sub = document.createElement('span');
      sub.className = 'carousel-hero-pills-pill-sublabel';
      sub.textContent = pill.sublabel;
      text.append(sub);
    }
    button.append(text);
    pillItem.append(button);
    pillsList.append(pillItem);
    row.remove();
  });

  optimizeImages(track);

  const slides = [...track.children];
  const pills = [...pillsList.querySelectorAll('button')];
  let active = 0;
  let timer = null;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const controls = document.createElement('div');
  controls.className = 'carousel-hero-pills-controls';
  controls.innerHTML = `
    <button type="button" class="carousel-hero-pills-prev" aria-label="Previous slide"></button>
    <button type="button" class="carousel-hero-pills-next" aria-label="Next slide"></button>
    <button type="button" class="carousel-hero-pills-pause" aria-label="Pause slider" aria-pressed="false"></button>
  `;

  function show(index) {
    active = (index + slides.length) % slides.length;
    block.dataset.activeSlide = active;
    slides.forEach((s, i) => {
      const isActive = i === active;
      s.classList.toggle('active', isActive);
      s.setAttribute('aria-hidden', !isActive);
      s.querySelectorAll('a').forEach((a) => {
        if (isActive) a.removeAttribute('tabindex');
        else a.setAttribute('tabindex', '-1');
      });
    });
    pills.forEach((p, i) => {
      p.classList.toggle('active', i === active);
      if (i === active) p.setAttribute('aria-current', 'true');
      else p.removeAttribute('aria-current');
    });
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    if (paused || slides.length < 2) return;
    timer = setInterval(() => show(active + 1), AUTOPLAY_MS);
  }

  const pauseBtn = controls.querySelector('.carousel-hero-pills-pause');
  function setPaused(value) {
    paused = value;
    pauseBtn.setAttribute('aria-pressed', paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Play slider' : 'Pause slider');
    block.classList.toggle('is-paused', paused);
    if (paused) stop();
    else start();
  }

  controls.querySelector('.carousel-hero-pills-prev').addEventListener('click', () => { show(active - 1); start(); });
  controls.querySelector('.carousel-hero-pills-next').addEventListener('click', () => { show(active + 1); start(); });
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  pills.forEach((p) => p.addEventListener('click', () => { show(parseInt(p.dataset.targetSlide, 10)); start(); }));
  block.addEventListener('focusin', stop);
  block.addEventListener('focusout', start);

  block.replaceChildren(viewport);
  if (slides.length > 1) {
    block.append(controls, pillsNav);
  } else {
    block.classList.add('is-single');
  }
  show(0);
  setPaused(paused);
}

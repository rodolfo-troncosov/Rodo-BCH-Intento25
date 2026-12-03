import { createOptimizedPicture } from '../../scripts/aem.js';

let instanceId = 0;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '900' }]));
  });
}

function buildSlide(row, idx, total, id) {
  const slide = document.createElement('li');
  slide.className = 'carousel-peek-slide';
  slide.id = `${id}-slide-${idx}`;
  slide.dataset.slideIndex = idx;
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${idx + 1} / ${total}`);

  const cells = [...row.children];
  const image = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
  const content = cells.find((c) => c !== image && c.textContent.trim());
  if (image) {
    image.className = 'carousel-peek-slide-image';
    slide.append(image);
  }
  if (content) {
    content.className = 'carousel-peek-slide-content';
    [...content.querySelectorAll('p')].forEach((p) => {
      const link = p.querySelector('a');
      if (link && p.textContent.trim() === link.textContent.trim()) p.classList.add('carousel-peek-link');
    });
    slide.append(content);
  }
  return slide;
}

export default function decorate(block) {
  instanceId += 1;
  const id = `carousel-peek-${instanceId}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  if (!rows.length) return;

  block.id = id;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');

  const track = document.createElement('ul');
  track.className = 'carousel-peek-slides';
  rows.forEach((row, idx) => track.append(buildSlide(row, idx, rows.length, id)));
  optimizeImages(track);
  block.replaceChildren(track);

  const slides = [...track.children];
  if (slides.length < 2) {
    slides[0]?.classList.add('active');
    return;
  }

  const controls = document.createElement('div');
  controls.className = 'carousel-peek-controls';
  controls.innerHTML = `
    <div class="carousel-peek-buttons">
      <button type="button" class="carousel-peek-pause" aria-label="Pause carousel" aria-pressed="false"></button>
      <button type="button" class="carousel-peek-prev" aria-label="Previous slide" aria-controls="${id}"></button>
      <button type="button" class="carousel-peek-next" aria-label="Next slide" aria-controls="${id}"></button>
    </div>
    <div class="carousel-peek-dots">
      ${slides.map((s, i) => `<button type="button" class="carousel-peek-dot" aria-label="Show slide ${i + 1}" aria-controls="${s.id}"><span></span></button>`).join('')}
    </div>
  `;
  block.append(controls);

  const pauseBtn = controls.querySelector('.carousel-peek-pause');
  const dots = [...controls.querySelectorAll('.carousel-peek-dot')];
  let active = 0;

  function setActive(index) {
    const n = slides.length;
    active = (index + n) % n;
    const prev = (active - 1 + n) % n;
    const next = (active + 1) % n;
    block.dataset.activeSlide = active;
    slides.forEach((s, i) => {
      s.classList.toggle('active', i === active);
      s.classList.toggle('is-prev', i === prev && i !== active);
      s.classList.toggle('is-next', i === next && i !== active && i !== prev);
      s.querySelectorAll('a').forEach((a) => {
        if (i === active) a.removeAttribute('tabindex');
        else a.setAttribute('tabindex', '-1');
      });
    });
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === active);
      if (i === active) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  }

  function setPaused(paused) {
    pauseBtn.setAttribute('aria-pressed', paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Play carousel' : 'Pause carousel');
    block.classList.toggle('is-paused', paused);
  }

  controls.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn === pauseBtn) setPaused(!block.classList.contains('is-paused'));
    else if (btn.classList.contains('carousel-peek-prev')) setActive(active - 1);
    else if (btn.classList.contains('carousel-peek-next')) setActive(active + 1);
    else if (btn.classList.contains('carousel-peek-dot')) setActive(dots.indexOf(btn));
  });

  // the active dot's fill animation is the autoplay timer
  controls.addEventListener('animationend', (e) => {
    if (e.target.closest('.carousel-peek-dot.active')) setActive(active + 1);
  });

  track.addEventListener('click', (e) => {
    const slide = e.target.closest('.carousel-peek-slide');
    if (!slide || slide.classList.contains('active')) return;
    e.preventDefault();
    setActive(parseInt(slide.dataset.slideIndex, 10));
  });

  setActive(0);
  setPaused(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

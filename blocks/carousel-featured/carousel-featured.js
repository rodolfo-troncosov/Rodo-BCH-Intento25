import { createOptimizedPicture } from '../../scripts/aem.js';

let instanceId = 0;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]));
  });
}

function decorateContent(content) {
  const children = [...content.children];
  const first = children[0];
  // Leading short paragraph before the offer heading is the tag pill
  if (first && first.tagName === 'P' && !first.querySelector('a, picture')
    && children.some((c, i) => i > 0 && /^H[1-6]$/.test(c.tagName))) {
    first.classList.add('carousel-featured-tag');
  }
  // A paragraph holding only a link is the slide link; make it cover the slide
  const linkParagraph = children.find((c) => c.tagName === 'P'
    && c.querySelector('a') && c.textContent.trim() === c.querySelector('a').textContent.trim());
  if (linkParagraph) {
    linkParagraph.classList.add('carousel-featured-link');
  }
  const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    const next = heading.nextElementSibling;
    if (next && next.tagName === 'P' && !next.classList.contains('carousel-featured-link')) {
      next.classList.add('carousel-featured-note');
    }
  }
}

export default function decorate(block) {
  instanceId += 1;
  const id = `carousel-featured-${instanceId}`;
  const rows = [...block.querySelectorAll(':scope > div')];
  if (!rows.length) return;

  block.id = id;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');

  const track = document.createElement('ul');
  track.className = 'carousel-featured-slides';
  track.id = `${id}-slides`;

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Carousel slide controls');
  const indicators = document.createElement('ol');
  indicators.className = 'carousel-featured-indicators';
  nav.append(indicators);

  rows.forEach((row, idx) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-featured-slide';
    slide.id = `${id}-slide-${idx}`;
    slide.dataset.slideIndex = idx;
    const cells = [...row.children];
    const image = cells.find((c) => c.querySelector('picture') && !c.textContent.trim());
    const content = cells.find((c) => c !== image);
    if (image) {
      image.className = 'carousel-featured-slide-image';
      slide.append(image);
    }
    if (content) {
      content.className = 'carousel-featured-slide-content';
      decorateContent(content);
      slide.append(content);
    }
    track.append(slide);

    const li = document.createElement('li');
    li.innerHTML = `<button type="button" class="carousel-featured-indicator" data-target-slide="${idx}" aria-controls="${slide.id}" aria-label="Show slide ${idx + 1} of ${rows.length}"></button>`;
    indicators.append(li);
    row.remove();
  });

  optimizeImages(track);
  const viewport = document.createElement('div');
  viewport.className = 'carousel-featured-viewport';
  viewport.append(track);
  block.replaceChildren(viewport);
  if (rows.length < 2) return;

  ['prev', 'next'].forEach((dir) => {
    const arrow = document.createElement('button');
    arrow.type = 'button';
    arrow.className = `carousel-featured-arrow carousel-featured-${dir}`;
    arrow.setAttribute('aria-controls', track.id);
    arrow.setAttribute('aria-label', dir === 'prev' ? 'Previous slide' : 'Next slide');
    viewport.append(arrow);
  });
  block.append(nav);

  const slides = [...track.children];
  const buttons = [...indicators.querySelectorAll('button')];

  function setActive(index) {
    block.dataset.activeSlide = index;
    slides.forEach((s, i) => {
      s.setAttribute('aria-hidden', i !== index);
      s.querySelectorAll('a').forEach((a) => {
        if (i === index) a.removeAttribute('tabindex');
        else a.setAttribute('tabindex', '-1');
      });
    });
    buttons.forEach((b, i) => {
      if (i === index) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }

  function show(index) {
    const target = slides[(index + slides.length) % slides.length];
    track.scrollTo({ left: target.offsetLeft - track.offsetLeft, behavior: 'smooth' });
  }

  buttons.forEach((b) => b.addEventListener('click', () => show(parseInt(b.dataset.targetSlide, 10))));
  viewport.addEventListener('click', (e) => {
    const arrow = e.target.closest('.carousel-featured-arrow');
    if (!arrow) return;
    const current = parseInt(block.dataset.activeSlide || '0', 10);
    show(arrow.classList.contains('carousel-featured-prev') ? current - 1 : current + 1);
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(parseInt(entry.target.dataset.slideIndex, 10));
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach((s) => observer.observe(s));
  setActive(0);
}

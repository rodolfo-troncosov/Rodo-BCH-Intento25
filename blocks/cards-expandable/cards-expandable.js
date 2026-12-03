import { createOptimizedPicture } from '../../scripts/aem.js';

let instanceId = 0;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function setExpanded(card, expanded) {
  const toggle = card.querySelector('.cards-expandable-toggle');
  if (!toggle) return;
  toggle.setAttribute('aria-expanded', String(expanded));
  card.classList.toggle('is-expanded', expanded);
}

function buildPanel(card, body) {
  const list = body.querySelector('ul, ol');
  if (!list) return;

  instanceId += 1;
  const panelId = `cards-expandable-panel-${instanceId}`;
  const panel = document.createElement('div');
  panel.className = 'cards-expandable-panel';
  panel.id = panelId;

  // an authored heading next to the list is the panel title (shown instead of the lead text)
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    heading.classList.add('cards-expandable-panel-title');
    panel.append(heading);
    card.classList.add('cards-expandable-has-title');
  }
  panel.append(list);

  const lead = body.querySelector('p');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'cards-expandable-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', panelId);
  toggle.setAttribute('aria-label', `Ver opciones${lead ? `: ${lead.textContent.trim()}` : ''}`);
  body.append(toggle);

  card.classList.add('cards-expandable-has-panel');
  card.append(panel);
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-expandable-list';

  [...block.children].forEach((row) => {
    const card = document.createElement('li');
    card.className = 'cards-expandable-card';
    while (row.firstElementChild) card.append(row.firstElementChild);

    [...card.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) cell.className = 'cards-expandable-image';
      else cell.className = 'cards-expandable-body';
    });

    const body = card.querySelector('.cards-expandable-body');
    if (body) buildPanel(card, body);

    // a card without a panel and a single link is clickable as a whole
    if (body && !card.classList.contains('cards-expandable-has-panel')) {
      const links = body.querySelectorAll('a[href]');
      if (links.length === 1) {
        card.classList.add('cards-expandable-link-card');
        links[0].classList.add('cards-expandable-cta');
      }
    }
    ul.append(card);
  });

  optimizeImages(ul);
  block.replaceChildren(ul);

  block.addEventListener('click', (e) => {
    const toggle = e.target.closest('.cards-expandable-toggle');
    if (!toggle) return;
    const card = toggle.closest('.cards-expandable-card');
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    block.querySelectorAll('.cards-expandable-card.is-expanded').forEach((c) => {
      if (c !== card) setExpanded(c, false);
    });
    setExpanded(card, !expanded);
    if (!expanded) {
      // focus the first link once the panel is visible (desktop overlay)
      requestAnimationFrame(() => card.querySelector('.cards-expandable-panel a')?.focus({ preventScroll: true }));
    }
  });

  block.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const card = e.target.closest('.cards-expandable-card.is-expanded');
    if (!card) return;
    setExpanded(card, false);
    card.querySelector('.cards-expandable-toggle').focus();
  });

  block.addEventListener('focusout', (e) => {
    const card = e.target.closest('.cards-expandable-card.is-expanded');
    if (card && !card.contains(e.relatedTarget)) setExpanded(card, false);
  });

  document.addEventListener('click', (e) => {
    if (block.contains(e.target)) return;
    block.querySelectorAll('.cards-expandable-card.is-expanded').forEach((c) => setExpanded(c, false));
  });
}

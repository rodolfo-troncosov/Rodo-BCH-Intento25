const SOCIAL_HOSTS = /(^|\.)(facebook|instagram|x|twitter|youtube|linkedin|tiktok|threads|pinterest|whatsapp)\.com$/;

/**
 * Fetches the footer fragment. Metadata-independent dual fetch:
 * /content/footer.plain.html (local preview) first, then /footer.plain.html (DA/EDS).
 * @returns {Promise<HTMLElement|null>} container holding the fragment sections
 */
async function fetchFooter() {
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  const container = document.createElement('div');
  container.innerHTML = await resp.text();
  // resolve relative image paths against the fragment location, not the page
  container.querySelectorAll('img[src]').forEach((img) => {
    const raw = img.getAttribute('src');
    if (raw && !/^(https?:|data:|\/)/.test(raw)) img.src = new URL(raw, resp.url).href;
  });
  return container;
}

/**
 * Creates an element with optional class names.
 * @param {string} tag
 * @param {string} [className]
 * @returns {HTMLElement}
 */
function el(tag, className) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  return element;
}

/**
 * Builds the decorative arrow shown on hover next to text links.
 * @returns {SVGElement}
 */
function createArrow() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'footer-link-arrow');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('fill', 'currentColor');
  path.setAttribute('d', 'M12 6C12 5.85 11.95 5.65 11.9 5.5C11.85 5.35 11.75 5.2 11.6 5.1L6 0.2C5.85 0.05 5.65 0 5.5 0C5.3 0 5.15 0.1 5 0.25C4.9 0.4 4.8 0.55 4.8 0.75C4.8 0.95 4.9 1.1 5.05 1.25L9.35 5.05L9.4 5.1V5.15C9.4 5.15 9.4 5.2 9.35 5.2C9.3 5.2 9.3 5.2 9.3 5.2H0.75C0.55 5.2 0.4 5.3 0.25 5.4C0.1 5.65 0 5.8 0 6C0 6.2 0.1 6.35 0.2 6.5C0.35 6.65 0.5 6.7 0.7 6.7H9.25C9.3 6.7 9.3 6.7 9.3 6.7L9.35 6.75V6.8C9.35 6.8 9.35 6.85 9.3 6.85L5 10.65C4.9 10.7 4.85 10.8 4.8 10.85C4.75 10.95 4.75 11.05 4.7 11.15C4.7 11.25 4.7 11.35 4.75 11.45C4.8 11.55 4.85 11.65 4.9 11.7C4.95 11.75 5.05 11.85 5.15 11.85C5.25 11.9 5.35 11.9 5.45 11.9C5.55 11.9 5.65 11.9 5.75 11.85C5.85 11.8 5.9 11.75 6 11.7L11.6 6.8C11.75 6.7 11.85 6.55 11.9 6.4C11.95 6.35 12 6.15 12 6Z');
  svg.append(path);
  return svg;
}

/**
 * Splits a fragment section into heading + list groups.
 * @param {Element} section
 * @returns {{heading: Element|null, list: Element}[]}
 */
function getGroups(section) {
  const groups = [];
  let heading = null;
  [...section.children].forEach((child) => {
    if (/^H[1-6]$/.test(child.tagName)) {
      heading = child;
    } else if (child.tagName === 'UL' || child.tagName === 'OL') {
      groups.push({ heading, list: child });
      heading = null;
    }
  });
  return groups;
}

/**
 * True when every link in the list wraps an image (badges, icons).
 * @param {Element} list
 * @returns {boolean}
 */
function isMediaList(list) {
  const links = [...list.querySelectorAll('a')];
  return links.length > 0 && links.every((a) => a.querySelector('img') && !a.textContent.trim());
}

/**
 * True when every link in the list points to a social network.
 * @param {Element} list
 * @returns {boolean}
 */
function isSocialList(list) {
  const links = [...list.querySelectorAll('a')];
  return links.length > 0 && links.every((a) => {
    try {
      return SOCIAL_HOSTS.test(new URL(a.href).hostname.replace(/^www\./, ''));
    } catch {
      return false;
    }
  });
}

let groupCounter = 0;

/**
 * Renders a heading + list group.
 * @param {{heading: Element|null, list: Element}} group
 * @param {string} className
 * @returns {HTMLElement}
 */
function renderGroup({ heading, list }, className) {
  const wrapper = el('div', `footer-group ${className}`);
  list.classList.add('footer-list');
  if (heading) {
    groupCounter += 1;
    const h = el('h3', 'footer-heading');
    h.id = `footer-heading-${groupCounter}`;
    h.textContent = heading.textContent.trim();
    list.setAttribute('aria-labelledby', h.id);
    wrapper.append(h);
  }
  list.querySelectorAll('a').forEach((a) => {
    if (className === 'footer-links-group') {
      a.classList.add('footer-link');
      a.append(createArrow());
    } else {
      a.classList.add('footer-media-link');
    }
  });
  wrapper.append(list);
  return wrapper;
}

/**
 * Renders link sections into columns. Consecutive image-only groups share one column.
 * @param {Element} section
 * @param {boolean} featured
 * @returns {HTMLElement[]}
 */
function renderColumns(section, featured) {
  const columns = [];
  let mediaColumn = null;
  getGroups(section).forEach((group) => {
    if (isMediaList(group.list)) {
      const type = isSocialList(group.list) ? 'footer-social' : 'footer-apps';
      if (!mediaColumn) {
        mediaColumn = el('section', 'footer-column footer-column-media');
        columns.push(mediaColumn);
      }
      mediaColumn.append(renderGroup(group, type));
      return;
    }
    mediaColumn = null;
    const column = el('section', `footer-column${featured ? ' footer-column-featured' : ''}`);
    column.append(renderGroup(group, 'footer-links-group'));
    columns.push(column);
  });
  return columns;
}

/**
 * Renders the legal band: brand mark, award badges and legal copy.
 * @param {Element} section
 * @returns {HTMLElement}
 */
function renderLegal(section) {
  const band = el('div', 'footer-legal');
  const inner = el('section', 'footer-legal-inner');
  const awards = el('div', 'footer-awards');
  const copy = el('div', 'footer-copy');
  let brand = null;

  [...section.children].forEach((child) => {
    const links = [...child.querySelectorAll('a')];
    const imageOnly = links.length > 0
      && links.every((a) => a.querySelector('img'))
      && !child.textContent.trim().replace(/\s+/g, '');
    if (imageOnly && !brand && links.length === 1) {
      brand = el('div', 'footer-brand');
      brand.append(links[0]);
    } else if (imageOnly) {
      links.forEach((a) => {
        a.classList.add('footer-award');
        awards.append(a);
      });
    } else if (child.textContent.trim()) {
      copy.append(child);
    }
  });

  if (brand) band.append(brand);
  if (awards.children.length) inner.append(awards);
  if (copy.children.length) inner.append(copy);
  band.append(inner);
  return band;
}

/**
 * Opens links to other domains in a new tab (described by the optional new-tab note).
 * Links to the current host or to the site's primary host (the host most footer
 * links point to) stay in the same tab.
 * @param {HTMLElement} root
 */
function decorateLinkTargets(root, noteId) {
  const links = [...root.querySelectorAll('a[href]')];
  const counts = {};
  links.forEach((a) => {
    if (a.host !== window.location.host) counts[a.host] = (counts[a.host] || 0) + 1;
  });
  const primaryHost = Object.keys(counts).sort((x, y) => counts[y] - counts[x])[0];
  links.forEach((a) => {
    if (a.host !== window.location.host && a.host !== primaryHost) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      if (noteId) a.setAttribute('aria-describedby', noteId);
    }
  });
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooter();
  if (!fragment) return;

  const sections = [...fragment.children].filter((child) => child.tagName === 'DIV');
  const linkSections = sections.filter((s) => s.querySelector('ul, ol') && s.querySelector('h1, h2, h3, h4, h5, h6'));
  // a section with only text (no links, no images) is the screen-reader note for new-tab links
  const noteSections = sections.filter((s) => !s.querySelector('a, img') && s.textContent.trim());
  const legalSections = sections
    .filter((s) => !linkSections.includes(s) && !noteSections.includes(s));

  block.textContent = '';
  if (linkSections.length) {
    const nav = el('nav', 'footer-links');
    linkSections.forEach((section, i) => nav.append(...renderColumns(section, i > 0)));
    block.append(nav);
  }
  legalSections.forEach((section) => block.append(renderLegal(section)));

  let noteId = null;
  if (noteSections.length) {
    const note = el('p', 'footer-sr-only');
    noteId = 'footer-new-tab-note';
    note.id = noteId;
    note.textContent = noteSections[0].textContent.replace(/\s+/g, ' ').trim();
    (block.lastElementChild || block).append(note);
  }
  decorateLinkTargets(block, noteId);
}

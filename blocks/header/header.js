// desktop breakpoint (mobile-first): the source switches to the full desktop nav at 1280px
const isDesktop = window.matchMedia('(width >= 1280px)');

/**
 * Rejoins links that Document Authoring splits around inline formatting.
 * DA turns `<a href="x"><em>Black</em> Beneficios</a>` into
 * `<em><a href="x">Black</a></em><a href="x"> Beneficios</a>`; this restores one link
 * per href so badge/pill decoration works the same as with the local fragment.
 * @param {HTMLElement} root
 */
function mergeSplitLinks(root) {
  // the element that represents a link inline: the link itself, or a formatting
  // element (em/strong) that holds nothing but that link
  const piece = (a) => {
    const p = a.parentElement;
    const isWrapper = p && /^(EM|STRONG)$/.test(p.tagName)
      && p.childNodes.length === 1 && p.firstChild === a;
    return isWrapper ? p : a;
  };
  const linkOf = (node) => {
    if (node?.nodeType !== Node.ELEMENT_NODE) return null;
    if (node.tagName === 'A') return node;
    if (/^(EM|STRONG)$/.test(node.tagName) && node.childNodes.length === 1
      && node.firstElementChild?.tagName === 'A') return node.firstElementChild;
    return null;
  };
  const nextNonBlank = (node) => {
    let n = node.nextSibling;
    while (n && n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) n = n.nextSibling;
    return n;
  };
  root.querySelectorAll('a[href]').forEach((a) => {
    // skip links already merged away (root is detached, so isConnected can't be used)
    if (!root.contains(a)) return;
    const first = piece(a);
    const pieces = [first];
    let next = linkOf(nextNonBlank(first));
    while (next && next.getAttribute('href') === a.getAttribute('href')) {
      pieces.push(piece(next));
      next = linkOf(nextNonBlank(piece(next)));
    }
    if (pieces.length < 2) return;
    const merged = a.cloneNode(false);
    pieces.forEach((p) => {
      const link = p.tagName === 'A' ? p : p.firstElementChild;
      if (p === link) merged.append(...link.childNodes);
      else {
        const wrap = p.cloneNode(false);
        wrap.append(...link.childNodes);
        merged.append(wrap);
      }
    });
    first.replaceWith(merged);
    pieces.slice(1).forEach((p) => p.remove());
  });
}

/**
 * Fetches the nav fragment. Metadata-independent dual fetch:
 * /content/nav.plain.html (local preview) first, then /nav.plain.html (DA/EDS).
 * @returns {Promise<HTMLElement|null>} container holding the fragment sections
 */
async function fetchNav() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const container = document.createElement('div');
  container.innerHTML = await resp.text();
  // EDS renders loose list items as <li><p><a>…</a></p></li>: unwrap a paragraph that is
  // the item's only child and holds a link, so items look like the authored <li><a>…</a></li>
  container.querySelectorAll('li').forEach((li) => {
    const kids = [...li.children];
    if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('a')) {
      kids[0].replaceWith(...kids[0].childNodes);
    }
  });
  mergeSplitLinks(container);
  // EDS media are relative to the fragment (./media_…): resolve <picture> sources too
  container.querySelectorAll('source[srcset]').forEach((source) => {
    source.srcset = source.getAttribute('srcset').split(',').map((part) => {
      const [url, descriptor] = part.trim().split(/\s+/);
      return [new URL(url, resp.url).href, descriptor].filter(Boolean).join(' ');
    }).join(', ');
  });
  // resolve relative image paths against the fragment location, not the page
  container.querySelectorAll('img[src]').forEach((img) => {
    const raw = img.getAttribute('src');
    if (raw && !/^(https?:|data:|\/)/.test(raw)) img.src = new URL(raw, resp.url).href;
  });
  return container;
}

/**
 * Returns the page path without the local /content prefix and trailing slash.
 * @param {string} pathname
 * @returns {string}
 */
function normalizePath(pathname) {
  return (pathname.replace(/^\/content(?=\/)/, '').replace(/\.html$/, '').replace(/\/$/, '')) || '/';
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
 * Closes every open dropdown in the nav.
 * @param {HTMLElement} nav
 * @param {HTMLElement} [except] trigger to leave untouched
 */
function closeAll(nav, except) {
  nav.querySelectorAll('.nav-drop-trigger[aria-expanded="true"]').forEach((trigger) => {
    if (trigger !== except) trigger.setAttribute('aria-expanded', 'false');
  });
}

/**
 * Converts a label paragraph (text and optional icon image) into a dropdown trigger button.
 * @param {HTMLElement} label paragraph holding the trigger label
 * @param {string} panelId id of the controlled panel
 * @returns {HTMLButtonElement}
 */
function buildTrigger(label, panelId) {
  const button = el('button', 'nav-drop-trigger');
  button.type = 'button';
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-haspopup', 'true');
  button.setAttribute('aria-controls', panelId);
  const icon = label.querySelector('img');
  if (icon) {
    icon.classList.add('nav-icon');
    button.append(icon);
  }
  const text = el('span', 'nav-drop-label');
  text.textContent = label.textContent.trim();
  button.append(text, el('span', 'nav-chevron'));
  return button;
}

/**
 * Builds a link group (heading with icon + list of links) for a megamenu panel.
 * @param {HTMLElement} item list item with a heading paragraph and nested list
 * @returns {HTMLElement}
 */
function buildGroup(item) {
  const group = el('div', 'nav-panel-group');
  const heading = item.querySelector(':scope > p');
  const list = item.querySelector(':scope > ul');
  if (heading) {
    heading.className = 'nav-panel-heading';
    const icon = heading.querySelector('img');
    if (icon) icon.classList.add('nav-icon');
    const text = [...heading.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE);
    if (text.length) {
      const span = el('span');
      span.textContent = text.map((n) => n.textContent).join('').trim();
      text.forEach((n) => n.remove());
      heading.append(span);
    }
    group.append(heading);
  }
  if (list) {
    list.className = 'nav-panel-links';
    list.querySelectorAll('em').forEach((em) => em.classList.add('nav-badge'));
    // long lists flow into two columns, like the source
    if (list.children.length >= 6) {
      list.classList.add('nav-panel-links-columns');
      group.classList.add('nav-panel-group-wide');
    }
    group.append(list);
  }
  return group;
}

/**
 * Builds a full-width megamenu panel from the nested list of a nav item.
 * Promo image links become a promo column; heading+list items become link groups,
 * separated by vertical dividers.
 * @param {HTMLElement} list nested list of the nav item
 * @param {string} id panel id
 * @returns {HTMLElement}
 */
function buildMegamenu(list, id) {
  const panel = el('div', 'nav-megamenu');
  panel.id = id;
  const inner = el('div', 'nav-megamenu-inner');
  const items = [...list.children];
  const groupCount = items.filter((li) => li.querySelector(':scope > ul')).length;
  let previousWasGroup = false;
  items.forEach((item) => {
    if (item.querySelector(':scope > ul')) {
      if (previousWasGroup) inner.append(el('div', 'nav-panel-divider'));
      const group = buildGroup(item);
      if (groupCount === 1) group.classList.add('nav-panel-group-wide');
      inner.append(group);
      previousWasGroup = true;
    } else if (item.querySelector('img')) {
      const promo = el('div', 'nav-panel-promo');
      promo.append(...item.childNodes);
      promo.querySelectorAll('a').forEach((a) => a.classList.add('nav-panel-promo-link'));
      // promo height caps live in header.css: EDS rewrites img width/height to the
      // image's intrinsic size, so authored attributes can't drive the layout
      inner.append(promo);
      previousWasGroup = false;
    }
  });
  panel.append(inner);
  return panel;
}

/**
 * Applies the accessibility settings held in state to the page content.
 * @param {{level: number, contrast: boolean}} state
 */
function applyA11y(state) {
  const main = document.querySelector('main');
  if (main) {
    main.style.zoom = state.level ? String(1 + state.level * 0.1) : '';
    main.style.filter = state.contrast ? 'contrast(1.35)' : '';
  }
  document.body.classList.toggle('acc-contrast', state.contrast);
  for (let i = 1; i <= 3; i += 1) document.body.classList.toggle(`acc-font-size-${i}`, state.level === i);
}

/**
 * Turns a leaf list item (icon + label, no link) into a tool button.
 * @param {HTMLElement} item
 * @returns {HTMLButtonElement}
 */
function buildToolButton(item) {
  const button = el('button', 'nav-tool');
  button.type = 'button';
  const icon = item.querySelector('img');
  if (icon) {
    icon.classList.add('nav-tool-icon');
    button.append(icon);
  }
  const label = el('span');
  label.textContent = item.textContent.trim();
  button.append(label);
  return button;
}

/**
 * Wires accessibility tools: first row adjusts text size (decrease, increase),
 * second row toggles options (contrast; further options are not available),
 * a trailing standalone tool resets everything.
 * @param {HTMLElement[][]} rows tool buttons per row
 * @param {HTMLButtonElement|null} reset
 */
function wireA11y(rows, reset) {
  const state = { level: 0, contrast: false };
  const [sizeRow = [], optionRow = []] = rows;
  const [decrease, increase] = sizeRow;
  const [contrast, ...unavailable] = optionRow;
  unavailable.forEach((b) => { b.disabled = true; });
  const refresh = () => {
    if (decrease) decrease.disabled = state.level === 0;
    if (increase) {
      increase.disabled = state.level === 3;
      increase.classList.toggle('is-active', state.level > 0);
    }
    if (contrast) {
      contrast.classList.toggle('is-active', state.contrast);
      contrast.setAttribute('aria-pressed', String(state.contrast));
    }
    if (reset) reset.disabled = state.level === 0 && !state.contrast;
    applyA11y(state);
  };
  decrease?.addEventListener('click', () => { state.level = Math.max(0, state.level - 1); refresh(); });
  increase?.addEventListener('click', () => { state.level = Math.min(3, state.level + 1); refresh(); });
  contrast?.addEventListener('click', () => { state.contrast = !state.contrast; refresh(); });
  reset?.addEventListener('click', () => { state.level = 0; state.contrast = false; refresh(); });
  refresh();
}

/**
 * Builds a small popover panel from a nested list. Supports two item shapes:
 * link + description paragraphs (link cards) and label + list of leaf items (tool rows).
 * @param {HTMLElement} list
 * @param {string} id
 * @returns {HTMLElement}
 */
function buildPopover(list, id) {
  const panel = el('div', 'nav-popover nav-dropdown');
  panel.id = id;
  const inner = el('div', 'nav-popover-inner');
  const toolRows = [];
  let reset = null;
  [...list.children].forEach((item) => {
    const link = item.querySelector(':scope > p > a, :scope > a');
    const sub = item.querySelector(':scope > ul');
    if (link) {
      const card = el('div', 'nav-popover-item');
      const a = el('a', 'nav-popover-link');
      a.href = link.href;
      const text = el('span', 'nav-popover-text');
      const title = el('span', 'nav-popover-title');
      title.textContent = link.textContent.trim();
      text.append(title);
      [...item.querySelectorAll(':scope > p')].filter((p) => !p.contains(link)).forEach((p) => {
        const desc = el('span', 'nav-popover-desc');
        desc.textContent = p.textContent.trim();
        text.append(desc);
      });
      a.append(text, el('span', 'nav-chevron nav-chevron-right'));
      card.append(a);
      inner.append(card);
    } else if (sub) {
      const label = item.querySelector(':scope > p');
      if (label) {
        label.className = 'nav-tools-label';
        inner.append(label);
      }
      // first row lays icons inline with labels; following rows stack icon above label
      const row = el('div', toolRows.length ? 'nav-tools-row nav-tools-row-stacked' : 'nav-tools-row');
      const buttons = [...sub.children].map(buildToolButton);
      row.append(...buttons);
      inner.append(row);
      toolRows.push(buttons);
    } else if (item.textContent.trim()) {
      reset = buildToolButton(item);
      reset.classList.add('nav-tool-standalone');
      inner.append(reset);
    }
  });
  if (toolRows.length) {
    panel.classList.add('nav-popover-tools');
    wireA11y(toolRows, reset);
  }
  panel.append(inner);
  return panel;
}

/**
 * Turns every list item holding a label + nested list into a click dropdown.
 * @param {HTMLElement} list top-level list
 * @param {'megamenu'|'popover'} type
 * @param {string} prefix id prefix
 */
function decorateDropdowns(list, type, prefix) {
  list.classList.add('nav-list');
  [...list.children].forEach((item, index) => {
    item.classList.add('nav-item');
    item.querySelector(':scope > a')?.classList.add('nav-link', 'nav-trigger');
    const label = item.querySelector(':scope > p');
    const sub = item.querySelector(':scope > ul');
    if (!label || !sub) return;
    item.classList.add('nav-drop');
    const id = `${prefix}-panel-${index}`;
    const trigger = buildTrigger(label, id);
    trigger.classList.add('nav-trigger');
    const panel = type === 'megamenu' ? buildMegamenu(sub, id) : buildPopover(sub, id);
    label.remove();
    sub.remove();
    item.append(trigger, panel);
  });
}

/**
 * Marks links pointing at the current page as active.
 * @param {HTMLElement} list
 */
function markActive(list) {
  const current = normalizePath(window.location.pathname);
  list.querySelectorAll('a[href]').forEach((a) => {
    const url = new URL(a.href, window.location.href);
    if (url.origin === window.location.origin && normalizePath(url.pathname) === current) {
      a.setAttribute('aria-current', 'page');
    }
  });
}

/**
 * Decorates links that wrap an emphasized badge (e.g. "<em>Black</em> Beneficios").
 * @param {HTMLElement} list
 */
function decorateBadgeLinks(list) {
  list.querySelectorAll(':scope > li > a').forEach((a) => {
    const em = a.querySelector('em');
    if (!em) return;
    a.classList.add('nav-link-highlight');
    em.classList.add('nav-link-badge');
    const pill = el('span', 'nav-link-pill');
    pill.append(...a.childNodes);
    a.append(pill);
  });
}

/**
 * Opens links to other hosts in a new tab; links to pages on this site stay in the same tab.
 * @param {HTMLElement} root
 */
function decorateLinkTargets(root) {
  root.querySelectorAll('a[href]').forEach((a) => {
    if (a.host !== window.location.host) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });
}

/**
 * Converts CTA paragraphs (em = secondary, strong = primary) into buttons.
 * @param {HTMLElement} section
 */
function decorateCtas(section) {
  section.querySelectorAll('a').forEach((a) => {
    a.classList.add('nav-cta');
    if (a.closest('strong')) a.classList.add('nav-cta-primary');
    else a.classList.add('nav-cta-secondary');
    a.closest('p')?.classList.add('nav-cta-wrap');
  });
}

/**
 * Normalized href used to match links between desktop and mobile content.
 * @param {HTMLAnchorElement} a
 * @returns {string}
 */
function hrefKey(a) {
  return a.href.replace(/\/$/, '');
}

/**
 * Builds a mobile accordion item (trigger + panel of link groups) from a raw nav item.
 * Promo images are not shown on mobile.
 * @param {HTMLElement} item raw list item: label paragraph + nested list
 * @param {string} id panel id
 * @returns {HTMLElement}
 */
function buildAccordionItem(item, id) {
  const li = el('li', 'nav-mobile-item nav-mobile-drop');
  const label = item.querySelector(':scope > p');
  const trigger = el('button', 'nav-accordion-trigger');
  trigger.type = 'button';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', id);
  const text = el('span', 'nav-drop-label');
  text.textContent = label.textContent.trim();
  trigger.append(text, el('span', 'nav-chevron nav-chevron-lg'));
  const panel = el('div', 'nav-accordion-panel');
  panel.id = id;
  [...item.querySelector(':scope > ul').children]
    .filter((child) => child.querySelector(':scope > ul'))
    .forEach((child) => panel.append(buildGroup(child)));
  li.append(trigger, panel);
  return li;
}

/**
 * Builds the full-screen mobile menu from raw fragment sections. Mobile-only content
 * (logo, CTA and links) comes from the optional mobile section: a mobile link or CTA whose
 * href matches a desktop one replaces it in place; other mobile links follow the main list.
 * @param {object} raw raw (undecorated) clones of the fragment sections
 * @returns {{menu: HTMLElement, barCta: HTMLElement|null}}
 */
function buildMobileMenu(raw) {
  const menu = el('div', 'nav-mobile-menu');
  menu.id = 'nav-mobile-menu';
  const head = el('div', 'nav-mobile-head');
  const mobileLogo = raw.mobile?.querySelector(':scope > p > a img')?.closest('a');
  if (mobileLogo) {
    mobileLogo.classList.add('nav-mobile-logo');
    head.append(mobileLogo);
  }
  const close = el('button', 'nav-mobile-close');
  close.type = 'button';
  close.setAttribute('aria-label', 'Cerrar menú de navegación');
  head.append(close);
  menu.append(head);

  // CTA row: desktop CTAs, overridden by mobile CTAs with the same destination
  const mobileCtas = [...(raw.mobile?.querySelectorAll(':scope > p > strong > a, :scope > p > em > a') || [])];
  const ctas = el('div', 'nav-mobile-ctas');
  let barCta = null;
  [...(raw.tools?.querySelectorAll('a') || [])].forEach((a) => {
    const override = mobileCtas.find((m) => hrefKey(m) === hrefKey(a));
    const cta = (override || a).cloneNode(true);
    cta.className = `nav-mobile-cta ${a.closest('strong') ? 'nav-mobile-cta-primary' : 'nav-mobile-cta-secondary'}`;
    ctas.append(cta);
    if (override) {
      barCta = override.cloneNode(true);
      barCta.className = 'nav-cta nav-cta-primary nav-cta-mobile';
    }
  });
  menu.append(ctas);

  // main list
  const list = el('ul', 'nav-mobile-list');
  const mobileLinks = [...(raw.mobile?.querySelectorAll(':scope > ul > li > a') || [])];
  const used = new Set();
  let insertAt = null;
  [...(raw.menu?.querySelector(':scope > ul')?.children || [])].forEach((item, index) => {
    if (item.querySelector(':scope > ul')) {
      list.append(buildAccordionItem(item, `nav-mobile-panel-${index}`));
      return;
    }
    const link = item.querySelector(':scope > a');
    if (!link) return;
    const override = mobileLinks.find((m) => hrefKey(m) === hrefKey(link));
    if (override) {
      // overridden items are re-inserted together, in mobile order, at the first one's position
      if (!insertAt) {
        insertAt = el('li');
        list.append(insertAt);
      }
      return;
    }
    const li = el('li', 'nav-mobile-item');
    link.className = 'nav-mobile-link';
    li.append(link);
    list.append(li);
  });
  const topHrefs = new Set();
  mobileLinks.forEach((m) => {
    const matchesDesktop = [...(raw.menu?.querySelectorAll(':scope > ul > li > a') || [])]
      .some((a) => hrefKey(a) === hrefKey(m));
    if (!matchesDesktop) return;
    used.add(m);
    const li = el('li', 'nav-mobile-item');
    m.className = 'nav-mobile-link';
    li.append(m);
    if (insertAt) insertAt.before(li);
    else list.append(li);
  });
  insertAt?.remove();
  list.querySelectorAll(':scope > li > a').forEach((a) => topHrefs.add(hrefKey(a)));
  // links promoted to top level are not repeated inside the accordions
  list.querySelectorAll('.nav-accordion-panel a').forEach((a) => {
    if (topHrefs.has(hrefKey(a))) a.closest('li').remove();
  });
  list.querySelectorAll('em').forEach((em) => em.classList.add('nav-badge'));
  menu.append(list);

  const extras = mobileLinks.filter((m) => !used.has(m));
  if (extras.length) {
    const extra = el('ul', 'nav-mobile-extra');
    extras.forEach((m) => {
      const li = el('li');
      m.className = 'nav-mobile-link nav-mobile-link-highlight';
      m.querySelector('img')?.classList.add('nav-icon');
      li.append(m);
      extra.append(li);
    });
    menu.append(extra);
  }

  // segment links (other sites), without the current one
  const segments = [...(raw.utility?.querySelectorAll(':scope > ul') || [])]
    .find((ul) => ![...ul.children].some((li) => li.querySelector(':scope > ul')));
  if (segments) {
    markActive(segments);
    segments.querySelectorAll('a[aria-current]').forEach((a) => a.closest('li').remove());
    segments.className = 'nav-mobile-segments';
    segments.querySelectorAll('a').forEach((a) => a.classList.add('nav-mobile-segment'));
    menu.append(el('div', 'nav-mobile-divider'), segments);
  }
  return { menu, barCta };
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  if (!fragment) return;
  const sections = [...fragment.children].filter((s) => s.tagName === 'DIV');
  const [utility, brand, menu, tools, mobileSection] = sections;

  // <sub> in the fragment marks screen-reader-only text (e.g. "(abre en nueva ventana)")
  fragment.querySelectorAll('sub').forEach((sub) => {
    const span = el('span', 'nav-sr-only');
    span.textContent = sub.textContent.trim();
    sub.replaceWith(span);
  });

  // raw copies feed the mobile menu; the originals are decorated for desktop
  const raw = {
    utility: utility?.cloneNode(true),
    menu: menu?.cloneNode(true),
    tools: tools?.cloneNode(true),
    mobile: mobileSection,
  };

  block.textContent = '';
  const navWrapper = el('div', 'nav-wrapper');
  const nav = el('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Navegación principal');

  if (utility) {
    const bar = el('div', 'nav-utility');
    const inner = el('div', 'nav-utility-inner');
    const lists = [...utility.querySelectorAll(':scope > ul')];
    lists.forEach((list, i) => {
      const hasDrops = [...list.children].some((li) => li.querySelector(':scope > ul'));
      list.className = hasDrops ? 'nav-utility-menus' : 'nav-segments';
      if (hasDrops) decorateDropdowns(list, 'popover', `nav-utility-${i}`);
      else {
        list.classList.add('nav-list');
        list.querySelectorAll(':scope > li > a').forEach((a) => a.classList.add('nav-trigger'));
        markActive(list);
      }
      inner.append(list);
    });
    bar.append(inner);
    nav.append(bar);
  }

  const main = el('div', 'nav-main');
  const mainInner = el('div', 'nav-main-inner');
  if (brand) {
    brand.className = 'nav-brand';
    const logo = brand.querySelector('img');
    if (logo) {
      logo.width = 148;
      logo.height = 24;
      logo.loading = 'eager';
    }
    mainInner.append(brand);
  }
  if (menu) {
    menu.className = 'nav-sections';
    const list = menu.querySelector(':scope > ul');
    if (list) {
      decorateDropdowns(list, 'megamenu', 'nav-sections');
      decorateBadgeLinks(list);
    }
    mainInner.append(menu);
  }
  const { menu: mobileMenu, barCta } = buildMobileMenu(raw);
  if (tools) {
    tools.className = 'nav-tools';
    decorateCtas(tools);
    if (barCta) {
      const p = el('p', 'nav-cta-wrap-mobile');
      p.append(barCta);
      tools.append(p);
    }
    mainInner.append(tools);
  }
  const hamburger = el('div', 'nav-hamburger');
  const hamburgerButton = el('button');
  hamburgerButton.type = 'button';
  hamburgerButton.setAttribute('aria-controls', mobileMenu.id);
  hamburgerButton.setAttribute('aria-expanded', 'false');
  hamburgerButton.setAttribute('aria-label', 'Abrir menú de navegación');
  const hamburgerLabel = el('span', 'nav-hamburger-label');
  hamburgerLabel.textContent = 'Menú';
  hamburgerButton.append(hamburgerLabel, el('span', 'nav-hamburger-icon'));
  hamburger.append(hamburgerButton);
  mainInner.append(hamburger);
  main.append(mainInner);
  nav.append(main, mobileMenu);

  const overlay = el('div', 'nav-overlay');
  overlay.setAttribute('aria-hidden', 'true');
  navWrapper.append(nav, overlay);
  decorateLinkTargets(nav);
  block.append(navWrapper);

  // click-to-toggle dropdowns; opening one closes the others
  nav.addEventListener('click', (e) => {
    const trigger = e.target.closest('.nav-drop-trigger');
    if (!trigger) return;
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    closeAll(nav, trigger);
    trigger.setAttribute('aria-expanded', String(!expanded));
  });
  // clicking outside the open panel (page or overlay) closes it
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-drop')) closeAll(nav);
  });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape') return;
    const open = nav.querySelector('.nav-drop-trigger[aria-expanded="true"]');
    if (open) {
      closeAll(nav);
      open.focus();
    }
  });
  // keep a single panel open, also when a trigger is expanded programmatically
  const observer = new MutationObserver((mutations) => {
    mutations.forEach(({ target }) => {
      if (target.getAttribute('aria-expanded') === 'true') closeAll(nav, target);
    });
  });
  nav.querySelectorAll('.nav-drop-trigger').forEach((trigger) => {
    observer.observe(trigger, { attributes: true, attributeFilter: ['aria-expanded'] });
  });
  // mobile menu: hamburger opens a full-screen menu with its own close button
  const toggleMobileMenu = (open) => {
    nav.setAttribute('aria-expanded', String(open));
    hamburgerButton.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (!open) {
      mobileMenu.querySelectorAll('.nav-accordion-trigger[aria-expanded="true"]')
        .forEach((t) => t.setAttribute('aria-expanded', 'false'));
    }
  };
  nav.setAttribute('aria-expanded', 'false');
  hamburgerButton.addEventListener('click', () => toggleMobileMenu(true));
  mobileMenu.querySelector('.nav-mobile-close').addEventListener('click', () => {
    toggleMobileMenu(false);
    hamburgerButton.focus();
  });
  // accordion: one section open at a time; tapping an open heading closes it
  mobileMenu.addEventListener('click', (e) => {
    const trigger = e.target.closest('.nav-accordion-trigger');
    if (!trigger) return;
    const expanded = trigger.getAttribute('aria-expanded') === 'true';
    mobileMenu.querySelectorAll('.nav-accordion-trigger').forEach((t) => {
      if (t !== trigger) t.setAttribute('aria-expanded', 'false');
    });
    trigger.setAttribute('aria-expanded', String(!expanded));
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape' && nav.getAttribute('aria-expanded') === 'true') {
      toggleMobileMenu(false);
      hamburgerButton.focus();
    }
  });
  // crossing the desktop breakpoint resets both desktop panels and the mobile menu
  isDesktop.addEventListener('change', () => {
    closeAll(nav);
    toggleMobileMenu(false);
  });
}

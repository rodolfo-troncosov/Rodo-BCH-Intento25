import { createOptimizedPicture } from '../../scripts/aem.js';
import decorateIconTokens from '../../scripts/icon-tokens.js';

let instanceId = 0;

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '500' }]));
  });
}

/** Turns a decorated span.icon into a CSS-mask icon so it follows currentColor. */
function toMaskIcon(span) {
  const name = [...span.classList].find((c) => c.startsWith('icon-'))?.substring(5);
  const img = span.querySelector('img');
  const codeBase = (window.hlx && window.hlx.codeBasePath) || '';
  const src = img?.getAttribute('src') || (name ? `${codeBase}/icons/${name}.svg` : '');
  const icon = document.createElement('span');
  icon.className = 'tabs-vertical-icon';
  icon.setAttribute('aria-hidden', 'true');
  if (src) icon.style.setProperty('--tabs-vertical-icon', `url("${src}")`);
  span.replaceWith(icon);
  return icon;
}

const isLinkOnly = (el) => {
  const links = [...el.querySelectorAll('a')];
  return links.length > 0
    && el.textContent.trim() === links.map((a) => a.textContent).join('').trim();
};

const isImage = (el) => !!el.querySelector('picture, img') && !el.textContent.trim();
const isTitle = (el) => /^H[1-6]$/.test(el.tagName) || (el.tagName === 'P' && isLinkOnly(el));

/**
 * Groups the flow content of a panel cell into cards:
 * picture -> title (heading or link paragraph) -> description paragraph(s).
 */
function parseCards(cell) {
  const cards = [];
  let card = null;
  const next = () => {
    card = {
      image: null, title: null, body: [], more: null,
    };
    cards.push(card);
  };

  [...cell.children].forEach((el) => {
    if (el.tagName === 'UL' || el.tagName === 'OL') {
      // author used a list: one card per item
      [...el.children].forEach((li) => {
        next();
        [...li.children].forEach((child) => {
          if (isImage(child) && !card.image) card.image = child;
          else if (isTitle(child) && !card.title) card.title = child;
          else card.body.push(child);
        });
      });
      card = null;
      return;
    }
    if (el.tagName === 'PICTURE' || isImage(el)) {
      if (!card || card.image || card.title) next();
      card.image = el;
    } else if (isTitle(el)) {
      if (card && card.title && el.tagName === 'P' && !card.more) {
        card.more = el; // second link paragraph: footer label ("Conoce más")
      } else {
        if (!card || card.title) next();
        card.title = el;
      }
    } else {
      if (!card) next();
      card.body.push(el);
    }
  });
  return cards.filter((c) => c.image || c.title);
}

function buildCard(data) {
  const li = document.createElement('li');
  li.className = 'tabs-vertical-card';
  const link = data.title?.querySelector('a') || data.more?.querySelector('a');
  const root = document.createElement(link ? 'a' : 'div');
  root.className = 'tabs-vertical-card-link';
  if (link) {
    root.href = link.href;
    if (link.target) root.target = link.target;
  }

  const media = document.createElement('div');
  media.className = 'tabs-vertical-card-image';
  const pic = data.image?.tagName === 'PICTURE' ? data.image : data.image?.querySelector('picture, img');
  if (pic) media.append(pic);
  root.append(media);

  const body = document.createElement('div');
  body.className = 'tabs-vertical-card-body';
  if (data.title) {
    const title = document.createElement(/^H[1-6]$/.test(data.title.tagName) ? data.title.tagName : 'h3');
    title.className = 'tabs-vertical-card-title';
    title.textContent = data.title.textContent.trim();
    body.append(title);
  }
  data.body.forEach((el) => {
    // flatten nested links: the whole card is the link
    el.querySelectorAll('a').forEach((a) => a.replaceWith(...a.childNodes));
    el.classList.add('tabs-vertical-card-text');
    body.append(el);
  });
  root.append(body);

  if (link) {
    const more = document.createElement('span');
    more.className = 'tabs-vertical-card-more';
    more.textContent = data.more?.textContent.trim() || 'Conoce más';
    const arrow = document.createElement('span');
    arrow.className = 'tabs-vertical-card-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    more.append(arrow);
    root.append(more);
  }

  li.append(root);
  return li;
}

function buildPanelContent(cell) {
  const cards = parseCards(cell);
  if (!cards.length) {
    const wrap = document.createElement('div');
    wrap.className = 'tabs-vertical-panel-content';
    wrap.append(...cell.childNodes);
    return wrap;
  }
  const list = document.createElement('ul');
  list.className = 'tabs-vertical-cards';
  cards.forEach((c) => list.append(buildCard(c)));
  return list;
}

const filledCells = (row) => [...row.children].filter((c) => c.textContent.trim() || c.querySelector('picture, img, span.icon'));

export default function decorate(block) {
  decorateIconTokens(block);
  instanceId += 1;
  const id = `tabs-vertical-${instanceId}`;
  let rows = [...block.querySelectorAll(':scope > div')];
  if (!rows.length) return;

  // optional title row: a first row with a single filled cell, followed by tab rows
  let titleRow = null;
  if (rows.length > 1 && filledCells(rows[0]).length === 1 && filledCells(rows[1]).length >= 2) {
    [titleRow] = rows;
    rows = rows.slice(1);
  }

  const nav = document.createElement('div');
  nav.className = 'tabs-vertical-nav';
  const tablist = document.createElement('div');
  tablist.className = 'tabs-vertical-list';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-orientation', 'vertical');

  if (titleRow) {
    const title = document.createElement('p');
    title.className = 'tabs-vertical-title';
    title.id = `${id}-title`;
    title.textContent = titleRow.textContent.trim();
    nav.append(title);
    tablist.setAttribute('aria-labelledby', title.id);
    titleRow.remove();
  }
  nav.append(tablist);

  const panels = document.createElement('div');
  panels.className = 'tabs-vertical-panels';

  const tabs = [];
  const panelEls = [];
  rows.forEach((row, idx) => {
    const cells = [...row.children];
    const labelCell = cells[0];
    const contentCell = cells[1] || document.createElement('div');
    if (!labelCell) return;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tabs-vertical-tab';
    tab.id = `${id}-tab-${idx}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${id}-panel-${idx}`);
    const iconSpan = labelCell.querySelector('span.icon');
    if (iconSpan) tab.append(toMaskIcon(iconSpan));
    const label = document.createElement('span');
    label.className = 'tabs-vertical-tab-label';
    label.textContent = labelCell.textContent.trim() || `Tab ${idx + 1}`;
    tab.append(label);
    tablist.append(tab);
    tabs.push(tab);

    const panel = document.createElement('div');
    panel.className = 'tabs-vertical-panel';
    panel.id = `${id}-panel-${idx}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    panel.append(buildPanelContent(contentCell));
    panels.append(panel);
    panelEls.push(panel);
    row.remove();
  });

  if (!tabs.length) return;
  optimizeImages(panels);
  block.replaceChildren(nav, panels);

  function select(index, focus = false) {
    tabs.forEach((t, i) => {
      const on = i === index;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panelEls[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
    if (window.matchMedia('(width < 1024px)').matches) {
      tabs[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
  tablist.addEventListener('keydown', (e) => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    let target = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') target = (current + 1) % tabs.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') target = (current - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = tabs.length - 1;
    if (target === null) return;
    e.preventDefault();
    select(target, true);
  });

  tabs.forEach((t, i) => {
    t.setAttribute('aria-selected', 'false');
    t.tabIndex = -1;
    panelEls[i].hidden = true;
  });
  tabs[0].setAttribute('aria-selected', 'true');
  tabs[0].tabIndex = 0;
  panelEls[0].hidden = false;
}

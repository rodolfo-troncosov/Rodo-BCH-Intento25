import decorateIconTokens from '../../scripts/icon-tokens.js';

const AUTOPLAY_MS = 8000;
let instanceId = 0;

/** Turns a decorated span.icon into a CSS-mask icon so it follows currentColor. */
function toMaskIcon(span, className) {
  const name = [...span.classList].find((c) => c.startsWith('icon-'))?.substring(5);
  const img = span.querySelector('img');
  const codeBase = (window.hlx && window.hlx.codeBasePath) || '';
  const src = img?.getAttribute('src') || (name ? `${codeBase}/icons/${name}.svg` : '');
  const icon = document.createElement('span');
  icon.className = className;
  icon.setAttribute('aria-hidden', 'true');
  if (src) icon.style.setProperty('--tabs-steps-icon', `url("${src}")`);
  span.replaceWith(icon);
  return icon;
}

/** Returns one element per step: list items, or paragraphs as a fallback. */
function getSteps(cell) {
  const list = cell.querySelector('ol, ul');
  if (list) return [...list.children];
  return [...cell.children].filter((el) => el.textContent.trim() || el.querySelector('span.icon, picture'));
}

function buildStep(source, idx, total) {
  const li = document.createElement('li');
  li.className = 'tabs-steps-step';
  if (idx === total - 1) li.classList.add('is-final');

  const tile = document.createElement('div');
  tile.className = 'tabs-steps-tile';
  const iconSpan = source.querySelector('span.icon');
  if (iconSpan) {
    tile.append(toMaskIcon(iconSpan, 'tabs-steps-step-icon'));
  } else {
    const pic = source.querySelector('picture, img');
    if (pic) {
      const wrap = document.createElement('span');
      wrap.className = 'tabs-steps-step-image';
      wrap.append(pic);
      tile.append(wrap);
    }
  }
  const text = document.createElement('p');
  text.className = 'tabs-steps-step-text';
  // keep inline formatting (<br>, <strong>), drop empty wrappers
  const inner = source.querySelector(':scope > p') && source.children.length === 1
    ? source.firstElementChild : source;
  text.append(...inner.childNodes);
  [...text.querySelectorAll('p')].filter((p) => !p.textContent.trim()).forEach((p) => p.remove());
  text.querySelectorAll('p').forEach((p, i) => {
    if (i > 0) p.before(document.createElement('br'));
    p.replaceWith(...p.childNodes);
  });
  tile.append(text);
  li.append(tile);
  return li;
}

export default function decorate(block) {
  decorateIconTokens(block);
  instanceId += 1;
  const id = `tabs-steps-${instanceId}`;
  const rows = [...block.querySelectorAll(':scope > div')].filter((r) => r.children.length);
  if (!rows.length) return;

  const tablist = document.createElement('div');
  tablist.className = 'tabs-steps-list';
  tablist.setAttribute('role', 'tablist');

  const stage = document.createElement('div');
  stage.className = 'tabs-steps-stage';
  const panels = document.createElement('div');
  panels.className = 'tabs-steps-panels';
  stage.append(panels);

  const tabs = [];
  const panelEls = [];
  rows.forEach((row, idx) => {
    const [labelCell, contentCell = document.createElement('div')] = [...row.children];

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tabs-steps-tab';
    tab.id = `${id}-tab-${idx}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${id}-panel-${idx}`);
    const iconSpan = labelCell.querySelector('span.icon');
    if (iconSpan) tab.append(toMaskIcon(iconSpan, 'tabs-steps-tab-icon'));
    const label = document.createElement('span');
    label.className = 'tabs-steps-tab-label';
    label.textContent = labelCell.textContent.trim() || `Tab ${idx + 1}`;
    tab.append(label);
    const progress = document.createElement('span');
    progress.className = 'tabs-steps-progress';
    progress.setAttribute('aria-hidden', 'true');
    tab.append(progress);
    tablist.append(tab);
    tabs.push(tab);

    const panel = document.createElement('div');
    panel.className = 'tabs-steps-panel';
    panel.id = `${id}-panel-${idx}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    const steps = getSteps(contentCell);
    if (steps.length) {
      const ol = document.createElement('ol');
      ol.className = 'tabs-steps-steps';
      steps.forEach((s, i) => ol.append(buildStep(s, i, steps.length)));
      panel.append(ol);
    } else {
      panel.append(...contentCell.childNodes);
    }
    panels.append(panel);
    panelEls.push(panel);
    row.remove();
  });

  block.replaceChildren(tablist, stage);

  let active = 0;
  let timer = null;
  const multi = tabs.length > 1;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let dots = [];

  function select(index, focus = false) {
    active = (index + tabs.length) % tabs.length;
    tabs.forEach((t, i) => {
      const on = i === active;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panelEls[i].hidden = !on;
      // restart the progress animation
      t.classList.remove('is-running');
    });
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === active);
      if (i === active) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    if (focus) tabs[active].focus();
    if (timer) {
      // eslint-disable-next-line no-unused-expressions
      tabs[active].offsetWidth;
      tabs[active].classList.add('is-running');
    }
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    tabs.forEach((t) => t.classList.remove('is-running'));
  }

  function start() {
    stop();
    if (!multi || reduced) return;
    timer = setInterval(() => select(active + 1), AUTOPLAY_MS);
    tabs[active].classList.remove('is-running');
    // eslint-disable-next-line no-unused-expressions
    tabs[active].offsetWidth;
    tabs[active].classList.add('is-running');
  }

  if (multi) {
    block.style.setProperty('--tabs-steps-duration', `${AUTOPLAY_MS}ms`);
    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'tabs-steps-arrow tabs-steps-prev';
    prev.setAttribute('aria-label', 'Anterior');
    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'tabs-steps-arrow tabs-steps-next';
    next.setAttribute('aria-label', 'Siguiente');
    stage.prepend(prev);
    stage.append(next);
    prev.addEventListener('click', () => { select(active - 1); start(); });
    next.addEventListener('click', () => { select(active + 1); start(); });

    const indicators = document.createElement('div');
    indicators.className = 'tabs-steps-indicators';
    dots = tabs.map((t, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'tabs-steps-indicator';
      dot.setAttribute('aria-controls', panelEls[i].id);
      dot.setAttribute('aria-label', t.textContent.trim());
      dot.addEventListener('click', () => { select(i); start(); });
      indicators.append(dot);
      return dot;
    });
    block.append(indicators);
  } else {
    block.classList.add('is-single');
  }

  tabs.forEach((tab, i) => tab.addEventListener('click', () => { select(i); start(); }));
  tablist.addEventListener('keydown', (e) => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    let target = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = current + 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = current - 1;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = tabs.length - 1;
    if (target === null) return;
    e.preventDefault();
    select(target, true);
  });

  block.addEventListener('mouseenter', stop);
  block.addEventListener('mouseleave', start);
  block.addEventListener('focusin', stop);
  block.addEventListener('focusout', (e) => { if (!block.contains(e.relatedTarget)) start(); });

  select(0);
  start();
}

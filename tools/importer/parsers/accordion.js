/* eslint-disable */
/* global WebImporter */
/**
 * Parser: accordion
 * Source: /personas/la-liga FAQ (section.faqs-container .accordion-list), one <details> per item.
 * Library convention (Accordion, 2 columns): one row per item: [question text | answer content]
 * Answer: clean paragraphs, runs of "- item" paragraphs become a <ul>, real lists kept, simple
 * tables rebuilt without classes/styles (thead/tbody/tr/th/td, inline <strong> kept).
 */
const clean = (s) => (s || '').replace(/[​ ]/g, ' ').replace(/\s+/g, ' ').trim();
const DASH = /^\s*[-–•]\s*/;

function appendInline(src, target, document) {
  [...src.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      const t = n.textContent.replace(/[​ ]/g, ' ').replace(/\s+/g, ' ');
      if (t) target.append(t);
      return;
    }
    if (n.nodeType !== 1) return;
    const tag = n.tagName.toUpperCase();
    if (['SVG', 'SCRIPT', 'STYLE', 'BUTTON'].includes(tag)) return;
    if (tag === 'BR') { target.append(document.createElement('br')); return; }
    let wrap = null;
    if (tag === 'STRONG' || tag === 'B') wrap = document.createElement('strong');
    else if (tag === 'EM' || tag === 'I') wrap = document.createElement('em');
    else if (tag === 'A' && n.getAttribute('href')) {
      wrap = document.createElement('a');
      wrap.href = n.getAttribute('href');
    }
    if (!wrap) { appendInline(n, target, document); return; }
    if (!clean(n.textContent)) { target.append(' '); return; }
    appendInline(n, wrap, document);
    target.append(wrap);
  });
}

function tidy(el) {
  el.innerHTML = el.innerHTML
    .replace(/\s*<br>\s*/g, '<br>')
    .replace(/<(strong|em|a)((?:\s[^>]*)?)>\s+/g, ' <$1$2>')
    .replace(/\s+<\/(strong|em|a)>/g, '</$1> ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^\s+|\s+$/g, '')
    .replace(/^(<br>)+|(<br>)+$/g, '');
  return el;
}

function inlineEl(tagName, src, document) {
  const el = document.createElement(tagName);
  appendInline(src, el, document);
  return tidy(el);
}

function buildTable(src, document) {
  const table = document.createElement('table');
  const addRows = (rows, parent) => {
    rows.forEach((tr) => {
      const row = document.createElement('tr');
      [...tr.children].forEach((c) => {
        if (!/^T[HD]$/.test(c.tagName)) return;
        row.append(inlineEl(c.tagName.toLowerCase(), c, document));
      });
      if (row.children.length) parent.append(row);
    });
  };
  const thead = src.querySelector('thead');
  if (thead) {
    const h = document.createElement('thead');
    addRows([...thead.querySelectorAll('tr')], h);
    table.append(h);
  }
  const body = document.createElement('tbody');
  addRows([...src.querySelectorAll('tr')].filter((tr) => !tr.closest('thead')), body);
  table.append(body);
  return table;
}

function buildList(src, document) {
  const list = document.createElement(src.tagName.toLowerCase());
  [...src.children].forEach((li) => {
    if (li.tagName !== 'LI' || !clean(li.textContent)) return;
    list.append(inlineEl('li', li, document));
  });
  return list;
}

// answer blocks in document order: paragraphs, lists, tables (wrappers are descended into)
function answerBlocks(container, document, out = []) {
  [...container.children].forEach((child) => {
    const tag = child.tagName;
    if (tag === 'TABLE') { out.push(buildTable(child, document)); return; }
    if (tag === 'UL' || tag === 'OL') {
      const list = buildList(child, document);
      if (list.children.length) out.push(list);
      return;
    }
    if (tag === 'P' || !child.querySelector('p, div, table, ul, ol')) {
      if (!clean(child.textContent)) return;
      out.push(inlineEl('p', child, document));
      return;
    }
    answerBlocks(child, document, out);
  });
  return out;
}

// runs of "- item" paragraphs -> <ul>
function dashLists(blocks, document) {
  const out = [];
  let list = null;
  blocks.forEach((el) => {
    if (el.tagName === 'P' && DASH.test(el.textContent)) {
      if (!list) {
        list = document.createElement('ul');
        out.push(list);
      }
      const li = document.createElement('li');
      li.innerHTML = el.innerHTML;
      const walker = document.createTreeWalker(li, 4);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.textContent.trim()) {
          node.textContent = node.textContent.replace(DASH, '');
          break;
        }
        node.textContent = '';
      }
      tidy(li);
      list.append(li);
    } else {
      list = null;
      out.push(el);
    }
  });
  return out;
}

export default function parse(element, { document }) {
  const cells = [];
  const items = element.querySelectorAll('details').length
    ? [...element.querySelectorAll('details')]
    : [...element.children];

  items.forEach((item) => {
    const summary = item.querySelector('summary');
    const question = clean(summary ? summary.textContent : '');
    if (!question) return;

    const answerSrc = item.querySelector('.content')
      || [...item.children].find((c) => c !== summary);
    const answer = answerSrc ? dashLists(answerBlocks(answerSrc, document), document) : [];

    cells.push([question, answer]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion', cells });
  element.replaceWith(block);
}

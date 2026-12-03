/*
 * Accordion Block
 * Recreate an accordion
 * https://www.hlx.live/developer/block-collection/accordion
 */

const DASH_LINE = /^\s*[-–•]\s+/;

/**
 * Turns runs of paragraphs authored as "- item" lines into an unordered list.
 * @param {Element} body
 */
function dashLinesToList(body) {
  let list = null;
  [...body.children].forEach((el) => {
    if (el.tagName === 'P' && DASH_LINE.test(el.textContent)) {
      if (!list) {
        list = document.createElement('ul');
        el.before(list);
      }
      const li = document.createElement('li');
      // strip the leading dash from the first text node only, keeping inline markup
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.textContent.trim()) {
          node.textContent = node.textContent.replace(DASH_LINE, '');
          break;
        }
      }
      li.append(...el.childNodes);
      list.append(li);
      el.remove();
    } else {
      list = null;
    }
  });
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length || !row.textContent.trim()) {
      row.remove();
      return;
    }
    const [label, ...rest] = cells;

    const summary = document.createElement('summary');
    summary.className = 'accordion-item-label';
    // unwrap a single paragraph so the summary holds inline content
    const only = label.children.length === 1 && label.firstElementChild.tagName === 'P'
      ? label.firstElementChild
      : label;
    summary.append(...only.childNodes);

    const body = document.createElement('div');
    body.className = 'accordion-item-body';
    rest.forEach((cell) => body.append(...cell.childNodes));
    if (!body.querySelector('p, ul, ol, table, h1, h2, h3, h4, h5, h6, picture') && body.textContent.trim()) {
      const p = document.createElement('p');
      p.append(...body.childNodes);
      body.append(p);
    }
    dashLinesToList(body);
    body.querySelectorAll('table').forEach((table) => {
      const wrap = document.createElement('div');
      wrap.className = 'accordion-table';
      table.before(wrap);
      wrap.append(table);
    });

    const details = document.createElement('details');
    details.className = 'accordion-item';
    details.append(summary, body);
    row.replaceWith(details);
  });
}

import { decorateIcons } from './aem.js';

const TOKEN = /:([a-z0-9][a-z0-9-]*):/gi;

/**
 * Turns authored icon tokens (":icon-name:") left as plain text into EDS icon spans
 * (span.icon.icon-<name> > img). Published DA content already arrives as spans;
 * this covers raw .plain.html previews and pasted tokens.
 * @param {Element} root Element to scan
 */
export default function decorateIconTokens(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    TOKEN.lastIndex = 0;
    if (TOKEN.test(walker.currentNode.textContent)) nodes.push(walker.currentNode);
  }
  nodes.forEach((node) => {
    const frag = document.createDocumentFragment();
    let last = 0;
    const text = node.textContent;
    text.replace(TOKEN, (match, name, offset) => {
      if (offset > last) frag.append(text.slice(last, offset));
      const span = document.createElement('span');
      span.className = `icon icon-${name.toLowerCase()}`;
      frag.append(span);
      last = offset + match.length;
      return match;
    });
    if (last < text.length) frag.append(text.slice(last));
    node.replaceWith(frag);
  });
  decorateIcons(root);
}

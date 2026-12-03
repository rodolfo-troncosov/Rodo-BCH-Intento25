import decorateIconTokens from '../../scripts/icon-tokens.js';

function iconImg(name) {
  const codeBase = (window.hlx && window.hlx.codeBasePath) || '';
  const span = document.createElement('span');
  span.className = `icon icon-${name}`;
  const img = document.createElement('img');
  img.src = `${codeBase}/icons/${name}.svg`;
  img.alt = '';
  img.loading = 'lazy';
  img.width = 24;
  img.height = 24;
  span.append(img);
  return span;
}

export default function decorate(block) {
  decorateIconTokens(block);
  const ul = document.createElement('ul');
  [...block.querySelectorAll(':scope > div')].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;
    const link = row.querySelector('a[href]');
    const iconCell = cells.find((c) => c.querySelector('span.icon, picture, img') && !c.textContent.trim());
    const textCells = cells.filter((c) => c !== iconCell);
    const title = (link?.textContent || textCells.map((c) => c.textContent).join(' ')).trim();
    if (!title && !link) return;

    const li = document.createElement('li');
    li.className = 'cards-document-card';
    const card = document.createElement(link ? 'a' : 'div');
    card.className = 'cards-document-link';
    if (link) {
      card.href = link.href;
      if (link.target) card.target = link.target;
      if (link.title && link.title !== link.textContent) card.title = link.title;
    }

    const icon = document.createElement('span');
    icon.className = 'cards-document-icon';
    icon.setAttribute('aria-hidden', 'true');
    const iconEl = iconCell?.querySelector('span.icon, picture, img');
    icon.append(iconEl || iconImg('pdf'));

    const label = document.createElement('span');
    label.className = 'cards-document-title';
    label.textContent = title;

    const download = document.createElement('span');
    download.className = 'cards-document-download';
    download.setAttribute('aria-hidden', 'true');
    download.append(iconImg('download'));

    card.append(icon, label, download);
    li.append(card);
    ul.append(li);
  });
  block.replaceChildren(ul);
}

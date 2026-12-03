import decorateIconTokens from '../../scripts/icon-tokens.js';

const isLinkOnly = (el) => {
  const links = [...el.querySelectorAll('a')];
  return links.length > 0
    && el.textContent.trim() === links.map((a) => a.textContent).join('').trim();
};

export default function decorate(block) {
  decorateIconTokens(block);
  const ul = document.createElement('ul');
  [...block.querySelectorAll(':scope > div')].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length) return;
    const li = document.createElement('li');
    li.className = 'cards-contact-card';

    // icon: a cell with only an icon/image, or the first icon found in the row
    const iconCell = cells.find((c) => c.querySelector('span.icon, picture, img') && !c.textContent.trim());
    const iconEl = iconCell?.querySelector('span.icon, picture, img') || row.querySelector('span.icon');
    if (iconEl) {
      const icon = document.createElement('div');
      icon.className = 'cards-contact-icon';
      icon.append(iconEl);
      li.append(icon);
    }

    const body = document.createElement('div');
    body.className = 'cards-contact-body';
    // before the first link paragraph: label(s); link paragraph: value; after: notes (hours)
    let seenValue = false;
    cells.filter((c) => c !== iconCell).forEach((cell) => {
      [...cell.children].forEach((el) => {
        if (!el.textContent.trim()) return;
        if (isLinkOnly(el)) {
          seenValue = true;
          el.className = 'cards-contact-value';
          el.querySelectorAll('a').forEach((a) => a.removeAttribute('class'));
        } else {
          el.classList.add(seenValue ? 'cards-contact-note' : 'cards-contact-label');
        }
        body.append(el);
      });
    });
    li.append(body);
    ul.append(li);
  });
  block.replaceChildren(ul);
}

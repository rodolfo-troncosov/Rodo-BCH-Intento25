const NUMBER = /^\d{1,3}\.?$/;

const isLinkOnly = (p) => {
  const link = p.querySelector('a');
  return !!link && p.textContent.trim() === link.textContent.trim();
};
const isStrongOnly = (p) => {
  const strong = p.querySelector('strong, b');
  return !!strong && strong.textContent.trim() === p.textContent.trim();
};

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row, idx) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('img'));
    if (!cells.length) return;

    // number: a short numeric-only cell; when authors omit it, number the step by position
    const numberCell = cells.find((c) => NUMBER.test(c.textContent.trim()));
    const number = numberCell
      ? numberCell.textContent.trim().replace(/\.$/, '')
      : String(idx + 1).padStart(2, '0');

    const content = document.createElement('div');
    cells.filter((c) => c !== numberCell).forEach((c) => content.append(...c.childNodes));
    if (!content.querySelector('p, h1, h2, h3, h4, h5, h6, ul, ol') && content.textContent.trim()) {
      const p = document.createElement('p');
      p.append(...content.childNodes);
      content.append(p);
    }

    const children = [...content.children];
    const title = children.find((el) => /^H[1-6]$/.test(el.tagName))
      || children.find((el) => el.tagName === 'P' && isStrongOnly(el));
    const ctas = children.filter((el) => el.tagName === 'P' && el !== title && isLinkOnly(el));

    const li = document.createElement('li');
    li.className = 'cards-numbered-card';

    const header = document.createElement('div');
    header.className = 'cards-numbered-header';
    const num = document.createElement('span');
    num.className = 'cards-numbered-number';
    num.textContent = number;
    header.append(num);
    if (title) {
      title.classList.add('cards-numbered-title');
      header.append(title);
    }
    li.append(header);

    const body = document.createElement('div');
    body.className = 'cards-numbered-body';
    children.filter((el) => el !== title && !ctas.includes(el)).forEach((el) => body.append(el));
    if (body.children.length) li.append(body);

    if (ctas.length) {
      const footer = document.createElement('div');
      footer.className = 'cards-numbered-cta';
      ctas.forEach((p) => {
        p.querySelector('a').classList.add('cards-numbered-link');
        footer.append(p);
      });
      li.append(footer);
    }

    ul.append(li);
  });
  block.replaceChildren(ul);
}

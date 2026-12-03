/**
 * cards-stat-footer: text cards whose last cell renders as a colored footer band
 * holding a stat ("Acumulas" + <strong>N opciones</strong>, optional note).
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const cells = [...row.children].filter((c) => c.textContent.trim() || c.querySelector('img'));
    if (!cells.length) return;

    const li = document.createElement('li');
    li.className = 'cards-stat-footer-card';

    // with one cell there is no footer band; with 2+ the last cell is the band
    const bandCell = cells.length > 1 ? cells[cells.length - 1] : null;
    const bodyCells = bandCell ? cells.slice(0, -1) : cells;

    const body = document.createElement('div');
    body.className = 'cards-stat-footer-body';
    bodyCells.forEach((cell) => body.append(...cell.childNodes));
    const title = body.querySelector('h1, h2, h3, h4, h5, h6')
      || [...body.querySelectorAll('p')].find((p) => p.textContent.trim());
    if (title) title.classList.add('cards-stat-footer-title');
    li.append(body);

    if (bandCell) {
      const band = document.createElement('div');
      band.className = 'cards-stat-footer-band';
      band.append(...bandCell.childNodes);
      band.querySelectorAll('strong, b').forEach((s) => s.classList.add('cards-stat-footer-value'));
      // paragraphs after the one holding the stat are the small note
      const paragraphs = [...band.querySelectorAll('p')].filter((p) => p.textContent.trim());
      const statIdx = paragraphs.findIndex((p) => p.querySelector('.cards-stat-footer-value'));
      paragraphs.forEach((p, i) => {
        if (i === Math.max(statIdx, 0)) p.classList.add('cards-stat-footer-stat');
        else if (i > statIdx) p.classList.add('cards-stat-footer-note');
      });
      li.append(band);
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
}

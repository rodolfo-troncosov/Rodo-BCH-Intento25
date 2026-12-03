import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * Re-renders a picture through createOptimizedPicture when it is same-origin and not an SVG.
 * @param {HTMLPictureElement} picture
 * @param {boolean} eager
 * @param {Array} breakpoints
 */
function optimizePicture(picture, eager, breakpoints) {
  const img = picture.querySelector('img');
  if (!img || !img.src) return;
  const url = new URL(img.src, window.location.href);
  if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) {
    if (eager) img.loading = 'eager';
    return;
  }
  const optimized = createOptimizedPicture(img.src, img.alt, eager, breakpoints);
  if (img.width) optimized.querySelector('img').width = img.width;
  if (img.height) optimized.querySelector('img').height = img.height;
  picture.replaceWith(optimized);
}

const hasText = (el) => el.textContent.trim().length > 0;
const isMediaOnly = (el) => !!el.querySelector('picture, img') && !hasText(el);

export default function decorate(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  if (!cells.length) return;

  // background: the first media-only cell of the first row (row 1 is the background photo)
  const firstRowCells = [...(block.firstElementChild?.children || [])];
  const bgCell = firstRowCells.length === 1 && isMediaOnly(firstRowCells[0])
    ? firstRowCells[0]
    : null;

  // content: the first cell that carries text; media: any other media-only cell
  const contentCell = cells.find((c) => c !== bgCell && hasText(c));
  const mediaCells = cells.filter((c) => c !== bgCell && c !== contentCell && isMediaOnly(c));

  const bg = document.createElement('div');
  bg.className = 'hero-split-bg';
  const bgPicture = bgCell?.querySelector('picture') || bgCell?.querySelector('img');
  if (bgPicture) bg.append(bgPicture);

  const inner = document.createElement('div');
  inner.className = 'hero-split-inner';

  if (contentCell) {
    const content = document.createElement('div');
    content.className = 'hero-split-content';
    content.append(...contentCell.childNodes);
    // a paragraph holding only a link is the CTA
    content.querySelectorAll('p').forEach((p) => {
      const link = p.querySelector('a');
      if (link && p.textContent.trim() === link.textContent.trim()) {
        p.classList.add('hero-split-cta');
        link.classList.add('hero-split-button');
      }
    });
    inner.append(content);
  }

  if (mediaCells.length) {
    const media = document.createElement('div');
    media.className = 'hero-split-media';
    mediaCells.forEach((cell) => {
      const pic = cell.querySelector('picture') || cell.querySelector('img');
      if (pic) media.append(pic);
    });
    inner.append(media);
  }

  block.replaceChildren(...[bg, inner].filter((el) => el.children.length));
  if (!bgPicture) block.classList.add('hero-split-no-bg');

  const bgPic = bg.querySelector('picture');
  if (bgPic) optimizePicture(bgPic, true, [{ media: '(width >= 900px)', width: '2000' }, { width: '900' }]);
  inner.querySelectorAll('.hero-split-media picture').forEach((pic) => {
    optimizePicture(pic, true, [{ media: '(width >= 900px)', width: '1000' }, { width: '750' }]);
  });
}

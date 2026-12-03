import { loadFragment } from '../fragment/fragment.js';
import {
  buildBlock, decorateBlock, loadBlock, loadCSS,
} from '../../scripts/aem.js';

/*
  Adapted from the AEM Block Collection modal
  (https://github.com/adobe/aem-block-collection/tree/main/blocks/modal).
  This is not a traditional block, so there is no decorate function.
  Instead, links to a /modals/ path are automatically transformed into a modal
  (see autolinkModals in scripts/scripts.js).
  Other blocks can also use the createModal() and openModal() functions.
*/

/**
 * Local preview serves content under /content (aem up --html-folder content):
 * resolve site paths there when the current page is a local /content page.
 * @param {string} path Site-relative fragment path
 * @returns {string}
 */
function resolveFragmentPath(path) {
  const local = window.location.pathname.startsWith('/content/');
  return local && !path.startsWith('/content/') ? `/content${path}` : path;
}

export async function createModal(contentNodes) {
  await loadCSS(`${window.hlx.codeBasePath}/blocks/modal/modal.css`);
  const dialog = document.createElement('dialog');
  const dialogContent = document.createElement('div');
  dialogContent.classList.add('modal-content');
  dialogContent.append(...contentNodes);
  dialog.append(dialogContent);

  const closeButton = document.createElement('button');
  closeButton.classList.add('close-button');
  closeButton.setAttribute('aria-label', 'Cerrar');
  closeButton.type = 'button';
  closeButton.innerHTML = '<span class="icon icon-close"></span>';
  closeButton.addEventListener('click', () => dialog.close());
  dialog.prepend(closeButton);

  const block = buildBlock('modal', '');
  document.querySelector('main').append(block);
  decorateBlock(block);
  await loadBlock(block);

  // close on click outside the dialog
  dialog.addEventListener('click', (e) => {
    const {
      left, right, top, bottom,
    } = dialog.getBoundingClientRect();
    const { clientX, clientY } = e;
    // keyboard-triggered clicks (e.g. Enter on a submit button) report 0,0
    if (clientX === 0 && clientY === 0) return;
    if (clientX < left || clientX > right || clientY < top || clientY > bottom) {
      dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    block.remove();
  });

  block.innerHTML = '';
  block.append(dialog);

  return {
    block,
    showModal: () => {
      dialog.showModal();
      // reset scroll position
      setTimeout(() => { dialogContent.scrollTop = 0; }, 0);
      document.body.classList.add('modal-open');
    },
  };
}

export async function openModal(fragmentUrl) {
  const path = fragmentUrl.startsWith('http')
    ? new URL(fragmentUrl, window.location).pathname
    : fragmentUrl;

  const fragment = await loadFragment(resolveFragmentPath(path));
  if (!fragment) {
    // fragment missing: fall back to navigating to the page
    window.location.href = fragmentUrl;
    return;
  }
  const { block, showModal } = await createModal(fragment.childNodes);
  // name the modal after its fragment (e.g. .modal.inscripcion-la-liga) for styling
  const name = path.split('/').filter(Boolean).pop();
  if (name) block.classList.add(name.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
  showModal();
}

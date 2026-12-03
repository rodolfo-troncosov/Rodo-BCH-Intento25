/* eslint-disable */
/* global WebImporter */

/**
 * Banco de Chile /personas/la-liga cleanup transformer.
 * Runs after bancochile-cleanup.js (generic chrome removal) in import-la-liga.js.
 */

// Every "Inscríbete" CTA opens the registration form. On EDS it links to the form
// fragment, which the modal autoblock (scripts/scripts.js) opens as a dialog.
const FORM_URL = 'https://sitiospublicos.bancochile.cl/personas/modals/inscripcion-la-liga';

// icomoon glyph class -> /icons/<name>.svg (authored as :name:)
const ICONS = {
  'icos-plane-take-off': 'plane-take-off',
  'icos-building-1': 'building-1',
};

// Source pages that are migrated (plus the form fragment): link to them site-relative.
const MIGRATED = /^https?:\/\/sitiospublicos\.bancochile\.cl(\/personas(?:\/seguros|\/la-liga|\/modals\/inscripcion-la-liga)?)\/?([?#].*)?$/;

export default function transform(hookName, element, payload) {
  const doc = element.ownerDocument;

  if (hookName === 'preprocess') {
    // Icon-font glyphs are empty spans the importer drops: stash the icon name on the
    // glyph's parent tile. The ball tile draws its icon as an inline <svg>.
    element.querySelectorAll('span[class*="icos-"]').forEach((span) => {
      const cls = [...span.classList].find((c) => ICONS[c]);
      if (cls && span.parentElement && !span.parentElement.hasAttribute('data-excat-icon')) {
        span.parentElement.setAttribute('data-excat-icon', ICONS[cls]);
      }
    });
    const prize = element.querySelectorAll('main.modyo-widget > section')[2];
    if (prize) {
      prize.querySelectorAll('div.grid > div').forEach((tile) => {
        if (!tile.hasAttribute('data-excat-icon') && tile.querySelector('svg')) {
          tile.setAttribute('data-excat-icon', 'soccer-ball');
        }
      });
    }

    // Registration CTAs are <button @click="openModal('form')">; buttons are not
    // content, so turn them into links to the form fragment. Keep the text on a
    // data attribute too, in case the importer drops the link.
    element.querySelectorAll('button').forEach((button) => {
      const action = button.getAttribute('@click') || '';
      if (!/openModal\('form'\)/.test(action) || button.closest('[role="dialog"]')) return;
      const text = button.textContent.replace(/\s+/g, ' ').trim();
      const a = doc.createElement('a');
      a.href = FORM_URL;
      a.textContent = text;
      if (button.id) a.id = button.id;
      a.setAttribute('data-excat-cta', text);
      button.replaceWith(a);
    });
    return;
  }

  if (hookName === 'beforeTransform') {
    WebImporter.DOMUtils.remove(element, [
      // registration / confirmation / receipt modals (the form is a separate fragment)
      '.w-hazte-cliente-modal',
      // hidden Modyo form widget the registration modal posts through
      '.modyo-form',
      // swiper chrome
      '.w-laliga-partidos__nav',
      '.swiper-pagination',
      '.seguros-prev-slide',
      '.seguros-next-slide',
    ]);

    // "Participa y gana": the background is a decorative texture, applied by the
    // `dark` section style in CSS, not authored content. (The hero keeps its
    // inline background: the hero-split parser reads it.)
    const steps = element.querySelectorAll('main.modyo-widget > section')[5];
    if (steps) steps.removeAttribute('style');

    // Sponsor lockup: the source ships a mobile and a desktop image; keep the desktop one.
    element.querySelectorAll('main.modyo-widget > section .sponsor img').forEach((img, i, all) => {
      if (all.length > 1 && !img.classList.contains('md:block')) img.remove();
    });

    // CTA pills: solid "Inscríbete" buttons -> primary (<strong>), HAZTE CLIENTE outline -> secondary (<em>).
    element.querySelectorAll('a[data-excat-cta]').forEach((a) => {
      if (a.closest('.w-laliga-partidos, .slider-seguros, main.modyo-widget > section:nth-of-type(6) div.grid')) return;
      if (a.closest('strong')) return;
      const strong = doc.createElement('strong');
      a.replaceWith(strong);
      strong.append(a);
    });
    const hazte = element.querySelector('#ppp_landing-link-hazte-cliente');
    if (hazte && !hazte.closest('em')) {
      const em = doc.createElement('em');
      hazte.replaceWith(em);
      em.append(hazte);
    }
  }

  if (hookName === 'afterTransform') {
    const base = (payload && payload.params && payload.params.originalURL) || 'https://sitiospublicos.bancochile.cl/personas/la-liga';
    element.querySelectorAll('a[href]').forEach((a) => {
      let href = a.getAttribute('href');
      if (!/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(href)) {
        try { href = new URL(href, base).href; } catch (e) { /* keep as is */ }
      }
      const m = href.match(MIGRATED);
      a.setAttribute('href', m ? `${m[1]}${m[2] || ''}` : href);
    });
  }
}

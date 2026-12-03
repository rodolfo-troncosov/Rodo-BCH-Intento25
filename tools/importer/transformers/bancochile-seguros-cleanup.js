/* eslint-disable */
/* global WebImporter */

/**
 * Banco de Chile /personas/seguros cleanup transformer.
 * Runs after bancochile-cleanup.js (generic chrome removal) in import-seguros.js.
 */

// icomoon glyph class -> /icons/<name>.svg (authored as :name:)
const ICONS = {
  'icos-mi-banco': 'mi-banco',
  'icos-mi-seguro': 'mi-seguro',
  'icos-Earth-3': 'earth',
  'icos-sitio-web': 'sitio-web',
  'icos-paraguas': 'paraguas',
  'icos-Task-List-Edit': 'task-list-edit',
  'icos-check': 'check',
  'icos-telefono-3': 'telefono',
  'icos-smartphone-4': 'smartphone',
  'icos-Pin-1': 'pin',
  'icos-pdf-2': 'pdf',
};

// Source pages that are (or will be) migrated: link to them site-relative.
const MIGRATED = /^https?:\/\/sitiospublicos\.bancochile\.cl(\/personas(?:\/seguros|\/la-liga)?)\/?([?#].*)?$/;

export default function transform(hookName, element, payload) {
  if (hookName === 'preprocess') {
    // Icon-font glyphs are empty <i> elements the importer drops: stash the icon
    // name on the glyph's parent for the parsers.
    element.querySelectorAll('i[class*="icos-"]').forEach((i) => {
      const cls = [...i.classList].find((c) => ICONS[c]);
      if (cls && i.parentElement && !i.parentElement.hasAttribute('data-excat-icon')) {
        i.parentElement.setAttribute('data-excat-icon', ICONS[cls]);
      }
    });

    // Category tabs: the radio inputs carry the tab keys; stash them on the list items.
    element.querySelectorAll('#catalogoSeguros ul li').forEach((li) => {
      const input = li.querySelector('input[value]');
      const label = li.querySelector('label');
      if (input) li.setAttribute('data-excat-tab', input.getAttribute('value'));
      if (label) li.setAttribute('data-excat-tab-label', label.textContent.replace(/\s+/g, ' ').trim());
    });
    return;
  }

  if (hookName === 'beforeTransform') {
    WebImporter.DOMUtils.remove(element, [
      // hidden-by-inline-style hero CTA on the La Liga slide
      '#ppp_landing-link-slider-homela-liga',
      // hidden "Descarga ahora app Mi Seguro" band inside the steps section
      'section.bg-brand-background > div.container.mx-auto.hidden',
      // mobile duplicate of the Normativas grid
      '#bch-seguros-home-23-10 > section.container div.lg\\:hidden',
      // empty Qualtrics / survey containers
      '[id^="QSIFeedback"]',
      '[class*="QSI"]',
    ]);

    // Section headings set in bold on the source (e.g. "Contacto"): author the bold as <strong>
    element.querySelectorAll('#bch-seguros-home-23-10 h2.font-700').forEach((h2) => {
      if (h2.querySelector('strong, b') || !h2.textContent.trim()) return;
      const strong = element.ownerDocument.createElement('strong');
      while (h2.firstChild) strong.append(h2.firstChild);
      h2.append(strong);
    });

    // "Ir a preguntas frecuentes" is an outline pill on the source: author it as a secondary button
    const faq = element.querySelector('#ppp_landing-link-preguntas-frecuentes');
    if (faq && !faq.closest('em')) {
      const em = element.ownerDocument.createElement('em');
      faq.replaceWith(em);
      em.append(faq);
    }
  }

  if (hookName === 'afterTransform') {
    const base = (payload && payload.params && payload.params.originalURL) || 'https://sitiospublicos.bancochile.cl/personas/seguros';
    element.querySelectorAll('a[href]').forEach((a) => {
      let href = a.getAttribute('href');
      // Source-relative links (e.g. "../personas/centro-de-ayuda") resolve against the source page.
      if (!/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(href)) {
        try { href = new URL(href, base).href; } catch (e) { /* keep as is */ }
      }
      const m = href.match(MIGRATED);
      a.setAttribute('href', m ? `${m[1]}${m[2] || ''}` : href);
    });
  }
}

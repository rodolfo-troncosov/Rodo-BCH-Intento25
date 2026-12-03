/* eslint-disable */
/* global WebImporter */

/**
 * Banco de Chile (Modyo) cleanup transformer.
 * Removes non-authorable site chrome and widgets.
 */
export default function transform(hookName, element, payload) {
  if (hookName === 'preprocess') {
    // Hero slider: the importer keeps only the first thumbnail pill, so copy every
    // pill's label and sub-label onto its slide for the carousel-hero-pills parser.
    const slides = [...element.querySelectorAll('#bch-custom-slider .slide__body')];
    const pills = [...element.querySelectorAll('#bch-custom-slider .pill__slide')];
    pills.forEach((pill, i) => {
      const slide = slides[i];
      if (!slide) return;
      const label = pill.querySelector('.pill__content h3');
      const sub = pill.querySelector('.pill__content h4');
      if (label) slide.setAttribute('data-excat-pill-label', label.textContent.replace(/\s+/g, ' ').trim());
      if (sub) slide.setAttribute('data-excat-pill-sub', sub.textContent.replace(/\s+/g, ' ').trim());
    });

    // Product promo banners: the importer also drops their CTA links, so copy each
    // CTA onto its banner's eyebrow for the cards-promo-banner parser.
    const promo = element.querySelector('#productos > div.flex-col > div:nth-child(1)');
    if (promo) {
      const eyebrows = [...promo.querySelectorAll('p.uppercase')];
      const ctas = [...promo.querySelectorAll('a.rounded-full[href]')].filter((a) => a.textContent.trim());
      ctas.forEach((cta, i) => {
        const eyebrow = eyebrows[i];
        if (!eyebrow) return;
        eyebrow.setAttribute('data-excat-cta-href', cta.getAttribute('href'));
        eyebrow.setAttribute('data-excat-cta-text', cta.textContent.replace(/\s+/g, ' ').trim());
      });
    }
    return;
  }

  if (hookName === 'beforeTransform') {
    // Global chrome, empty site alert, cookie/consent and modal overlays
    WebImporter.DOMUtils.remove(element, [
      '#m-header',
      '#footer',
      '#m-footer',
      '#modyo-site-alert-wrapper',
      'header',
      'footer',
      'nav',
      '[id*="cookie"]',
      '[class*="cookie"]',
      '[role="dialog"]',
      '.modal',
    ]);

    // Empty contingency message band (no text, empty link) at top of main
    const contingency = element.querySelector('#ppp_landing-link-mensaje-contingencia');
    if (contingency) {
      const band = contingency.closest('section') || contingency.closest('.bg-primary-background');
      const text = band ? band.textContent.replace(contingency.textContent, '').trim() : '';
      if (band && !text) band.remove();
    }

    // "Categorías" label: the source has a mobile and a desktop copy; keep the desktop one
    element.querySelectorAll('.categorias > p.uppercase > span.lg\\:hidden').forEach((el) => el.remove());

    // "Conoce más beneficios" is a solid pill button on the source: author it as a primary button
    element.querySelectorAll('#beneficiosHome_otrosBeneficios > div.container.text-center > a').forEach((a) => {
      if (a.closest('strong')) return;
      const strong = element.ownerDocument.createElement('strong');
      a.replaceWith(strong);
      strong.append(a);
    });

    // Hidden feature-flag widget and other hidden-only elements
    element.querySelectorAll('[hidden], [aria-hidden="true"][style*="display: none"], [style*="display:none"], [style*="display: none"]').forEach((el) => {
      if (!el.querySelector('img, picture')) el.remove();
    });
  }

  if (hookName === 'afterTransform') {
    WebImporter.DOMUtils.remove(element, [
      'script',
      'style',
      'noscript',
      'iframe',
      'link',
      'svg',
    ]);

    // Empty spacer divs between bands
    element.querySelectorAll('div.w-full.py-4').forEach((el) => {
      if (!el.textContent.trim() && !el.querySelector('img, picture, a')) el.remove();
    });

    // Tracking / inline handler attributes. Keep data-excat-* markers: the
    // sections transformer runs after this one and needs them.
    element.querySelectorAll('*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (/^(on|data-)/.test(attr.name) && !attr.name.startsWith('data-excat-')) el.removeAttribute(attr.name);
      });
    });
  }
}

/* eslint-disable */
/* global WebImporter */

import heroSplitParser from './parsers/hero-split.js';
import carouselMatchesParser from './parsers/carousel-matches.js';
import cardsIconTilesPrizeParser from './parsers/cards-icon-tiles-prize.js';
import cardsStatFooterParser from './parsers/cards-stat-footer.js';
import cardsBadgeImageParser from './parsers/cards-badge-image.js';
import cardsNumberedParser from './parsers/cards-numbered.js';
import accordionParser from './parsers/accordion.js';
import cleanupTransformer from './transformers/bancochile-cleanup.js';
import laligaCleanupTransformer from './transformers/bancochile-laliga-cleanup.js';
import sectionsTransformer from './transformers/bancochile-sections.js';

const PAGE_TEMPLATE = {
  "name": "la-liga",
  "urls": [
    "https://sitiospublicos.bancochile.cl/personas/la-liga"
  ],
  "description": "LALIGA campaign landing page with registration form",
  "blocks": [
    {
      "name": "hero-split",
      "instances": [
        "main.modyo-widget > section:nth-of-type(1)"
      ]
    },
    {
      "name": "carousel-matches",
      "instances": [
        ".w-laliga-partidos"
      ]
    },
    {
      "name": "cards-icon-tiles",
      "instances": [
        "main.modyo-widget > section:nth-of-type(3) div.grid"
      ]
    },
    {
      "name": "cards-stat-footer",
      "instances": [
        "main.modyo-widget > section:nth-of-type(4) > div.grid"
      ]
    },
    {
      "name": "cards-badge-image",
      "instances": [
        "#seguros .slider-seguros"
      ]
    },
    {
      "name": "cards-numbered",
      "instances": [
        "main.modyo-widget > section:nth-of-type(6) div.grid"
      ]
    },
    {
      "name": "accordion",
      "instances": [
        "section.faqs-container .accordion-list"
      ]
    }
  ],
  "urlPattern": "/personas/la-liga",
  "sections": [
    {
      "id": "section-1",
      "name": "Hero: Viaja a España",
      "selector": [
        "main.modyo-widget > section:nth-of-type(1)"
      ],
      "style": null,
      "blocks": [
        "hero-split"
      ],
      "defaultContent": []
    },
    {
      "id": "section-2",
      "name": "LaLiga sponsor band with match carousel",
      "selector": [
        "main.modyo-widget > section:nth-of-type(2)"
      ],
      "style": "purple, centered",
      "blocks": [
        "carousel-matches"
      ],
      "defaultContent": [
        "main.modyo-widget > section:nth-of-type(2) > .sponsor img",
        "main.modyo-widget > section:nth-of-type(2) > .titles p",
        "main.modyo-widget > section:nth-of-type(2) > .titles img",
        "#ppp_landing-btn-laliga-partidos-inscribete"
      ]
    },
    {
      "id": "section-3",
      "name": "Prize: what the prize includes",
      "selector": [
        "main.modyo-widget > section:nth-of-type(3)"
      ],
      "style": "centered",
      "blocks": [
        "cards-icon-tiles"
      ],
      "defaultContent": [
        "main.modyo-widget > section:nth-of-type(3) > h2",
        "main.modyo-widget > section:nth-of-type(3) > p"
      ]
    },
    {
      "id": "section-4",
      "name": "How to accumulate options",
      "selector": [
        "main.modyo-widget > section:nth-of-type(4)"
      ],
      "style": "centered",
      "blocks": [
        "cards-stat-footer"
      ],
      "defaultContent": [
        "main.modyo-widget > section:nth-of-type(4) > h2"
      ]
    },
    {
      "id": "section-5",
      "name": "Participating insurances",
      "selector": [
        "#seguros"
      ],
      "style": "centered",
      "blocks": [
        "cards-badge-image"
      ],
      "defaultContent": [
        "#seguros > h2",
        "#ppp_landing-btn-seguros-inscribete"
      ]
    },
    {
      "id": "section-6",
      "name": "Participa y gana: 5 steps",
      "selector": [
        "main.modyo-widget > section:nth-of-type(6)"
      ],
      "style": "dark, centered",
      "blocks": [
        "cards-numbered"
      ],
      "defaultContent": [
        "main.modyo-widget > section:nth-of-type(6) .titles h2",
        "main.modyo-widget > section:nth-of-type(6) .titles p",
        "main.modyo-widget > section:nth-of-type(6) > .container > div.mt-6.flex",
        "#ppp_landing-link-bases-promocion",
        "#ppp_landing-link-hazte-cliente"
      ]
    },
    {
      "id": "section-7",
      "name": "FAQ + legal",
      "selector": [
        "section.faqs-container"
      ],
      "style": "centered",
      "blocks": [
        "accordion"
      ],
      "defaultContent": [
        "section.faqs-container h2.title",
        "section.faqs-container .legal"
      ]
    }
  ]
};

const parsers = {
  'hero-split': heroSplitParser,
  'carousel-matches': carouselMatchesParser,
  // la-liga prize tiles are plain icon + label tiles (personas' cards-icon-tiles parser expects link tiles)
  'cards-icon-tiles': cardsIconTilesPrizeParser,
  'cards-stat-footer': cardsStatFooterParser,
  'cards-badge-image': cardsBadgeImageParser,
  'cards-numbered': cardsNumberedParser,
  accordion: accordionParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
// Shared site cleanup first, then the la-liga cleanup (icon stashing, CTA links, modals, links).
const transformers = [cleanupTransformer, laligaCleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    // Early transformers may stash source details as data-excat-* attributes here:
    // the importer drops some elements before transform, but attributes survive.
    executeTransformers('preprocess', payload.document.body, payload, earlyTransformers);
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};

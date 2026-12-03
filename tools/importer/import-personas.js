/* eslint-disable */
/* global WebImporter */

import carouselHeroPillsParser from './parsers/carousel-hero-pills.js';
import carouselFeaturedParser from './parsers/carousel-featured.js';
import cardsHorizontalParser from './parsers/cards-horizontal.js';
import cardsIconTilesParser from './parsers/cards-icon-tiles.js';
import carouselPeekParser from './parsers/carousel-peek.js';
import cardsPromoBannerParser from './parsers/cards-promo-banner.js';
import cardsExpandableParser from './parsers/cards-expandable.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsBentoParser from './parsers/cards-bento.js';
import cleanupTransformer from './transformers/bancochile-cleanup.js';
import sectionsTransformer from './transformers/bancochile-sections.js';
import pageCorrectionsTransformer from './transformers/bancochile-page-corrections.js';

const PAGE_TEMPLATE = {
  "name": "personas",
  "urls": [
    "https://sitiospublicos.bancochile.cl/personas"
  ],
  "representativeUrl": "https://sitiospublicos.bancochile.cl/personas",
  "description": "Banco de Chile Personas home: hero carousel, benefits, categories, campaigns, products, help and app features",
  "blocks": [
    {
      "name": "carousel-hero-pills",
      "instances": [
        "#bch-custom-slider"
      ]
    },
    {
      "name": "carousel-featured",
      "instances": [
        "#beneficiosHome_slider"
      ]
    },
    {
      "name": "cards-horizontal",
      "instances": [
        "#beneficiosHome_campanas",
        ".otros-beneficios > div.flex-1"
      ]
    },
    {
      "name": "cards-icon-tiles",
      "instances": [
        "#beneficiosHome_categorias .categorias > div.w-full"
      ]
    },
    {
      "name": "carousel-peek",
      "instances": [
        "#campanasHome > div.container.mx-auto"
      ]
    },
    {
      "name": "cards-promo-banner",
      "instances": [
        "#productos > div.flex-col > div:nth-child(1)"
      ]
    },
    {
      "name": "cards-expandable",
      "instances": [
        "#productos > div.flex-col > div:nth-child(2)"
      ]
    },
    {
      "name": "cards-icon",
      "instances": [
        "#ayudayaccesos .cards"
      ]
    },
    {
      "name": "cards-bento",
      "instances": [
        "#canalesdigitales > div.mx-auto"
      ]
    }
  ],
  "urlPattern": "/*",
  "sections": [
    {
      "id": "section-1",
      "name": "Hero promotional carousel",
      "selector": [
        "#bch-custom-slider"
      ],
      "style": null,
      "blocks": [
        "carousel-hero-pills"
      ],
      "defaultContent": []
    },
    {
      "id": "section-2",
      "name": "Featured benefits",
      "selector": [
        "#beneficios > div.pt-7",
        "#beneficios"
      ],
      "style": "split",
      "blocks": [
        "carousel-featured",
        "cards-horizontal"
      ],
      "defaultContent": [
        "#beneficios > div.pt-7 > div.text-center h2"
      ]
    },
    {
      "id": "section-3",
      "name": "Benefit categories",
      "selector": [
        "#beneficiosHome_categorias"
      ],
      "style": "split",
      "blocks": [
        "cards-icon-tiles"
      ],
      "defaultContent": [
        ".categorias > p.uppercase",
        "#beneficiosHome_categorias .btn_ver_categorias"
      ]
    },
    {
      "id": "section-4",
      "name": "Other alternatives",
      "selector": [
        "#beneficiosHome_otrosBeneficios > div.otros-beneficios",
        ".otros-beneficios"
      ],
      "style": "light-blue, split",
      "blocks": [
        "cards-horizontal"
      ],
      "defaultContent": [
        ".otros-beneficios > p"
      ]
    },
    {
      "id": "section-5",
      "name": "Benefits CTA",
      "selector": [
        "#beneficiosHome_otrosBeneficios > div.container.text-center"
      ],
      "style": "centered",
      "blocks": [],
      "defaultContent": [
        "#beneficiosHome_otrosBeneficios > div.container.text-center a"
      ]
    },
    {
      "id": "section-6",
      "name": "Initiatives and campaigns",
      "selector": [
        "#campanas"
      ],
      "style": "centered",
      "blocks": [
        "carousel-peek"
      ],
      "defaultContent": [
        "#campanasHome > div.text-center h2",
        "#campanasHome > div.text-center p"
      ]
    },
    {
      "id": "section-7",
      "name": "Products",
      "selector": [
        "#productos"
      ],
      "style": "centered",
      "blocks": [
        "cards-promo-banner",
        "cards-expandable"
      ],
      "defaultContent": [
        "#productos > div.mb-6 h2",
        "#productos > div.mb-6 p"
      ]
    },
    {
      "id": "section-8",
      "name": "Help and access",
      "selector": [
        "#ayudayaccesos"
      ],
      "style": "centered",
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        "#ayudayaccesos > div.mb-6 h2",
        "#ayudayaccesos > div.mb-6 p"
      ]
    },
    {
      "id": "section-9",
      "name": "App features",
      "selector": [
        "#canalesdigitales"
      ],
      "style": "centered",
      "blocks": [
        "cards-bento"
      ],
      "defaultContent": [
        "#canalesdigitales > div.text-center h2",
        "#canalesdigitales > div.text-center p"
      ]
    }
  ]
};

const parsers = {
  'carousel-hero-pills': carouselHeroPillsParser,
  'carousel-featured': carouselFeaturedParser,
  'cards-horizontal': cardsHorizontalParser,
  'cards-icon-tiles': cardsIconTilesParser,
  'carousel-peek': carouselPeekParser,
  'cards-promo-banner': cardsPromoBannerParser,
  'cards-expandable': cardsExpandableParser,
  'cards-icon': cardsIconParser,
  'cards-bento': cardsBentoParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [pageCorrectionsTransformer];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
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

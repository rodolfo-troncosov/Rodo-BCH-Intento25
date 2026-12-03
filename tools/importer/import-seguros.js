/* eslint-disable */
/* global WebImporter */

import carouselHeroSplitParser from './parsers/carousel-hero-split.js';
import tabsVerticalParser from './parsers/tabs-vertical.js';
import tabsStepsParser from './parsers/tabs-steps.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsContactParser from './parsers/cards-contact.js';
import cardsDocumentParser from './parsers/cards-document.js';
import cleanupTransformer from './transformers/bancochile-cleanup.js';
import segurosCleanupTransformer from './transformers/bancochile-seguros-cleanup.js';
import sectionsTransformer from './transformers/bancochile-sections.js';

const PAGE_TEMPLATE = {
  "name": "seguros",
  "urls": [
    "https://sitiospublicos.bancochile.cl/personas/seguros"
  ],
  "representativeUrl": "https://sitiospublicos.bancochile.cl/personas/seguros",
  "description": "Seguros product landing page",
  "blocks": [
    {
      "name": "carousel-hero-split",
      "instances": [
        "#bch-seguros-home-23-10 > div.container.mx-auto #slider"
      ]
    },
    {
      "name": "tabs-vertical",
      "instances": [
        "#catalogoSeguros div.flex.flex-col.gap-\\[48px\\] > div.flex.flex-col.gap-5"
      ]
    },
    {
      "name": "tabs-steps",
      "instances": [
        "section.bg-brand-background > div.container.mx-auto.mb-7 > div.flex.justify-center.gap-7"
      ]
    },
    {
      "name": "columns-media",
      "instances": [
        "div.bg-section > div.container.mx-auto > div.flex"
      ]
    },
    {
      "name": "cards-contact",
      "instances": [
        "#bch-seguros-home-23-10 > section.container div.grid.md\\:grid-cols-3"
      ]
    },
    {
      "name": "cards-document",
      "instances": [
        "#bch-seguros-home-23-10 > section.container div.lg\\:grid.grid-cols-3"
      ]
    }
  ],
  "urlPattern": "/personas/*",
  "sections": [
    {
      "id": "section-1",
      "name": "Hero promotional carousel",
      "selector": [
        "#bch-seguros-home-23-10 > div.container.mx-auto"
      ],
      "style": null,
      "blocks": [
        "carousel-hero-split"
      ],
      "defaultContent": []
    },
    {
      "id": "section-2",
      "name": "Insurance catalog",
      "selector": [
        "#catalogoSeguros"
      ],
      "style": "centered, heading-bar",
      "blocks": [
        "tabs-vertical"
      ],
      "defaultContent": [
        "#seguros-section h2"
      ]
    },
    {
      "id": "section-3",
      "name": "Contracting steps",
      "selector": [
        "#bch-seguros-home-23-10 > section.bg-brand-background",
        "section.bg-brand-background"
      ],
      "style": "light-blue-full, centered, heading-bar, heading-small",
      "blocks": [
        "tabs-steps"
      ],
      "defaultContent": [
        "section.bg-brand-background h2"
      ]
    },
    {
      "id": "section-4",
      "name": "Claims help",
      "selector": [
        "#bch-seguros-home-23-10 > section.container > div.bg-section",
        "div.bg-section"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "section-5",
      "name": "FAQ call to action",
      "selector": [
        "#bch-seguros-home-23-10 > section.container > div.container.mx-auto.mb-\\[100px\\]:nth-of-type(2)"
      ],
      "style": "centered, heading-bar, outline-compact",
      "blocks": [],
      "defaultContent": [
        "#bch-seguros-home-23-10 > section.container > div.container.mx-auto:nth-of-type(2) h2",
        "#bch-seguros-home-23-10 > section.container > div.container.mx-auto:nth-of-type(2) p",
        "#ppp_landing-link-preguntas-frecuentes"
      ]
    },
    {
      "id": "section-6",
      "name": "Contact",
      "selector": [
        "#bch-seguros-home-23-10 > section.container > div.container.mx-auto.mb-\\[100px\\]:nth-of-type(3)"
      ],
      "style": "centered, heading-bar, heading-small",
      "blocks": [
        "cards-contact"
      ],
      "defaultContent": [
        "#bch-seguros-home-23-10 > section.container > div.container.mx-auto:nth-of-type(3) h2"
      ]
    },
    {
      "id": "section-7",
      "name": "Regulatory documents",
      "selector": [
        "#bch-seguros-home-23-10 > section.container > div.container.mx-auto:nth-of-type(4)"
      ],
      "style": "centered, heading-bar, heading-small",
      "blocks": [
        "cards-document"
      ],
      "defaultContent": [
        "#bch-seguros-home-23-10 > section.container > div.container.mx-auto:nth-of-type(4) h2"
      ]
    }
  ]
};

const parsers = {
  'carousel-hero-split': carouselHeroSplitParser,
  'tabs-vertical': tabsVerticalParser,
  'tabs-steps': tabsStepsParser,
  'columns-media': columnsMediaParser,
  'cards-contact': cardsContactParser,
  'cards-document': cardsDocumentParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
// Shared site cleanup first, then the seguros-specific cleanup (icon/tab stashing, page noise, links).
const transformers = [cleanupTransformer, segurosCleanupTransformer, ...lateTransformers, ...correctionTransformers];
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

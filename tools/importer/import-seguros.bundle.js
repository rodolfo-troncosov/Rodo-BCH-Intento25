/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-seguros.js
  var import_seguros_exports = {};
  __export(import_seguros_exports, {
    default: () => import_seguros_default
  });

  // tools/importer/parsers/carousel-hero-split.js
  var clean = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function copyInline(src, document2) {
    const p = document2.createElement("p");
    [...src.childNodes].forEach((n) => {
      if (n.nodeType === 1 && /^(STYLE|SCRIPT)$/.test(n.tagName)) return;
      p.append(n.cloneNode(true));
    });
    while (p.firstChild && p.firstChild.nodeType === 3 && !p.firstChild.textContent.trim()) p.firstChild.remove();
    while (p.lastChild && p.lastChild.nodeType === 3 && !p.lastChild.textContent.trim()) p.lastChild.remove();
    return p;
  }
  function parse(element, { document: document2 }) {
    let slides = [...element.querySelectorAll('[id="slide"]')];
    if (!slides.length) slides = [...element.querySelectorAll(".slides > div")];
    const cells = [];
    slides.forEach((slide) => {
      const [main, banner] = [...slide.children].filter((c) => c.tagName === "SECTION");
      const scope = main || slide;
      const imageCell = [];
      const srcImg = [...scope.querySelectorAll("img")].pop();
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document2.createElement("img");
        img.src = srcImg.getAttribute("src");
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell.push(img);
      }
      const contentCell = [];
      const heading = scope.querySelector("h1, h2, h3");
      if (heading && clean(heading.textContent)) {
        const h2 = document2.createElement("h2");
        h2.textContent = clean(heading.textContent);
        contentCell.push(h2);
      }
      scope.querySelectorAll("p").forEach((srcP) => {
        if (!clean(srcP.textContent)) return;
        contentCell.push(copyInline(srcP, document2));
      });
      const cta = [...scope.querySelectorAll("a[href]")].find((a) => clean(a.textContent));
      if (cta) {
        const p = document2.createElement("p");
        const a = document2.createElement("a");
        a.href = cta.getAttribute("href");
        a.textContent = clean(cta.textContent);
        p.append(a);
        contentCell.push(p);
      }
      if (banner) {
        const bannerLink = banner.querySelector("a[href]");
        const bannerTitle = banner.querySelector("h3, h2, p");
        if (bannerTitle && clean(bannerTitle.textContent)) {
          const p = document2.createElement("p");
          const icon = bannerTitle.querySelector("img");
          if (icon && icon.getAttribute("src")) {
            const img = document2.createElement("img");
            img.src = icon.getAttribute("src");
            img.alt = icon.getAttribute("alt") || "";
            p.append(img, " ");
          }
          p.append(clean(bannerTitle.textContent));
          contentCell.push(p);
        }
        if (bannerLink && clean(bannerLink.textContent)) {
          const p = document2.createElement("p");
          const strong = document2.createElement("strong");
          const a = document2.createElement("a");
          a.href = bannerLink.getAttribute("href");
          a.textContent = clean(bannerLink.textContent);
          strong.append(a);
          p.append(strong);
          contentCell.push(p);
        }
      }
      if (imageCell.length || contentCell.length) cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-hero-split", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-vertical.js
  var clean2 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function parse2(element, { document: document2 }) {
    const cells = [];
    const title = element.querySelector(":scope > div p, p.text-4");
    if (title && clean2(title.textContent) && !title.closest("li")) cells.push([clean2(title.textContent)]);
    const tabs = [...element.querySelectorAll("li")];
    tabs.forEach((li) => {
      const key = li.getAttribute("data-excat-tab") || (li.querySelector("input[value]") || {}).value;
      const label = li.getAttribute("data-excat-tab-label") || clean2(li.textContent);
      if (!label) return;
      let panel = key ? element.querySelector(`[data-excat-tab-panel="${key}"]`) : null;
      if (!panel && key) {
        try {
          panel = element.querySelector(`#${key}`);
        } catch (e) {
          panel = null;
        }
      }
      const content = [];
      if (panel) {
        [...panel.querySelectorAll("a[href]")].filter((a) => a.querySelector("img, p")).forEach((card) => {
          const srcImg = card.querySelector("img");
          if (srcImg && srcImg.getAttribute("src")) {
            const p = document2.createElement("p");
            const img = document2.createElement("img");
            img.src = srcImg.getAttribute("src");
            img.alt = srcImg.getAttribute("alt") || "";
            p.append(img);
            content.push(p);
          }
          const texts = [...card.querySelectorAll("p")].filter((p) => !p.closest(".conoceMas") && clean2(p.textContent));
          const [cardTitle, ...desc] = texts;
          if (cardTitle) {
            const h3 = document2.createElement("h3");
            const a = document2.createElement("a");
            a.href = card.getAttribute("href");
            a.textContent = clean2(cardTitle.textContent);
            h3.append(a);
            content.push(h3);
          }
          desc.forEach((d) => {
            const p = document2.createElement("p");
            p.textContent = clean2(d.textContent);
            content.push(p);
          });
        });
      }
      const labelCell = key ? `:seguro-${key}: ${label}` : label;
      cells.push([labelCell, content]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "tabs-vertical", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/tabs-steps.js
  var clean3 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function stepItem(stepEl, document2) {
    const li = document2.createElement("li");
    const icon = stepEl.getAttribute("data-excat-icon");
    if (icon) li.append(`:${icon}: `);
    const p = stepEl.querySelector("p");
    if (!p) return null;
    [...p.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        if (n.textContent.trim()) li.append(n.textContent.replace(/\s+/g, " ").replace(/^\s+/, ""));
      } else if (n.tagName === "BR") {
        li.append(document2.createElement("br"));
      } else if (n.tagName === "STRONG" || n.tagName === "B") {
        const s = document2.createElement("strong");
        s.textContent = clean3(n.textContent);
        li.append(s);
      } else if (clean3(n.textContent)) {
        li.append(clean3(n.textContent));
      }
    });
    return clean3(li.textContent) ? li : null;
  }
  function parse3(element, { document: document2 }) {
    const container = element.parentElement;
    const slider = container ? container.querySelector('[id="slider"]') : null;
    const sliderWrap = slider ? [...container.children].find((c) => c !== element && c.contains(slider)) : null;
    const slides = slider ? [...slider.querySelectorAll('[id="slide"]')] : [];
    const labels = [...element.children].map((tab) => {
      const p = tab.querySelector("p");
      const holder = tab.querySelector("[data-excat-icon]");
      const text = clean3((p || tab).textContent);
      if (!text) return null;
      return holder ? `:${holder.getAttribute("data-excat-icon")}: ${text}` : text;
    }).filter(Boolean);
    const cells = [];
    labels.forEach((label, i) => {
      const slide = slides[i];
      const ol = document2.createElement("ol");
      if (slide) {
        [...slide.querySelectorAll("[data-excat-icon], div")].filter((d) => d.querySelector(":scope > p") && !d.parentElement.closest("[data-excat-icon]")).forEach((d) => {
          const li = stepItem(d, document2);
          if (li) ol.append(li);
        });
      }
      cells.push([label, ol.children.length ? ol : ""]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "tabs-steps", cells });
    element.replaceWith(block);
    if (sliderWrap) sliderWrap.remove();
  }

  // tools/importer/parsers/columns-media.js
  var clean4 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function copyRich(src, target, document2) {
    [...src.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        if (n.textContent.trim()) target.append(n.textContent.replace(/\s+/g, " "));
      } else if (n.tagName === "BR") {
        target.append(document2.createElement("br"));
      } else if (n.tagName === "STRONG" || n.tagName === "B") {
        const s = document2.createElement("strong");
        s.textContent = clean4(n.textContent);
        target.append(s);
      } else if (clean4(n.textContent)) {
        target.append(clean4(n.textContent));
      }
    });
    if (target.firstChild && target.firstChild.nodeType === 3) target.firstChild.textContent = target.firstChild.textContent.replace(/^\s+/, "");
    if (target.lastChild && target.lastChild.nodeType === 3) target.lastChild.textContent = target.lastChild.textContent.replace(/\s+$/, "");
    return target;
  }
  function parse4(element, { document: document2 }) {
    const imageCell = [];
    const srcImg = element.querySelector("img");
    if (srcImg && srcImg.getAttribute("src")) {
      const img = document2.createElement("img");
      img.src = srcImg.getAttribute("src");
      img.alt = srcImg.getAttribute("alt") || "";
      imageCell.push(img);
    }
    const textCell = [];
    const heading = element.querySelector("h1, h2, h3, h4");
    if (heading && clean4(heading.textContent)) textCell.push(copyRich(heading, document2.createElement("h3"), document2));
    element.querySelectorAll("p").forEach((p) => {
      if (clean4(p.textContent)) textCell.push(copyRich(p, document2.createElement("p"), document2));
    });
    const cta = [...element.querySelectorAll("a[href]")].find((a) => clean4(a.textContent));
    if (cta) {
      const p = document2.createElement("p");
      const em = document2.createElement("em");
      const a = document2.createElement("a");
      a.href = cta.getAttribute("href");
      a.textContent = clean4(cta.textContent);
      em.append(a);
      p.append(em);
      textCell.push(p);
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "columns-media", cells: [[imageCell, textCell]] });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-contact.js
  var clean5 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function parse5(element, { document: document2 }) {
    const cells = [];
    [...element.children].forEach((card) => {
      if (!clean5(card.textContent)) return;
      const holder = card.querySelector("[data-excat-icon]");
      const iconCell = holder ? `:${holder.getAttribute("data-excat-icon")}:` : "";
      const textCell = [];
      card.querySelectorAll("p, a[href]").forEach((src) => {
        if (!clean5(src.textContent)) return;
        const p = document2.createElement("p");
        if (src.tagName === "A") {
          const a = document2.createElement("a");
          a.href = src.getAttribute("href");
          a.textContent = clean5(src.textContent);
          p.append(a);
        } else {
          if (src.closest("a")) return;
          [...src.childNodes].forEach((n) => {
            if (n.nodeType === 3) {
              if (n.textContent.trim()) p.append(clean5(n.textContent));
            } else if (n.tagName === "BR") p.append(document2.createElement("br"));
            else if (clean5(n.textContent)) p.append(clean5(n.textContent));
          });
        }
        textCell.push(p);
      });
      cells.push([iconCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-contact", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-document.js
  var clean6 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function parse6(element, { document: document2 }) {
    const cells = [];
    [...element.querySelectorAll("a[href]")].forEach((doc) => {
      const title = clean6((doc.querySelector("p") || doc).textContent);
      if (!title) return;
      const holder = doc.querySelector("[data-excat-icon]");
      const iconCell = `:${holder ? holder.getAttribute("data-excat-icon") : "pdf"}:`;
      const p = document2.createElement("p");
      const a = document2.createElement("a");
      a.href = doc.getAttribute("href");
      a.textContent = title;
      p.append(a);
      cells.push([iconCell, [p]]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-document", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/bancochile-cleanup.js
  function transform(hookName, element, payload) {
    if (hookName === "preprocess") {
      const slides = [...element.querySelectorAll("#bch-custom-slider .slide__body")];
      const pills = [...element.querySelectorAll("#bch-custom-slider .pill__slide")];
      pills.forEach((pill, i) => {
        const slide = slides[i];
        if (!slide) return;
        const label = pill.querySelector(".pill__content h3");
        const sub = pill.querySelector(".pill__content h4");
        if (label) slide.setAttribute("data-excat-pill-label", label.textContent.replace(/\s+/g, " ").trim());
        if (sub) slide.setAttribute("data-excat-pill-sub", sub.textContent.replace(/\s+/g, " ").trim());
      });
      const promo = element.querySelector("#productos > div.flex-col > div:nth-child(1)");
      if (promo) {
        const eyebrows = [...promo.querySelectorAll("p.uppercase")];
        const ctas = [...promo.querySelectorAll("a.rounded-full[href]")].filter((a) => a.textContent.trim());
        ctas.forEach((cta, i) => {
          const eyebrow = eyebrows[i];
          if (!eyebrow) return;
          eyebrow.setAttribute("data-excat-cta-href", cta.getAttribute("href"));
          eyebrow.setAttribute("data-excat-cta-text", cta.textContent.replace(/\s+/g, " ").trim());
        });
      }
      return;
    }
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        "#m-header",
        "#footer",
        "#m-footer",
        "#modyo-site-alert-wrapper",
        "header",
        "footer",
        "nav",
        '[id*="cookie"]',
        '[class*="cookie"]',
        '[role="dialog"]',
        ".modal"
      ]);
      const contingency = element.querySelector("#ppp_landing-link-mensaje-contingencia");
      if (contingency) {
        const band = contingency.closest("section") || contingency.closest(".bg-primary-background");
        const text = band ? band.textContent.replace(contingency.textContent, "").trim() : "";
        if (band && !text) band.remove();
      }
      element.querySelectorAll(".categorias > p.uppercase > span.lg\\:hidden").forEach((el) => el.remove());
      element.querySelectorAll("#beneficiosHome_otrosBeneficios > div.container.text-center > a").forEach((a) => {
        if (a.closest("strong")) return;
        const strong = element.ownerDocument.createElement("strong");
        a.replaceWith(strong);
        strong.append(a);
      });
      element.querySelectorAll('[hidden], [aria-hidden="true"][style*="display: none"], [style*="display:none"], [style*="display: none"]').forEach((el) => {
        if (!el.querySelector("img, picture")) el.remove();
      });
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "script",
        "style",
        "noscript",
        "iframe",
        "link",
        "svg"
      ]);
      element.querySelectorAll("div.w-full.py-4").forEach((el) => {
        if (!el.textContent.trim() && !el.querySelector("img, picture, a")) el.remove();
      });
      element.querySelectorAll("*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          if (/^(on|data-)/.test(attr.name) && !attr.name.startsWith("data-excat-")) el.removeAttribute(attr.name);
        });
      });
    }
  }

  // tools/importer/transformers/bancochile-seguros-cleanup.js
  var ICONS = {
    "icos-mi-banco": "mi-banco",
    "icos-mi-seguro": "mi-seguro",
    "icos-Earth-3": "earth",
    "icos-sitio-web": "sitio-web",
    "icos-paraguas": "paraguas",
    "icos-Task-List-Edit": "task-list-edit",
    "icos-check": "check",
    "icos-telefono-3": "telefono",
    "icos-smartphone-4": "smartphone",
    "icos-Pin-1": "pin",
    "icos-pdf-2": "pdf"
  };
  var MIGRATED = /^https?:\/\/sitiospublicos\.bancochile\.cl(\/personas(?:\/seguros|\/la-liga)?)\/?([?#].*)?$/;
  function transform2(hookName, element, payload) {
    if (hookName === "preprocess") {
      element.querySelectorAll('i[class*="icos-"]').forEach((i) => {
        const cls = [...i.classList].find((c) => ICONS[c]);
        if (cls && i.parentElement && !i.parentElement.hasAttribute("data-excat-icon")) {
          i.parentElement.setAttribute("data-excat-icon", ICONS[cls]);
        }
      });
      element.querySelectorAll("#catalogoSeguros ul li").forEach((li) => {
        const input = li.querySelector("input[value]");
        const label = li.querySelector("label");
        if (input) li.setAttribute("data-excat-tab", input.getAttribute("value"));
        if (label) li.setAttribute("data-excat-tab-label", label.textContent.replace(/\s+/g, " ").trim());
      });
      return;
    }
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        // hidden-by-inline-style hero CTA on the La Liga slide
        "#ppp_landing-link-slider-homela-liga",
        // hidden "Descarga ahora app Mi Seguro" band inside the steps section
        "section.bg-brand-background > div.container.mx-auto.hidden",
        // mobile duplicate of the Normativas grid
        "#bch-seguros-home-23-10 > section.container div.lg\\:hidden",
        // empty Qualtrics / survey containers
        '[id^="QSIFeedback"]',
        '[class*="QSI"]'
      ]);
      element.querySelectorAll("#bch-seguros-home-23-10 h2.font-700").forEach((h2) => {
        if (h2.querySelector("strong, b") || !h2.textContent.trim()) return;
        const strong = element.ownerDocument.createElement("strong");
        while (h2.firstChild) strong.append(h2.firstChild);
        h2.append(strong);
      });
      const faq = element.querySelector("#ppp_landing-link-preguntas-frecuentes");
      if (faq && !faq.closest("em")) {
        const em = element.ownerDocument.createElement("em");
        faq.replaceWith(em);
        em.append(faq);
      }
    }
    if (hookName === "afterTransform") {
      const base = payload && payload.params && payload.params.originalURL || "https://sitiospublicos.bancochile.cl/personas/seguros";
      element.querySelectorAll("a[href]").forEach((a) => {
        let href = a.getAttribute("href");
        if (!/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(href)) {
          try {
            href = new URL(href, base).href;
          } catch (e) {
          }
        }
        const m = href.match(MIGRATED);
        a.setAttribute("href", m ? `${m[1]}${m[2] || ""}` : href);
      });
    }
  }

  // tools/importer/transformers/bancochile-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform3(hookName, element, payload) {
    const sections = payload && payload.template && payload.template.sections;
    if (!sections || sections.length < 2) return;
    const doc = element.ownerDocument || document;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el || !el.parentNode) continue;
        if (i > 0 || section.style) {
          const hr = doc.createElement("hr");
          if (section.style) hr.setAttribute(MARKER, section.id);
          if (i === 0) hr.setAttribute("data-excat-first-section", "true");
          el.parentNode.insertBefore(hr, el);
        }
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const metadata = WebImporter.Blocks.createBlock(doc, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (marker) {
          marker.after(metadata);
          if (marker.hasAttribute("data-excat-first-section")) {
            marker.remove();
          } else {
            marker.removeAttribute(MARKER);
          }
        } else {
          const el = findSectionElement(element, section);
          if (el) el.after(metadata);
        }
      }
      element.querySelectorAll("hr[data-excat-first-section]").forEach((hr) => hr.remove());
      element.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => hr.removeAttribute(MARKER));
    }
  }

  // tools/importer/import-seguros.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "carousel-hero-split": parse,
    "tabs-vertical": parse2,
    "tabs-steps": parse3,
    "columns-media": parse4,
    "cards-contact": parse5,
    "cards-document": parse6
  };
  var sectionTransformers = [transform3];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document2, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document2.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
  function markPageTargets(payload) {
    const { document: document2, params } = payload;
    executeTransformers("beforeTransform", document2.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document2, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document2.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_seguros_default = {
    preprocess: (payload) => {
      executeTransformers("preprocess", payload.document.body, payload, earlyTransformers);
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document: document2, url, params } = payload;
      const main = document2.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document2.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document: document2, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document2.createElement("hr"));
      WebImporter.rules.createMetadata(main, document2);
      WebImporter.rules.transformBackgroundImages(main, document2);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document2);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document2.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_seguros_exports);
})();

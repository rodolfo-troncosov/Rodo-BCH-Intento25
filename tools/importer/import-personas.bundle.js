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

  // tools/importer/import-personas.js
  var import_personas_exports = {};
  __export(import_personas_exports, {
    default: () => import_personas_default
  });

  // tools/importer/parsers/carousel-hero-pills.js
  function parse(element, { document: document2 }) {
    const cells = [];
    const slides = [...element.querySelectorAll(".slide__body")];
    const pills = [...element.querySelectorAll(".pill__slide")];
    slides.forEach((slide, idx) => {
      const imageCell = [];
      const srcImg = slide.querySelector(".slide__picture img, img.slide__img");
      if (srcImg) {
        const img = document2.createElement("img");
        img.src = srcImg.getAttribute("src");
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell.push(img);
      }
      const contentCell = [];
      const texts = slide.querySelector(".slide__texts") || slide;
      const headings = [...texts.querySelectorAll(":scope > h1, :scope > h2, :scope > h3, :scope > h4")];
      const titleEl = headings[0];
      if (titleEl && titleEl.textContent.trim()) {
        const h = document2.createElement(idx === 0 ? "h1" : "h2");
        h.textContent = titleEl.textContent.trim();
        contentCell.push(h);
      }
      const subtitleEl = headings[1];
      if (subtitleEl && subtitleEl.textContent.trim()) {
        const p = document2.createElement("p");
        p.textContent = subtitleEl.textContent.replace(/\s+/g, " ").trim();
        contentCell.push(p);
      }
      const links = [...texts.querySelectorAll("a[href]")];
      links.forEach((link, i) => {
        const a = document2.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = link.textContent.trim();
        const wrap = document2.createElement(i === 0 ? "strong" : "em");
        wrap.append(a);
        const p = document2.createElement("p");
        p.append(wrap);
        contentCell.push(p);
      });
      const pill = pills[idx];
      let pillTexts = ["", ""];
      if (pill) {
        const label = pill.querySelector(".pill__content h3, .pill__content :first-child");
        const sub = pill.querySelector(".pill__content h4");
        const labelText = label ? label.textContent.trim() : "";
        const subText = sub ? sub.textContent.trim() : "";
        pillTexts = [labelText, subText];
      }
      if (!pillTexts[0] && slide.getAttribute("data-excat-pill-label")) {
        pillTexts = [slide.getAttribute("data-excat-pill-label"), slide.getAttribute("data-excat-pill-sub") || ""];
      }
      {
        const [labelText, subText] = pillTexts;
        if (labelText) {
          const p = document2.createElement("p");
          p.append(document2.createTextNode(labelText));
          if (subText) {
            p.append(document2.createElement("br"));
            p.append(document2.createTextNode(subText));
          }
          contentCell.push(p);
        }
      }
      cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-hero-pills", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-featured.js
  function parse2(element, { document: document2 }) {
    const cells = [];
    const slideLinks = [...element.querySelectorAll(".slides a.slide__picture")];
    slideLinks.forEach((link) => {
      const imageCell = [];
      const srcImg = link.querySelector("img");
      if (srcImg) {
        const img = document2.createElement("img");
        img.src = srcImg.getAttribute("src");
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell.push(img);
      }
      const contentCell = [];
      const tagEl = link.querySelector(":scope > span.bg-primary");
      const offerEl = link.querySelector(":scope > p");
      const validityEl = link.querySelector(":scope > span:not(.bg-primary)");
      const tagText = tagEl ? tagEl.textContent.trim() : "";
      if (tagText) {
        const p = document2.createElement("p");
        p.textContent = tagText;
        contentCell.push(p);
      }
      if (offerEl && offerEl.textContent.trim()) {
        const h3 = document2.createElement("h3");
        h3.textContent = offerEl.textContent.trim();
        contentCell.push(h3);
      }
      if (validityEl && validityEl.textContent.trim()) {
        const p = document2.createElement("p");
        p.textContent = validityEl.textContent.trim();
        contentCell.push(p);
      }
      const href = link.getAttribute("href");
      if (href) {
        const a = document2.createElement("a");
        a.href = href;
        a.textContent = tagText || srcImg && srcImg.getAttribute("alt") || href;
        const p = document2.createElement("p");
        p.append(a);
        contentCell.push(p);
      }
      cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-featured", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-horizontal.js
  function parse3(element, { document: document2 }) {
    const cells = [];
    const cards = [...element.querySelectorAll("a.beneficio__card")];
    cards.forEach((card) => {
      const imageCell = [];
      const srcImg = card.querySelector("img");
      if (srcImg) {
        const img = document2.createElement("img");
        img.src = srcImg.getAttribute("src");
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell.push(img);
      }
      const contentCell = [];
      const content = card.querySelector(".beneficio__content") || card;
      const eyebrowEl = content.querySelector(":scope > span");
      const descEl = content.querySelector(":scope > .beneficio__description");
      const titleParaEl = content.querySelector(":scope > p:not(.uppercase)");
      if (eyebrowEl && eyebrowEl.textContent.trim()) {
        const p = document2.createElement("p");
        p.textContent = eyebrowEl.textContent.trim();
        contentCell.push(p);
      }
      const titleEl = descEl || titleParaEl;
      if (titleEl && titleEl.textContent.trim()) {
        const p = document2.createElement("p");
        const strong = document2.createElement("strong");
        strong.textContent = titleEl.textContent.replace(/\s+/g, " ").trim();
        p.append(strong);
        contentCell.push(p);
      }
      const ctaEl = content.querySelector(".beneficio__button p, :scope > p.uppercase");
      const href = card.getAttribute("href");
      if (href) {
        const a = document2.createElement("a");
        a.href = href;
        a.textContent = ctaEl && ctaEl.textContent.trim() || "Conoce m\xE1s";
        const p = document2.createElement("p");
        p.append(a);
        contentCell.push(p);
      }
      cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-horizontal", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon-tiles.js
  var ICONS_BY_SLUG = {
    sabores: "restaurant-fork-knife-1",
    viajes: "plane-take-off",
    sustentable: "plant",
    bienestar: "fitness-dumbbell",
    panoramas: "ticket-1",
    marcas: "tags-1",
    delivery: "scooter"
  };
  function parse4(element, { document: document2 }) {
    const cells = [];
    const tiles = [...element.querySelectorAll("a.card__categoria")];
    tiles.forEach((tile) => {
      const iconCell = [];
      const img = tile.querySelector("img");
      if (img) {
        const i = document2.createElement("img");
        i.src = img.getAttribute("src");
        i.alt = img.getAttribute("alt") || "";
        iconCell.push(i);
      } else {
        const glyph = [...tile.querySelectorAll("span")].map((s) => (s.className.match(/\bicos-([a-z0-9-]+)/) || [])[1]).find(Boolean);
        const slug = (tile.getAttribute("href") || "").split("?")[0].replace(/\/$/, "").split("/").pop();
        const name = glyph || ICONS_BY_SLUG[slug];
        if (name) iconCell.push(document2.createTextNode(`:${name}:`));
      }
      const labelEl = [...tile.querySelectorAll("span")].find((s) => s.textContent.trim());
      const labelText = labelEl ? labelEl.textContent.trim() : tile.textContent.trim();
      const contentCell = [];
      const href = tile.getAttribute("href");
      if (href) {
        const a = document2.createElement("a");
        a.href = href;
        a.textContent = labelText;
        contentCell.push(a);
      } else if (labelText) {
        contentCell.push(document2.createTextNode(labelText));
      }
      cells.push([iconCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-icon-tiles", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-peek.js
  function getBackgroundUrl(el, document2) {
    const nodes = [el, ...el.querySelectorAll("*")];
    for (const node of nodes) {
      const style = node.getAttribute("style");
      const m = style && style.match(/url\((['"]?)([^'")]+)\1\)/i);
      if (m) return m[2];
    }
    const view = document2.defaultView;
    if (view && view.getComputedStyle) {
      for (const node of nodes) {
        const bg = view.getComputedStyle(node).backgroundImage;
        const m = bg && bg.match(/url\((['"]?)([^'")]+)\1\)/i);
        if (m) return m[2];
      }
    }
    for (const node of nodes) {
      const data = node.getAttribute("data-bg") || node.getAttribute("data-background") || node.getAttribute("data-src");
      if (data) return data;
    }
    return null;
  }
  function parse5(element, { document: document2 }) {
    const cells = [];
    const slides = [...element.querySelectorAll("#campana-item > a[href]")];
    const items = slides.length ? slides : [...element.querySelectorAll("a[href]")];
    items.forEach((slide) => {
      const texts = [...slide.querySelectorAll("p")].filter((p) => p.id !== "campanasHomeConoceMas" && p.textContent.trim());
      const cta = slide.querySelector("#campanasHomeConoceMas");
      const imageCell = [];
      const imgEl = slide.querySelector("img");
      const src = imgEl ? imgEl.getAttribute("src") : getBackgroundUrl(slide, document2);
      if (src) {
        const img = document2.createElement("img");
        img.src = src;
        img.alt = imgEl && imgEl.getAttribute("alt") || (texts[0] ? texts[0].textContent.trim() : "");
        imageCell.push(img);
      }
      const contentCell = [];
      texts.forEach((srcP) => {
        const p = document2.createElement("p");
        p.textContent = srcP.textContent.replace(/\s+/g, " ").trim();
        contentCell.push(p);
      });
      const href = slide.getAttribute("href");
      if (href) {
        const a = document2.createElement("a");
        a.href = href;
        a.textContent = cta && cta.textContent.replace(/[›»]/g, "").trim() || "Conoce m\xE1s";
        const p = document2.createElement("p");
        p.append(a);
        contentCell.push(p);
      }
      cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-peek", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-promo-banner.js
  function parse6(element, { document: document2 }) {
    const cells = [];
    const images = [...element.querySelectorAll("img")];
    const eyebrows = [...element.querySelectorAll("p.uppercase")];
    const leads = [...element.querySelectorAll("p")].filter((p) => p.querySelector("strong"));
    const ctas = [...element.querySelectorAll("a.rounded-full[href]")].filter((a) => a.textContent.trim());
    const count = Math.max(images.length, leads.length, ctas.length);
    for (let i = 0; i < count; i += 1) {
      const imageCell = [];
      const srcImg = images[i];
      if (srcImg) {
        const img = document2.createElement("img");
        img.src = srcImg.getAttribute("src");
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell.push(img);
      }
      const contentCell = [];
      const eyebrow = eyebrows[i];
      if (eyebrow && eyebrow.textContent.trim()) {
        const p = document2.createElement("p");
        p.textContent = eyebrow.textContent.trim();
        contentCell.push(p);
      }
      const lead = leads[i];
      if (lead) {
        const p = document2.createElement("p");
        lead.childNodes.forEach((n) => {
          if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
            const s = document2.createElement("strong");
            s.textContent = n.textContent.trim();
            p.append(s);
          } else if (n.textContent.trim()) {
            p.append(document2.createTextNode(` ${n.textContent.trim()}`));
          }
        });
        contentCell.push(p);
      }
      const cta = ctas[i];
      const ctaHref = cta ? cta.getAttribute("href") : eyebrow && eyebrow.getAttribute("data-excat-cta-href");
      const ctaText = cta ? cta.textContent.trim() : eyebrow && eyebrow.getAttribute("data-excat-cta-text");
      if (ctaHref && ctaText) {
        const a = document2.createElement("a");
        a.href = ctaHref;
        a.textContent = ctaText;
        const p = document2.createElement("p");
        p.append(a);
        contentCell.push(p);
      }
      cells.push([imageCell, contentCell]);
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-promo-banner", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-expandable.js
  function getBackgroundUrl2(el, document2) {
    const candidates = [el, ...el.querySelectorAll("[style]")];
    for (const node of candidates) {
      const style = node.getAttribute && node.getAttribute("style");
      const m = style && style.match(/background(?:-image)?\s*:[^;]*url\((['"]?)([^'")]+)\1\)/i);
      if (m) return m[2];
    }
    const view = document2.defaultView;
    if (view && view.getComputedStyle) {
      for (const node of [el, ...el.querySelectorAll("div")]) {
        const bg = view.getComputedStyle(node).backgroundImage;
        const m = bg && bg.match(/url\((['"]?)([^'")]+)\1\)/i);
        if (m) return m[2];
      }
    }
    const data = el.getAttribute("data-bg") || el.getAttribute("data-background") || el.getAttribute("data-src");
    return data || null;
  }
  function parse7(element, { document: document2 }) {
    const cells = [];
    const cards = [...element.querySelectorAll(".bg-right")];
    cards.forEach((card) => {
      const imageCell = [];
      const imgEl = card.querySelector("img");
      const bgUrl = imgEl ? imgEl.getAttribute("src") : getBackgroundUrl2(card, document2);
      if (bgUrl) {
        const img = document2.createElement("img");
        img.src = bgUrl;
        const lead = card.querySelector("p strong");
        img.alt = imgEl && imgEl.getAttribute("alt") || (lead ? lead.textContent.trim() : "");
        imageCell.push(img);
      }
      const contentCell = [];
      const textParas = [...card.querySelectorAll("p")].filter((p) => p.textContent.trim());
      textParas.forEach((srcP) => {
        const p = document2.createElement("p");
        srcP.childNodes.forEach((n) => {
          if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
            const s = document2.createElement("strong");
            s.textContent = n.textContent.trim();
            p.append(s);
          } else if (n.textContent.trim()) {
            p.append(document2.createTextNode(`${p.childNodes.length ? " " : ""}${n.textContent.trim()}`));
          }
        });
        contentCell.push(p);
      });
      const links = [...card.querySelectorAll("a[href]")].filter((a) => a !== card && a.textContent.trim());
      if (links.length) {
        const title = card.querySelector("h3");
        if (title && title.textContent.trim()) {
          const h3 = document2.createElement("h3");
          h3.textContent = title.textContent.trim();
          contentCell.push(h3);
        }
        const ul = document2.createElement("ul");
        links.forEach((link) => {
          const li = document2.createElement("li");
          const a = document2.createElement("a");
          a.href = link.getAttribute("href");
          a.textContent = link.textContent.trim();
          li.append(a);
          ul.append(li);
        });
        contentCell.push(ul);
      } else {
        const href = card.getAttribute("href") || card.closest("a[href]") && card.closest("a[href]").getAttribute("href");
        const ctaEl = [...card.querySelectorAll(".rounded-full.uppercase")].find((el) => el.textContent.trim());
        const ctaText = ctaEl ? ctaEl.textContent.trim() : "";
        if (href && ctaText) {
          const a = document2.createElement("a");
          a.href = href;
          a.textContent = ctaText;
          const p = document2.createElement("p");
          p.append(a);
          contentCell.push(p);
        }
      }
      cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-expandable", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  function parse8(element, { document: document2 }) {
    const cells = [];
    const cards = [...element.querySelectorAll("a[href]")].filter((a) => a.querySelector("figure, h3"));
    cards.forEach((card) => {
      const imageCell = [];
      const srcImg = card.querySelector("img");
      if (srcImg) {
        const img = document2.createElement("img");
        img.src = srcImg.getAttribute("src");
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell.push(img);
      }
      const contentCell = [];
      const title = card.querySelector("h3, h2, h4");
      if (title && title.textContent.trim()) {
        const h3 = document2.createElement("h3");
        h3.textContent = title.textContent.trim();
        contentCell.push(h3);
      }
      const desc = card.querySelector("figcaption p");
      if (desc && desc.textContent.trim()) {
        const p2 = document2.createElement("p");
        p2.textContent = desc.textContent.trim();
        contentCell.push(p2);
      }
      const ctaEl = card.querySelector("span.uppercase");
      const a = document2.createElement("a");
      a.href = card.getAttribute("href");
      a.textContent = ctaEl && ctaEl.textContent.trim() || (title ? title.textContent.trim() : a.href);
      const p = document2.createElement("p");
      p.append(a);
      contentCell.push(p);
      cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-icon", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-bento.js
  function copyInline(srcP, document2) {
    const p = document2.createElement("p");
    srcP.childNodes.forEach((n) => {
      const text = n.textContent.replace(/\s+/g, " ").trim();
      if (!text) return;
      const sep = p.childNodes.length ? " " : "";
      if (n.nodeType === 1 && /^(STRONG|B)$/.test(n.tagName)) {
        if (sep) p.append(document2.createTextNode(sep));
        const s = document2.createElement("strong");
        s.textContent = text;
        p.append(s);
      } else {
        p.append(document2.createTextNode(`${sep}${text}`));
      }
    });
    return p;
  }
  function parse9(element, { document: document2 }) {
    const cells = [];
    const cards = [...element.querySelectorAll("a[href]")].filter((a) => a.querySelector("img"));
    cards.forEach((card) => {
      const imgs = [...card.querySelectorAll("img")];
      const iconImg = card.querySelector("figure.inline-block img");
      const mainImg = imgs.filter((i) => i !== iconImg).pop();
      const imageCell = [];
      if (mainImg) {
        const img = document2.createElement("img");
        img.src = mainImg.getAttribute("src");
        img.alt = mainImg.getAttribute("alt") || "";
        imageCell.push(img);
      }
      const contentCell = [];
      if (iconImg) {
        const p2 = document2.createElement("p");
        const img = document2.createElement("img");
        img.src = iconImg.getAttribute("src");
        img.alt = iconImg.getAttribute("alt") || "";
        p2.append(img);
        contentCell.push(p2);
      }
      const paras = [...card.querySelectorAll("p")].filter((p2) => p2.textContent.trim());
      const ctaEl = paras.find((p2) => p2.classList.contains("uppercase"));
      const textParas = paras.filter((p2) => p2 !== ctaEl);
      textParas.forEach((srcP, i) => {
        if (i === 0 && srcP.classList.contains("font-bold") && !srcP.querySelector("strong")) {
          const h3 = document2.createElement("h3");
          h3.textContent = srcP.textContent.replace(/\s+/g, " ").trim();
          contentCell.push(h3);
        } else {
          contentCell.push(copyInline(srcP, document2));
        }
      });
      const a = document2.createElement("a");
      a.href = card.getAttribute("href");
      a.textContent = ctaEl && ctaEl.textContent.trim() || "Conoce m\xE1s";
      const p = document2.createElement("p");
      p.append(a);
      contentCell.push(p);
      cells.push([imageCell, contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-bento", cells });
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
  function transform2(hookName, element, payload) {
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

  // tools/importer/transformers/bancochile-page-corrections.js
  var CORRECTIONS = {
    // '<page URL: origin and path, no trailing slash, query or hash>': [(main, document) => { ... }],
    "https://sitiospublicos.bancochile.cl/personas": [
      // Links to the La Liga page point to the migrated page.
      (main) => main.querySelectorAll('a[href$="/personas/la-liga"]').forEach((a) => a.setAttribute("href", "/personas/la-liga"))
    ]
  };
  var FRAGMENT_CORRECTIONS = {
    // '<fragment document path, e.g. fragments/authors/jane-doe>': [(fragment, document) => { ... }],
  };
  var pageKey = (u) => {
    try {
      const { origin, pathname } = new URL(u);
      return `${origin}${pathname.replace(/\/$/, "")}`;
    } catch (e) {
      return u;
    }
  };
  var fragmentKey = (p) => String(p).replace(/\\/g, "/").replace(/\.plain\.html$/, "").split("/").reduce((parts, part) => {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
    return parts;
  }, []).join("/");
  function applyCorrections(element, payload, pageCorrections, fragmentCorrections) {
    const { document: document2, params } = payload || {};
    if (!document2 || !params) return;
    if (element === document2.body) {
      if (!params.originalURL) return;
      (pageCorrections[pageKey(params.originalURL)] || []).forEach((fix) => fix(element, document2));
      return;
    }
    const fragment = (params.fragments || []).find((f) => f.element === element);
    if (!fragment || typeof fragment.path !== "string") return;
    (fragmentCorrections[fragmentKey(fragment.path)] || []).forEach((fix) => fix(element, document2));
  }
  function transform3(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    applyCorrections(element, payload, CORRECTIONS, FRAGMENT_CORRECTIONS);
  }

  // tools/importer/import-personas.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "carousel-hero-pills": parse,
    "carousel-featured": parse2,
    "cards-horizontal": parse3,
    "cards-icon-tiles": parse4,
    "carousel-peek": parse5,
    "cards-promo-banner": parse6,
    "cards-expandable": parse7,
    "cards-icon": parse8,
    "cards-bento": parse9
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [transform3];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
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
    const pageKey2 = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey2(url);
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
      const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey2(u) === key);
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
  var import_personas_default = {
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
  return __toCommonJS(import_personas_exports);
})();

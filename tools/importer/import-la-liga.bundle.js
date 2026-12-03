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

  // tools/importer/import-la-liga.js
  var import_la_liga_exports = {};
  __export(import_la_liga_exports, {
    default: () => import_la_liga_default
  });

  // tools/importer/parsers/hero-split.js
  var FORM_URL = "https://sitiospublicos.bancochile.cl/personas/modals/inscripcion-la-liga";
  var clean = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function bgUrl(element) {
    const style = element.getAttribute("style") || "";
    const m = style.match(/background-image\s*:\s*url\(\s*['"]?([^'")]+)['"]?\s*\)/i);
    if (m) return m[1];
    return element.getAttribute("data-excat-bg") || "";
  }
  function parse(element, { document: document2 }) {
    const cells = [];
    const bg = bgUrl(element);
    if (bg) {
      const img = document2.createElement("img");
      img.src = bg;
      img.alt = "";
      cells.push([img]);
    }
    const content = [];
    const h1Src = element.querySelector("h1");
    if (h1Src && clean(h1Src.textContent)) {
      const h1 = document2.createElement("h1");
      h1.textContent = clean(h1Src.textContent);
      content.push(h1);
    }
    const h2Src = element.querySelector("h2");
    if (h2Src && clean(h2Src.textContent)) {
      const h2 = document2.createElement("h2");
      h2.textContent = clean(h2Src.textContent);
      content.push(h2);
    }
    element.querySelectorAll("p").forEach((src) => {
      if (src.closest("h1, h2, a") || !clean(src.textContent)) return;
      const p = document2.createElement("p");
      p.textContent = clean(src.textContent);
      content.push(p);
    });
    const ctaSrc = element.querySelector('a[data-excat-cta], a[href*="inscripcion-la-liga"]') || [...element.querySelectorAll("a[href]")].find((a2) => clean(a2.textContent));
    const a = document2.createElement("a");
    a.href = ctaSrc ? ctaSrc.getAttribute("href") : FORM_URL;
    a.textContent = ctaSrc ? clean(ctaSrc.textContent) : "inscr\xEDbete";
    const ctaP = document2.createElement("p");
    const strong = document2.createElement("strong");
    strong.append(a);
    ctaP.append(strong);
    content.push(ctaP);
    cells.push([content]);
    const mediaSrc = [...element.querySelectorAll("img")].find((img) => /hero/i.test(img.getAttribute("src") || "")) || element.querySelector("img");
    if (mediaSrc) {
      const media = document2.createElement("img");
      media.src = mediaSrc.getAttribute("src");
      media.alt = mediaSrc.getAttribute("alt") || "";
      cells.push([media]);
    }
    const block = WebImporter.Blocks.createBlock(document2, { name: "hero-split", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-matches.js
  var clean2 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function copyImg(src, document2) {
    const img = document2.createElement("img");
    img.src = src.getAttribute("src");
    img.alt = src.getAttribute("alt") || "";
    return img;
  }
  function parse2(element, { document: document2 }) {
    const cells = [];
    const slides = [...element.querySelectorAll("article, .swiper-slide")].filter((s, i, all) => !all.some((o) => o !== s && o.contains(s))).filter((s) => !s.classList.contains("swiper-slide-duplicate"));
    const seen = /* @__PURE__ */ new Set();
    const ordered = slides.map((s, i) => ({ s, i, idx: parseInt(s.getAttribute("data-swiper-slide-index"), 10) })).filter(({ idx }) => {
      if (Number.isNaN(idx)) return true;
      if (seen.has(idx)) return false;
      seen.add(idx);
      return true;
    }).sort((a, b) => {
      const ai = Number.isNaN(a.idx) ? a.i : a.idx;
      const bi = Number.isNaN(b.idx) ? b.i : b.idx;
      return ai - bi;
    }).map(({ s }) => s);
    ordered.forEach((slide) => {
      const paragraphs = [...slide.querySelectorAll("p")];
      const vsP = paragraphs.find((p) => /^vs\.?$/i.test(clean2(p.textContent)));
      const teamsRow = vsP ? vsP.parentElement : null;
      const teams = teamsRow ? [...teamsRow.children].filter((c) => c !== vsP) : [];
      const includesWrap = [...slide.children].reverse().find((c) => c !== teamsRow && !(vsP && c.contains(vsP)) && c.querySelector("img"));
      const crests = teams.map((t) => t.querySelector("img")).filter(Boolean);
      const names = teams.map((t) => clean2(t.textContent)).filter(Boolean);
      const mediaCell = crests.map((img) => copyImg(img, document2));
      const textCell = [];
      const dateWrap = [...slide.children].find((c) => c !== teamsRow && c !== includesWrap && c.tagName !== "P" && clean2(c.textContent));
      if (dateWrap) {
        const parts = [...dateWrap.querySelectorAll("p")].map((p2) => clean2(p2.textContent)).filter(Boolean);
        const lines = parts.length ? parts : [clean2(dateWrap.textContent)];
        const p = document2.createElement("p");
        if (lines.length > 1) {
          p.append(`${lines.slice(0, -1).join(" ")} `);
          const strong = document2.createElement("strong");
          strong.textContent = lines[lines.length - 1];
          p.append(strong);
        } else {
          p.textContent = lines[0];
        }
        textCell.push(p);
      }
      if (names.length) {
        const p = document2.createElement("p");
        p.textContent = names.join(" VS ");
        textCell.push(p);
      }
      const label = [...slide.children].find((c) => c.tagName === "P" && clean2(c.textContent));
      if (label) {
        const p = document2.createElement("p");
        const strong = document2.createElement("strong");
        strong.textContent = clean2(label.textContent);
        p.append(strong);
        textCell.push(p);
      }
      if (includesWrap) {
        const ul = document2.createElement("ul");
        [...includesWrap.children].forEach((item) => {
          const icon = item.querySelector("img");
          const text = clean2(item.textContent);
          if (!icon && !text) return;
          const li = document2.createElement("li");
          if (icon) li.append(copyImg(icon, document2));
          if (text) li.append(icon ? ` ${text}` : text);
          ul.append(li);
        });
        if (ul.children.length) textCell.push(ul);
      }
      if (!mediaCell.length && !textCell.length) return;
      cells.push([mediaCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "carousel-matches", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon-tiles-prize.js
  var clean3 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  var ICONS = { "icos-plane-take-off": "plane-take-off", "icos-building-1": "building-1" };
  function iconName(tile) {
    const holder = tile.hasAttribute("data-excat-icon") ? tile : tile.querySelector("[data-excat-icon]");
    if (holder) return holder.getAttribute("data-excat-icon");
    const glyph = tile.querySelector('span[class*="icos-"]');
    const cls = glyph && [...glyph.classList].find((c) => ICONS[c]);
    if (cls) return ICONS[cls];
    if (tile.querySelector("svg")) return "soccer-ball";
    return "";
  }
  function parse3(element, { document: document2 }) {
    const cells = [];
    [...element.children].forEach((tile) => {
      const label = clean3(tile.textContent);
      const icon = iconName(tile);
      if (!label && !icon) return;
      cells.push([icon ? `:${icon}:` : "", label]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-icon-tiles (prize)", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-stat-footer.js
  var clean4 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function appendInline(src, target, document2) {
    [...src.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const t = n.textContent.replace(/[​ ]/g, " ").replace(/\s+/g, " ");
        if (t) target.append(t);
        return;
      }
      if (n.nodeType !== 1) return;
      const tag = n.tagName.toUpperCase();
      if (["SVG", "SCRIPT", "STYLE"].includes(tag)) return;
      if (tag === "BR") {
        target.append(document2.createElement("br"));
        return;
      }
      if (tag === "STRONG" || tag === "B") {
        if (!clean4(n.textContent)) {
          target.append(" ");
          return;
        }
        const s = document2.createElement("strong");
        appendInline(n, s, document2);
        target.append(s);
        return;
      }
      appendInline(n, target, document2);
    });
  }
  function tidy(el) {
    el.innerHTML = el.innerHTML.replace(/\s*<br>\s*/g, "<br>").replace(/<strong>\s+/g, " <strong>").replace(/\s+<\/strong>/g, "</strong> ").replace(/\s{2,}/g, " ").replace(/^\s+|\s+$/g, "").replace(/^(<br>)+|(<br>)+$/g, "");
    return el;
  }
  function para(src, document2) {
    const p = document2.createElement("p");
    appendInline(src, p, document2);
    tidy(p);
    return clean4(p.textContent) ? p : null;
  }
  var BLOCK = /^(P|DIV|H[1-6]|UL|OL|LI|SECTION|ARTICLE|TABLE)$/;
  function textBlocks(container) {
    const doc = container.ownerDocument;
    const out = [];
    let run = null;
    const flush = () => {
      if (run && clean4(run.textContent)) out.push(run);
      run = null;
    };
    [...container.childNodes].forEach((child) => {
      if (child.nodeType === 1 && BLOCK.test(child.tagName)) {
        flush();
        if (!clean4(child.textContent)) return;
        if (child.tagName === "P" || !child.querySelector("p, div")) out.push(child);
        else out.push(...textBlocks(child));
        return;
      }
      if (child.nodeType !== 1 && child.nodeType !== 3) return;
      if (!run) run = doc.createElement("span");
      run.append(child.cloneNode(true));
    });
    flush();
    return out;
  }
  function parse4(element, { document: document2 }) {
    const cells = [];
    const cards = element.querySelectorAll(":scope > article").length ? [...element.querySelectorAll(":scope > article")] : [...element.children];
    cards.forEach((card) => {
      const parts = [...card.children].filter((c) => clean4(c.textContent));
      if (!parts.length) return;
      const bodySrc = parts[0];
      const bandSrc = parts.length > 1 ? parts[parts.length - 1] : null;
      const body = textBlocks(bodySrc).map((b) => para(b, document2)).filter(Boolean);
      const band = bandSrc ? textBlocks(bandSrc).map((b) => para(b, document2)).filter(Boolean) : [];
      cells.push([body, band]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-stat-footer", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-badge-image.js
  var clean5 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  function copyImg2(src, document2) {
    const img = document2.createElement("img");
    img.src = src.getAttribute("src");
    img.alt = src.getAttribute("alt") || "";
    return img;
  }
  function badgePara(src, document2) {
    const strongSrc = src.querySelector("strong, b");
    const value = strongSrc ? clean5(strongSrc.textContent) : "";
    let first = "";
    const walker = src.ownerDocument.createTreeWalker(src, 4);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!(strongSrc && strongSrc.contains(node))) first += node.textContent;
    }
    first = clean5(first);
    const p = document2.createElement("p");
    if (first) p.append(first);
    if (first && value) p.append(document2.createElement("br"));
    if (value) {
      const strong = document2.createElement("strong");
      strong.textContent = value;
      p.append(strong);
    }
    return clean5(p.textContent) ? p : null;
  }
  function parse5(element, { document: document2 }) {
    const cells = [];
    const slides = element.querySelectorAll(".swiper-slide").length ? [...element.querySelectorAll(".swiper-slide")] : [...(element.querySelector(".swiper-wrapper") || element).children];
    slides.forEach((slide) => {
      if (slide.classList.contains("swiper-slide-duplicate")) return;
      if (!clean5(slide.textContent) && !slide.querySelector("img")) return;
      const titleRow = [...slide.querySelectorAll("div")].find((d) => d.querySelector(":scope > img") && d.querySelector(":scope > p"));
      const productImg = [...slide.querySelectorAll("img")].find((img) => !(titleRow && titleRow.contains(img)));
      const imageCell = productImg ? [copyImg2(productImg, document2)] : [];
      const textCell = [];
      const badgeSrc = slide.querySelector("span p") || slide.querySelector("span");
      if (badgeSrc && !(titleRow && titleRow.contains(badgeSrc))) {
        const p = badgePara(badgeSrc, document2);
        if (p) textCell.push(p);
      }
      if (titleRow) {
        const p = document2.createElement("p");
        const icon = titleRow.querySelector(":scope > img");
        if (icon) p.append(copyImg2(icon, document2));
        const name = clean5(titleRow.textContent);
        if (name) {
          const strong = document2.createElement("strong");
          strong.textContent = name;
          p.append(strong);
        }
        textCell.push(p);
      }
      const ctaSrc = [...slide.querySelectorAll("a[href]")].find((a) => clean5(a.textContent));
      if (ctaSrc) {
        const p = document2.createElement("p");
        const a = document2.createElement("a");
        a.href = ctaSrc.getAttribute("href");
        a.textContent = clean5(ctaSrc.textContent);
        p.append(a);
        textCell.push(p);
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-badge-image", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-numbered.js
  var FORM_URL2 = "https://sitiospublicos.bancochile.cl/personas/modals/inscripcion-la-liga";
  var clean6 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  var NUMBER = /^\d{1,3}\.?$/;
  function appendInline2(src, target, document2) {
    [...src.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const t = n.textContent.replace(/[​ ]/g, " ").replace(/\s+/g, " ");
        if (t) target.append(t);
        return;
      }
      if (n.nodeType !== 1) return;
      const tag = n.tagName.toUpperCase();
      if (["SVG", "SCRIPT", "STYLE"].includes(tag)) return;
      if (tag === "BR") {
        target.append(document2.createElement("br"));
        return;
      }
      if (tag === "STRONG" || tag === "B") {
        if (!clean6(n.textContent)) {
          target.append(" ");
          return;
        }
        const s = document2.createElement("strong");
        appendInline2(n, s, document2);
        target.append(s);
        return;
      }
      appendInline2(n, target, document2);
    });
  }
  function tidy2(el) {
    el.innerHTML = el.innerHTML.replace(/\s*<br>\s*/g, "<br>").replace(/<strong>\s+/g, " <strong>").replace(/\s+<\/strong>/g, "</strong> ").replace(/\s{2,}/g, " ").replace(/^\s+|\s+$/g, "").replace(/^(<br>)+|(<br>)+$/g, "");
    return el;
  }
  function parse6(element, { document: document2 }) {
    const cells = [];
    [...element.children].forEach((card, idx) => {
      if (!clean6(card.textContent)) return;
      const leaves = [...card.querySelectorAll("span, p")].filter((el) => !el.querySelector("span, p") && clean6(el.textContent) && !el.closest("a"));
      const numberEl = leaves.find((el) => NUMBER.test(clean6(el.textContent)));
      const number = numberEl ? clean6(numberEl.textContent) : String(idx + 1).padStart(2, "0");
      const titleEl = leaves.find((el) => el !== numberEl && el.tagName !== "P" && !el.closest("p"));
      const textEls = leaves.filter((el) => el !== titleEl && el !== numberEl).map((el) => el.closest("p") || el).filter((el, i, all) => el.tagName === "P" && all.indexOf(el) === i);
      const content = [];
      if (titleEl) {
        const h3 = document2.createElement("h3");
        h3.textContent = clean6(titleEl.textContent);
        content.push(h3);
      }
      textEls.forEach((src) => {
        const p = document2.createElement("p");
        appendInline2(src, p, document2);
        tidy2(p);
        if (clean6(p.textContent)) content.push(p);
      });
      const linkSrc = [...card.querySelectorAll("a[href]")].find((a) => clean6(a.textContent));
      const holder = card.querySelector("[data-excat-cta]");
      if (linkSrc || holder) {
        const p = document2.createElement("p");
        const a = document2.createElement("a");
        a.href = linkSrc ? linkSrc.getAttribute("href") : FORM_URL2;
        a.textContent = linkSrc ? clean6(linkSrc.textContent) : holder.getAttribute("data-excat-cta");
        p.append(a);
        content.push(p);
      }
      cells.push([number, content]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "cards-numbered", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/accordion.js
  var clean7 = (s) => (s || "").replace(/[​ ]/g, " ").replace(/\s+/g, " ").trim();
  var DASH = /^\s*[-–•]\s*/;
  function appendInline3(src, target, document2) {
    [...src.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const t = n.textContent.replace(/[​ ]/g, " ").replace(/\s+/g, " ");
        if (t) target.append(t);
        return;
      }
      if (n.nodeType !== 1) return;
      const tag = n.tagName.toUpperCase();
      if (["SVG", "SCRIPT", "STYLE", "BUTTON"].includes(tag)) return;
      if (tag === "BR") {
        target.append(document2.createElement("br"));
        return;
      }
      let wrap = null;
      if (tag === "STRONG" || tag === "B") wrap = document2.createElement("strong");
      else if (tag === "EM" || tag === "I") wrap = document2.createElement("em");
      else if (tag === "A" && n.getAttribute("href")) {
        wrap = document2.createElement("a");
        wrap.href = n.getAttribute("href");
      }
      if (!wrap) {
        appendInline3(n, target, document2);
        return;
      }
      if (!clean7(n.textContent)) {
        target.append(" ");
        return;
      }
      appendInline3(n, wrap, document2);
      target.append(wrap);
    });
  }
  function tidy3(el) {
    el.innerHTML = el.innerHTML.replace(/\s*<br>\s*/g, "<br>").replace(/<(strong|em|a)((?:\s[^>]*)?)>\s+/g, " <$1$2>").replace(/\s+<\/(strong|em|a)>/g, "</$1> ").replace(/\s{2,}/g, " ").replace(/^\s+|\s+$/g, "").replace(/^(<br>)+|(<br>)+$/g, "");
    return el;
  }
  function inlineEl(tagName, src, document2) {
    const el = document2.createElement(tagName);
    appendInline3(src, el, document2);
    return tidy3(el);
  }
  function buildTable(src, document2) {
    const table = document2.createElement("table");
    const addRows = (rows, parent) => {
      rows.forEach((tr) => {
        const row = document2.createElement("tr");
        [...tr.children].forEach((c) => {
          if (!/^T[HD]$/.test(c.tagName)) return;
          row.append(inlineEl(c.tagName.toLowerCase(), c, document2));
        });
        if (row.children.length) parent.append(row);
      });
    };
    const thead = src.querySelector("thead");
    if (thead) {
      const h = document2.createElement("thead");
      addRows([...thead.querySelectorAll("tr")], h);
      table.append(h);
    }
    const body = document2.createElement("tbody");
    addRows([...src.querySelectorAll("tr")].filter((tr) => !tr.closest("thead")), body);
    table.append(body);
    return table;
  }
  function buildList(src, document2) {
    const list = document2.createElement(src.tagName.toLowerCase());
    [...src.children].forEach((li) => {
      if (li.tagName !== "LI" || !clean7(li.textContent)) return;
      list.append(inlineEl("li", li, document2));
    });
    return list;
  }
  function answerBlocks(container, document2, out = []) {
    [...container.children].forEach((child) => {
      const tag = child.tagName;
      if (tag === "TABLE") {
        out.push(buildTable(child, document2));
        return;
      }
      if (tag === "UL" || tag === "OL") {
        const list = buildList(child, document2);
        if (list.children.length) out.push(list);
        return;
      }
      if (tag === "P" || !child.querySelector("p, div, table, ul, ol")) {
        if (!clean7(child.textContent)) return;
        out.push(inlineEl("p", child, document2));
        return;
      }
      answerBlocks(child, document2, out);
    });
    return out;
  }
  function dashLists(blocks, document2) {
    const out = [];
    let list = null;
    blocks.forEach((el) => {
      if (el.tagName === "P" && DASH.test(el.textContent)) {
        if (!list) {
          list = document2.createElement("ul");
          out.push(list);
        }
        const li = document2.createElement("li");
        li.innerHTML = el.innerHTML;
        const walker = document2.createTreeWalker(li, 4);
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (node.textContent.trim()) {
            node.textContent = node.textContent.replace(DASH, "");
            break;
          }
          node.textContent = "";
        }
        tidy3(li);
        list.append(li);
      } else {
        list = null;
        out.push(el);
      }
    });
    return out;
  }
  function parse7(element, { document: document2 }) {
    const cells = [];
    const items = element.querySelectorAll("details").length ? [...element.querySelectorAll("details")] : [...element.children];
    items.forEach((item) => {
      const summary = item.querySelector("summary");
      const question = clean7(summary ? summary.textContent : "");
      if (!question) return;
      const answerSrc = item.querySelector(".content") || [...item.children].find((c) => c !== summary);
      const answer = answerSrc ? dashLists(answerBlocks(answerSrc, document2), document2) : [];
      cells.push([question, answer]);
    });
    const block = WebImporter.Blocks.createBlock(document2, { name: "accordion", cells });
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

  // tools/importer/transformers/bancochile-laliga-cleanup.js
  var FORM_URL3 = "https://sitiospublicos.bancochile.cl/personas/modals/inscripcion-la-liga";
  var ICONS2 = {
    "icos-plane-take-off": "plane-take-off",
    "icos-building-1": "building-1"
  };
  var MIGRATED = /^https?:\/\/sitiospublicos\.bancochile\.cl(\/personas(?:\/seguros|\/la-liga|\/modals\/inscripcion-la-liga)?)\/?([?#].*)?$/;
  function transform2(hookName, element, payload) {
    const doc = element.ownerDocument;
    if (hookName === "preprocess") {
      element.querySelectorAll('span[class*="icos-"]').forEach((span) => {
        const cls = [...span.classList].find((c) => ICONS2[c]);
        if (cls && span.parentElement && !span.parentElement.hasAttribute("data-excat-icon")) {
          span.parentElement.setAttribute("data-excat-icon", ICONS2[cls]);
        }
      });
      const prize = element.querySelectorAll("main.modyo-widget > section")[2];
      if (prize) {
        prize.querySelectorAll("div.grid > div").forEach((tile) => {
          if (!tile.hasAttribute("data-excat-icon") && tile.querySelector("svg")) {
            tile.setAttribute("data-excat-icon", "soccer-ball");
          }
        });
      }
      element.querySelectorAll("button").forEach((button) => {
        const action = button.getAttribute("@click") || "";
        if (!/openModal\('form'\)/.test(action) || button.closest('[role="dialog"]')) return;
        const text = button.textContent.replace(/\s+/g, " ").trim();
        const a = doc.createElement("a");
        a.href = FORM_URL3;
        a.textContent = text;
        if (button.id) a.id = button.id;
        a.setAttribute("data-excat-cta", text);
        button.replaceWith(a);
      });
      return;
    }
    if (hookName === "beforeTransform") {
      WebImporter.DOMUtils.remove(element, [
        // registration / confirmation / receipt modals (the form is a separate fragment)
        ".w-hazte-cliente-modal",
        // hidden Modyo form widget the registration modal posts through
        ".modyo-form",
        // swiper chrome
        ".w-laliga-partidos__nav",
        ".swiper-pagination",
        ".seguros-prev-slide",
        ".seguros-next-slide"
      ]);
      const steps = element.querySelectorAll("main.modyo-widget > section")[5];
      if (steps) steps.removeAttribute("style");
      element.querySelectorAll("main.modyo-widget > section .sponsor img").forEach((img, i, all) => {
        if (all.length > 1 && !img.classList.contains("md:block")) img.remove();
      });
      element.querySelectorAll("a[data-excat-cta]").forEach((a) => {
        if (a.closest(".w-laliga-partidos, .slider-seguros, main.modyo-widget > section:nth-of-type(6) div.grid")) return;
        if (a.closest("strong")) return;
        const strong = doc.createElement("strong");
        a.replaceWith(strong);
        strong.append(a);
      });
      const hazte = element.querySelector("#ppp_landing-link-hazte-cliente");
      if (hazte && !hazte.closest("em")) {
        const em = doc.createElement("em");
        hazte.replaceWith(em);
        em.append(hazte);
      }
    }
    if (hookName === "afterTransform") {
      const base = payload && payload.params && payload.params.originalURL || "https://sitiospublicos.bancochile.cl/personas/la-liga";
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

  // tools/importer/import-la-liga.js
  var PAGE_TEMPLATE = {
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
        "name": "Hero: Viaja a Espa\xF1a",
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
  var parsers = {
    "hero-split": parse,
    "carousel-matches": parse2,
    // la-liga prize tiles are plain icon + label tiles (personas' cards-icon-tiles parser expects link tiles)
    "cards-icon-tiles": parse3,
    "cards-stat-footer": parse4,
    "cards-badge-image": parse5,
    "cards-numbered": parse6,
    accordion: parse7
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
  var import_la_liga_default = {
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
  return __toCommonJS(import_la_liga_exports);
})();

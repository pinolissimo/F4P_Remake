#!/usr/bin/env node
"use strict";

/**
 * Extract The Project modal sections — structured HTML for modals.
 * Run: node tools/extract-project-sections.cjs
 */

const fs = require("fs");
const path = require("path");
const {
  decodeEntities,
  stripTags,
  buildUrlMap,
  cleanElementorHtml,
  resolveImageUrl,
  rasterToWebpPath,
} = require("./wp-html-clean.cjs");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "data/project-sections.json");
const MENU_OUT = path.join(ROOT, "data/menu-sections.json");

const ASSET = (name) => rasterToWebpPath(`assets/imported/${name}`);

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function img(src, alt, w = 400, h = 300) {
  const path = src.startsWith("assets/") ? rasterToWebpPath(src) : src;
  return `<img loading="lazy" decoding="async" src="${esc(path)}" alt="${esc(alt)}" width="${w}" height="${h}">`;
}

function loadRawPages() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "import/raw/pages.json"), "utf8"));
}

function getRaw(pages, slug) {
  const p = pages.find((x) => x.slug === slug && x.status === "publish");
  return p?.content?.rendered || "";
}

function extractParagraphs(html) {
  return [...String(html || "").matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((t) => t && t.length > 20);
}

function extractHeading(html, tag = "h5") {
  const m = String(html || "").match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return m ? stripTags(m[1]) : "";
}

function parseHotspotPartners(raw) {
  const m = String(raw || "").match(/data-widget_type="hotspot\.default"[^>]*data-settings="([^"]+)"/i)
    || String(raw || "").match(/data-settings="(\{&quot;hotspot&quot;[\s\S]*?)"\s+data-widget_type="hotspot\.default"/i);
  if (!m) return [];
  try {
    const json = decodeEntities(m[1]);
    const data = JSON.parse(json);
    return (data.hotspot || [])
      .map((h) => ({
        label: String(h.hotspot_label || "").trim(),
        url: h.hotspot_link?.url || "",
      }))
      .filter((h) => h.label);
  } catch (_) {
    return [];
  }
}

function buildOverviewHtml(raw, urlMap) {
  const hero = ASSET("gruppo-tagliata.png");
  const stats = [
    { src: ASSET("lancio.png"), alt: "Project launch — January 2024" },
    { src: ASSET("DURATION.png"), alt: "Project duration — 48 months" },
    { src: ASSET("MILLION.png"), alt: "EU funding allocation" },
  ];
  const timeline = ASSET("f4p-timeline.png");
  const countries = ASSET("COUNTRIES.png");

  const goalTitle = extractHeading(raw, "h5") || "Goal and Specific objectives";
  const paras = extractParagraphs(raw);
  const goalParas = paras.slice(0, 2);
  const impactIdx = raw.search(/Advancing R&I/i);
  const impactTitle = impactIdx > 0
    ? stripTags(raw.slice(impactIdx, impactIdx + 120).match(/Advancing[\s\S]*?(?=<)/)?.[0] || "")
    : "Advancing R&I: FUTURE4PRIMA's Impact on Global Cooperation and Innovation";
  const impactParas = paras.slice(2, 5);

  return `<div class="f4p-modal-section f4p-overview">
  <figure class="f4p-overview-hero">${img(hero, "FUTURE4PRIMA consortium")}</figure>
  <section class="f4p-overview-block">
    <h3>${esc(goalTitle)}</h3>
    ${goalParas.map((p) => `<p>${esc(p)}</p>`).join("\n    ")}
  </section>
  <div class="f4p-infographic-grid" role="group" aria-label="Project key figures">
    ${stats.map((s) => `<figure class="f4p-infographic-item">${img(s.src, s.alt)}</figure>`).join("\n    ")}
  </div>
  <section class="f4p-overview-block">
    <h3>${esc(impactTitle)}</h3>
    ${impactParas.map((p) => `<p>${esc(p)}</p>`).join("\n    ")}
  </section>
  <div class="f4p-overview-duo" role="group" aria-label="Project timeline and participating countries">
    <figure class="f4p-overview-duo__item">${img(timeline, "FUTURE4PRIMA project timeline")}</figure>
    <figure class="f4p-overview-duo__item">${img(countries, "16 PRIMA participating countries")}</figure>
  </div>
</div>`;
}

function buildPartnersHtml(raw, urlMap) {
  const introParas = extractParagraphs(
    raw.slice(raw.indexOf("Project Partners"), raw.indexOf("widget-hotspot") > 0 ? raw.indexOf("widget-hotspot") : raw.length)
  );
  const alliesTitle = "Allies for Sustainability: The PRIMA Partnership";
  const alliesIdx = raw.indexOf(alliesTitle);
  const alliesPara = alliesIdx > 0 ? extractParagraphs(raw.slice(alliesIdx)).slice(0, 1) : [];

  const logosSrc = ASSET("partners.png");

  return `<div class="f4p-modal-section f4p-partners">
  <div class="f4p-partners-inner">
    <h3>Project Partners</h3>
    ${introParas.map((p) => `<p>${esc(p)}</p>`).join("\n    ")}
  </div>
  <f4p-partners-map class="f4p-partners-map"></f4p-partners-map>
  <div class="f4p-partners-inner">
    <section class="f4p-partners-allies">
      <h3>${esc(alliesTitle)}</h3>
      ${alliesPara.map((p) => `<p>${esc(p)}</p>`).join("\n      ")}
    </section>
  </div>
  <figure class="f4p-partners-logos">${img(logosSrc, "FUTURE4PRIMA project partner logos", 1920, 646)}</figure>
</div>`;
}

const WP_COLORS = ["#1370b7", "#1a8fd4", "#0d5a94", "#2d9cdb", "#1565a8", "#0e6e3a", "#6b4fa0"];

function parseFlipBoxes(raw) {
  const chunks = String(raw || "").split(/data-widget_type="flip-box\.default"/i).slice(1);
  const boxes = chunks.map((chunk) => {
    const numM = chunk.match(/flip-box__layer__title">\s*WP\s*(\d+)/i);
    const shortM = chunk.match(/flip-box__front[\s\S]*?flip-box__layer__description">\s*([^<]+?)\s*<\/div>/i);
    const backTitleM = chunk.match(/flip-box__back[\s\S]*?flip-box__layer__title">\s*([^<]+?)\s*<\/h3>/i);
    const bodyM = chunk.match(/flip-box__back[\s\S]*?flip-box__layer__description">\s*([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i);
    return {
      num: numM ? parseInt(numM[1], 10) : 0,
      shortTitle: stripTags(shortM?.[1] || ""),
      backTitle: stripTags(backTitleM?.[1] || ""),
      body: cleanElementorHtml(bodyM?.[1] || "", new Map()),
    };
  }).filter((b) => b.num > 0);
  return boxes.sort((a, b) => a.num - b.num);
}

function buildWorkPackagesHtml(raw) {
  const boxes = parseFlipBoxes(raw);
  if (!boxes.length) {
    return `<div class="f4p-modal-section f4p-work-packages"><p>Content not available.</p></div>`;
  }

  const cards = boxes.map((wp, i) => {
    const color = WP_COLORS[i % WP_COLORS.length];
    const title = wp.backTitle || wp.shortTitle;
    const infographic = `assets/images/work-packages/wp${wp.num}.webp`;
    const alt = `WP${wp.num} — ${title} infographic`;
    return `<article class="f4p-wp-card">
  <figure class="f4p-wp-card__figure">${img(infographic, alt, 800, 500)}</figure>
  <div class="f4p-wp-card__row">
    <div class="f4p-wp-card__badge" style="--f4p-wp-accent:${color}" aria-hidden="true">
      <span class="f4p-wp-card__num">WP ${wp.num}</span>
    </div>
    <div class="f4p-wp-card__body">
      <h3>${esc(title)}</h3>
      <p class="f4p-wp-card__subtitle">${esc(wp.shortTitle)}</p>
      <div class="f4p-wp-card__content">${wp.body}</div>
    </div>
  </div>
</article>`;
  }).join("\n");

  return `<div class="f4p-modal-section f4p-work-packages">
  <header class="f4p-section-intro">
    <h2>Work Packages</h2>
    <p>Seven interconnected work packages drive coordination, strategy, and impact across the Mediterranean.</p>
  </header>
  <div class="f4p-wp-grid">${cards}</div>
</div>`;
}

function truncateBio(html, maxLen = 320) {
  const text = stripTags(html);
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

function parseBoardResponsibilities(raw) {
  const idx = String(raw || "").indexOf("BOARD RESPONSIBILITIES");
  if (idx < 0) return [];
  const slice = raw.slice(idx, idx + 2000);
  const ulMatch = slice.match(/<ul[^>]*>([\s\S]*?)<\/ul>/i);
  if (!ulMatch) return [];
  return [...ulMatch[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((m) => stripTags(decodeEntities(m[1])))
    .filter(Boolean)
    .map((text) => {
      const colon = text.indexOf(":");
      if (colon < 0) return { title: text, desc: "" };
      return { title: text.slice(0, colon).trim(), desc: text.slice(colon + 1).trim() };
    });
}

const BOARD_LINKEDIN_ICON = `<span class="f4p-board-card__linkedin" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" focusable="false"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></span>`;

function boardNameKey(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function loadBoardLinkedInMap() {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "data/advisory-board-linkedin.json"), "utf8"));
  } catch (_) {
    return {};
  }
}

function normalizeLinkedInUrl(url) {
  const raw = String(url || "").trim();
  if (!raw || raw === "#" || raw.startsWith("#")) return "";
  if (!/linkedin\.com/i.test(raw)) return "";
  return raw.replace(/^http:\/\//i, "https://");
}

function extractLinkedInFromBlock(blockHtml) {
  const linkedinItem = String(blockHtml || "").match(
    /premium-person-linkedin[\s\S]*?href=["']([^"']+)["']/i,
  );
  if (linkedinItem) {
    const url = normalizeLinkedInUrl(linkedinItem[1]);
    if (url) return url;
  }
  for (const m of String(blockHtml || "").matchAll(/href=["']([^"']+)["']/gi)) {
    const url = normalizeLinkedInUrl(m[1]);
    if (url) return url;
  }
  return "";
}

function resolveBoardLinkedIn(name, blockHtml, fallbackMap) {
  const fromHtml = extractLinkedInFromBlock(blockHtml);
  if (fromHtml) return fromHtml;
  const key = boardNameKey(name);
  for (const [memberName, url] of Object.entries(fallbackMap || {})) {
    if (boardNameKey(memberName) === key) return normalizeLinkedInUrl(url);
  }
  return "";
}

function parseBoardMembers(raw, urlMap) {
  const fallbackMap = loadBoardLinkedInMap();
  const members = [];
  const re = /premium-person-container[\s\S]*?(?=premium-person-container|$)/gi;
  let block;
  while ((block = re.exec(raw)) !== null) {
    const html = block[0];
    const imgM = html.match(/premium-person-image[\s\S]*?<img[^>]*src="([^"]+)"/i);
    const nameM = html.match(/premium-person-name">\s*([^<]+?)\s*<\/h2>/i);
    const contentM = html.match(/premium-person-content">\s*([\s\S]*?)<\/div>/i);
    if (!imgM || !nameM) continue;
    const name = stripTags(nameM[1]);
    const src = resolveImageUrl(imgM[1].split("?")[0], urlMap);
    members.push({
      name,
      photo: rasterToWebpPath(src),
      bio: truncateBio(contentM?.[1] || ""),
      fullBio: cleanElementorHtml(contentM?.[1] || "", urlMap),
      linkedinUrl: resolveBoardLinkedIn(name, html, fallbackMap),
    });
  }
  return members;
}

function buildBoardCardHtml(member) {
  const inner = `  <div class="f4p-board-card__photo">${img(member.photo, member.name)}</div>
  <div class="f4p-board-card__body">
    <h3 class="f4p-board-card__name">${esc(member.name)}</h3>
    <p class="f4p-board-card__bio">${esc(member.bio)}</p>
    ${member.linkedinUrl ? BOARD_LINKEDIN_ICON : ""}
  </div>`;
  if (member.linkedinUrl) {
    return `<a class="f4p-board-card f4p-board-card--link" href="${esc(member.linkedinUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(member.name)} — LinkedIn profile">
${inner}
</a>`;
  }
  return `<article class="f4p-board-card f4p-board-card--static">
${inner}
</article>`;
}

function buildBoardResponsibilitiesHtml(items) {
  if (!items.length) return "";
  const list = items.map((item) => `    <li class="f4p-board-responsibilities__item">
      <strong class="f4p-board-responsibilities__title">${esc(item.title)}:</strong>
      <span class="f4p-board-responsibilities__desc">${esc(item.desc)}</span>
    </li>`).join("\n");
  return `<section class="f4p-board-responsibilities">
    <h3>BOARD RESPONSIBILITIES</h3>
    <ul class="f4p-board-responsibilities__list">
${list}
    </ul>
  </section>`;
}

function buildAdvisoryBoardHtml(raw, urlMap) {
  const members = parseBoardMembers(raw, urlMap);
  const introIdx = raw.indexOf("INTRODUCTION");
  const introParas = introIdx > 0 ? extractParagraphs(raw.slice(introIdx, introIdx + 2000)).slice(0, 3) : [];

  const missionIdx = raw.indexOf("Our Mission");
  const footerParas = missionIdx > 0 ? extractParagraphs(raw.slice(missionIdx)).slice(0, 8) : [];
  const responsibilities = parseBoardResponsibilities(raw);

  const cards = members.map((m) => buildBoardCardHtml(m)).join("\n");

  return `<div class="f4p-modal-section f4p-advisory-board">
  <header class="f4p-section-intro">
    <h2>Advisory Board</h2>
    <p>Distinguished leaders guiding FUTURE4PRIMA toward its ambitious sustainability goals.</p>
  </header>
  <section class="f4p-board-intro">
    <h3>Introduction</h3>
    ${introParas.map((p) => `<p>${esc(p)}</p>`).join("\n    ")}
  </section>
  <h3 class="f4p-board-members-heading">Members</h3>
  <div class="f4p-board-grid">${cards}</div>
  <section class="f4p-board-footer">
    ${footerParas.map((p) => {
      const isHeading = /^(Our Mission|Impact and Engagement)$/i.test(p);
      return isHeading ? `<h3>${esc(p)}</h3>` : `<p>${esc(p)}</p>`;
    }).join("\n    ")}
  </section>
  ${buildBoardResponsibilitiesHtml(responsibilities)}
</div>`;
}

function loadPagesContent() {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "data/pages-content.json"), "utf8"));
  } catch (_) {
    return {};
  }
}

function buildNewslettersHtml(pagesContent, urlMap) {
  const raw = pagesContent?.newsletters?.html || "";
  if (!raw) {
    return `<div class="f4p-modal-section f4p-newsletters"><p>Content not available.</p></div>`;
  }
  const cleaned = cleanElementorHtml(raw, urlMap);
  return `<div class="f4p-modal-section f4p-newsletters f4p-prose">${cleaned}</div>`;
}

function buildMenuSections(projectSections, pagesContent, urlMap) {
  return [
    ...projectSections.map((s) => ({ id: s.id, title: s.title, kind: "html", html: s.html })),
    {
      id: "news",
      title: "News",
      kind: "posts",
      postFilter: "news",
      intro: `<header class="f4p-section-intro f4p-modal-intro"><span class="f4p-section-eyebrow">News</span><h2>Latest News</h2><p>Latest updates from FUTURE4PRIMA</p></header>`,
    },
    {
      id: "events",
      title: "Events",
      kind: "posts",
      postFilter: "events",
      eventsFilter: true,
      intro: `<header class="f4p-section-intro f4p-modal-intro"><span class="f4p-section-eyebrow">Events &amp; External</span><h2>Events</h2><p>Workshops, conferences and external events</p></header>`,
    },
    {
      id: "newsletters",
      title: "Newsletters",
      kind: "html",
      html: buildNewslettersHtml(pagesContent, urlMap),
    },
    { id: "outcomes", title: "Outcomes", kind: "gallery", galleryPage: "outcomes" },
    { id: "dissemination", title: "Dissemination", kind: "gallery", galleryPage: "dissemination" },
    { id: "media-kit", title: "Media Kit", kind: "gallery", galleryPage: "media-kit" },
    { id: "documents", title: "Documents", kind: "gallery", galleryPage: "outcomes" },
    { id: "e-rim", title: "E-RIM", kind: "powerbi" },
  ];
}

function main() {
  const pagesRaw = loadRawPages();
  const pagesContent = loadPagesContent();
  const urlMap = buildUrlMap(path.join(ROOT, "import/raw/media-download-log.json"));
  const rawOverview = getRaw(pagesRaw, "overview");
  const rawWp = getRaw(pagesRaw, "work-packages");
  const rawAb = getRaw(pagesRaw, "advisory-board");

  const sections = [
    { id: "overview", title: "Overview", html: buildOverviewHtml(rawOverview, urlMap) },
    { id: "partners", title: "Partners", html: buildPartnersHtml(rawOverview, urlMap) },
    { id: "work-packages", title: "Work-Packages", html: buildWorkPackagesHtml(rawWp) },
    { id: "advisory-board", title: "Advisory Board", html: buildAdvisoryBoardHtml(rawAb, urlMap) },
  ];

  const menuSections = buildMenuSections(sections, pagesContent, urlMap);

  fs.writeFileSync(OUT, JSON.stringify(sections, null, 2) + "\n", "utf8");
  fs.writeFileSync(MENU_OUT, JSON.stringify(menuSections, null, 2) + "\n", "utf8");
  console.log("Wrote", OUT);
  sections.forEach((s) => console.log(`  ${s.id}: ${s.html.length} chars`));
  console.log("Wrote", MENU_OUT);
  menuSections.forEach((s) => console.log(`  ${s.id}: kind=${s.kind || "html"}`));

  const abMembers = parseBoardMembers(rawAb, urlMap);
  const withLinkedIn = abMembers.filter((m) => m.linkedinUrl);
  const withoutLinkedIn = abMembers.filter((m) => !m.linkedinUrl);
  console.log("\nAdvisory Board LinkedIn:");
  console.log(`  members: ${abMembers.length}`);
  console.log(`  linkedin found: ${withLinkedIn.length}`);
  if (withoutLinkedIn.length) {
    console.log(`  without link: ${withoutLinkedIn.map((m) => m.name).join(", ")}`);
  }
}

main();

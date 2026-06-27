#!/usr/bin/env node
"use strict";

/**
 * build-pages.cjs — generates all static HTML for F4P-remake
 * Run: node tools/build-pages.cjs
 * Requires: data/pages-content.json, data/posts.json (run wp-to-vds-* first)
 */

const fs = require("fs");
const path = require("path");
const { stripFeaturedImageFromContent, rewriteRasterToWebp, rasterToWebpPath } = require("./wp-html-clean.cjs");

const ROOT = path.resolve(__dirname, "..");
const SITE_ORIGIN = "https://future4prima.eu";

const CRITICAL_CSS = [
  "*{box-sizing:border-box;}",
  "html{scroll-behavior:auto;-webkit-font-smoothing:antialiased;scroll-padding-top:var(--f4p-navbar-height,120px);}",
  "body{margin:0;font-family:var(--vds-font-family,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif);color:var(--vds-color-text-primary,#1d1d1f);background:#f8fafc;min-height:100vh;overflow-x:hidden;}",
  "f4p-navbar,f4p-hero,f4p-project-banner,f4p-prima-banner,f4p-eu-footer,f4p-posts-section,f4p-linkedin-feed,f4p-linkedin-modal,f4p-page-modal,f4p-newsletter-cta,f4p-partner-strip,f4p-document-gallery,vds-posts-slider,vds-post-card,vds-cookie-consent,vds-post-modal{display:block;}",
  "f4p-navbar{min-height:var(--f4p-navbar-height,120px);}",
  "f4p-hero{min-height:100svh;}",
  ":focus-visible{outline:2px solid var(--vds-color-accent,#1370b7);outline-offset:3px;}",
  ".vds-container{width:100%;max-width:var(--vds-max-width,1200px);margin-inline:auto;padding-inline:clamp(20px,5vw,40px);}",
].join("");

function deferStylesheet(href) {
  return `<link rel="preload" href="${href}" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`;
}

function enhanceContentImages(html) {
  if (!html) return "";
  return rewriteRasterToWebp(html).replace(/<img\b([^>]*)>/gi, (match, attrs) => {
    if (/\bwidth\s*=/.test(attrs)) return match;
    const loading = /\bloading\s*=/.test(attrs) ? "" : ' loading="lazy"';
    const decoding = /\bdecoding\s*=/.test(attrs) ? "" : ' decoding="async"';
    return `<img${attrs} width="800" height="450"${loading}${decoding}>`;
  });
}

function postFeaturedImage(post) {
  const src = post.imageWebp || rasterToWebpPath(post.image || "");
  if (!src) return "";
  return `<figure style="margin:24px 0"><img src="${src}" alt="" width="800" height="450" loading="lazy" decoding="async" style="width:100%;height:auto;border-radius:12px"></figure>`;
}

function head(title, desc = "", opts = {}) {
  const t = `${title} — FUTURE4PRIMA`;
  const d = (desc || title).replace(/"/g, "&quot;");
  const pathPart = opts.path ?? "";
  const canonical = `${SITE_ORIGIN}/${pathPart}`;
  const heroPreload = opts.heroPreload
    ? `\n  <link rel="preload" as="image" href="assets/video/poster.webp" type="image/webp" fetchpriority="high">`
    : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t}</title>
  <meta name="description" content="${d}">
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#1370b7">
  <script>(function(){try{localStorage.setItem("vds-lang","en");document.documentElement.lang="en";}catch(e){}})();</script>${heroPreload}
  <link rel="preload" href="assets/fonts/red-hat-display-latin.woff2" as="font" type="font/woff2" crossorigin>
  <style>${CRITICAL_CSS}</style>
  <link rel="stylesheet" href="styles/tokens.css">
  <link rel="stylesheet" href="styles/fonts-f4p.css">
  <link rel="stylesheet" href="styles/tokens-f4p.css">
  <link rel="stylesheet" href="styles/base.css">
  <link rel="stylesheet" href="styles/f4p.css">
  ${deferStylesheet("styles/f4p-sections.css")}
  ${deferStylesheet("styles/f4p-responsive.css")}
  ${deferStylesheet("styles/f4p-modal-content.css")}
</head>`;
}

function foot(depth = 0) {
  const useBase = depth > 0;
  const p = useBase ? "" : (depth ? "../".repeat(depth) : "");
  return `
<f4p-eu-footer></f4p-eu-footer>
<vds-cookie-consent id="cookie-consent"></vds-cookie-consent>
<vds-post-modal id="post-modal"></vds-post-modal>
<f4p-page-modal id="f4p-page-modal"></f4p-page-modal>
<script type="module" src="${p}scripts/f4p-main.js"></script>
</body></html>`;
}

function headPost(title, desc, depth = 1, slug = "") {
  const p = "../".repeat(depth);
  const t = `${title} — FUTURE4PRIMA`;
  const d = (desc || title).replace(/"/g, "&quot;");
  const canonical = slug ? `${SITE_ORIGIN}/posts/${slug}.html` : `${SITE_ORIGIN}/`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${t}</title>
  <meta name="description" content="${d}">
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#1370b7">
  <base href="${p}">
  <script>(function(){try{localStorage.setItem("vds-lang","en");document.documentElement.lang="en";}catch(e){}})();</script>
  <link rel="preload" href="assets/fonts/red-hat-display-latin.woff2" as="font" type="font/woff2" crossorigin>
  <style>${CRITICAL_CSS}</style>
  <link rel="stylesheet" href="styles/tokens.css">
  <link rel="stylesheet" href="styles/fonts-f4p.css">
  <link rel="stylesheet" href="styles/tokens-f4p.css">
  <link rel="stylesheet" href="styles/base.css">
  <link rel="stylesheet" href="styles/f4p.css">
  ${deferStylesheet("styles/f4p-sections.css")}
  ${deferStylesheet("styles/f4p-responsive.css")}
  ${deferStylesheet("styles/f4p-modal-content.css")}
</head>`;
}

function shell(body, bodyAttrs = "", pagePath = "") {
  return `${head("FUTURE4PRIMA", "", { path: pagePath })}
<body${bodyAttrs}>
<f4p-navbar></f4p-navbar>
${body}
${foot()}`;
}

const PAGE_META = {
  overview: ["Overview", "FUTURE4PRIMA project overview and Mediterranean partners"],
  "work-packages": ["Work Packages", "FUTURE4PRIMA work packages WP1–WP7"],
  "advisory-board": ["Advisory Board", "Meet the FUTURE4PRIMA Advisory Board"],
  news: ["News", "Latest FUTURE4PRIMA news"],
  events: ["Events", "FUTURE4PRIMA events and external events"],
  newsletters: ["Newsletters", "Download FUTURE4PRIMA newsletters"],
  outcomes: ["Outcomes", "Project outcomes and policy briefs"],
  dissemination: ["Dissemination", "Dissemination resources"],
  "media-kit": ["Media Kit", "FUTURE4PRIMA media resources"],
  "e-rim": ["E-RIM", "Knowledge & Exploitation Repository for Impact Monitoring"],
  "privacy-policy": ["Privacy Policy", "FUTURE4PRIMA privacy policy"],
  "mailchimp-form": ["Newsletter", "Subscribe to FUTURE4PRIMA newsletter"],
};

function writePage(slug, html) {
  const out = path.join(ROOT, `${slug}.html`);
  fs.writeFileSync(out, html, "utf8");
  console.log("  ", slug + ".html");
}

// --- index.html ---
writePage("index", head("Home", "Strategic plan for R&I in the Euro-Mediterranean region", { path: "", heroPreload: true }) + `
<body>
<f4p-navbar></f4p-navbar>
<f4p-hero video-webm="assets/video/FUTURE4PRIMA.webm" poster="assets/video/poster.webp"></f4p-hero>

<f4p-project-banner></f4p-project-banner>

<f4p-posts-section variant="news"></f4p-posts-section>

<f4p-prima-banner></f4p-prima-banner>

<f4p-posts-section variant="events"></f4p-posts-section>

<section class="f4p-section">
  <div class="vds-container vds-container--wide">
    <f4p-partner-strip></f4p-partner-strip>
  </div>
</section>

<f4p-linkedin-feed></f4p-linkedin-feed>

<f4p-newsletter-cta></f4p-newsletter-cta>

<section class="f4p-section">
  <div class="vds-container">
    <div class="f4p-era-banner">
      <div class="f4p-era-banner__media">
        <a href="https://european-research-area.ec.europa.eu/" target="_blank" rel="noopener">
          <img src="assets/imported/ERA_we-are-part-of-it_3_1.webp" alt="ERA — Supporting the European Research Area" loading="lazy" width="694" height="479" decoding="async">
        </a>
      </div>
      <blockquote class="f4p-era-banner__quote"><p><em>"We support the European Research Area aimed at creating a single, borderless market for research, innovation and technology in the EU"</em></p></blockquote>
    </div>
  </div>
</section>

${foot()}`);

// --- content pages ---
for (const [slug, [title, desc]] of Object.entries(PAGE_META)) {
  if (slug === "news") {
    writePage("news", head(title, desc, { path: "news.html" }) + `
<body data-post-filter="news" class="f4p-page--news">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head">
      <span class="f4p-section-eyebrow">News</span>
      <h1>News</h1>
      <p>Latest updates from FUTURE4PRIMA</p>
    </header>
    <div id="posts-grid" class="f4p-posts-grid"></div>
  </div>
</main>
${foot()}`);
    continue;
  }
  if (slug === "events") {
    writePage("events", head(title, desc, { path: "events.html" }) + `
<body data-post-filter="events" class="f4p-page--events">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head">
      <span class="f4p-section-eyebrow">Events &amp; External</span>
      <h1>Events</h1>
      <p>Workshops, conferences and external events</p>
    </header>
    <div class="f4p-filter-bar" id="filter-bar">
      <button type="button" class="is-active" data-filter="all">All</button>
      <button type="button" data-filter="events">Events</button>
      <button type="button" data-filter="external">External</button>
    </div>
    <div id="posts-grid" class="f4p-posts-grid"></div>
  </div>
</main>
${foot()}`);
    continue;
  }
  if (slug === "e-rim") {
    writePage("e-rim", head(title, desc, { path: "e-rim.html" }) + `
<body>
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head"><h1>E-RIM</h1><p>Knowledge &amp; Exploitation Repository for Impact Monitoring</p></header>
    <f4p-powerbi-embed></f4p-powerbi-embed>
  </div>
</main>
${foot()}`);
    continue;
  }

  const galleryMount = ["outcomes", "dissemination", "media-kit"].includes(slug)
    ? `<f4p-document-gallery page="${slug}"></f4p-document-gallery>`
    : `<p>Loading…</p>`;

  writePage(slug, head(title, desc, { path: `${slug}.html` }) + `
<body data-page-slug="${slug}">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head" style="text-align:left;margin-bottom:32px">
      <h1 style="color:var(--f4p-blue);margin:0">${title}</h1>
    </header>
    <div id="page-content-mount">${galleryMount}</div>
  </div>
</main>
${foot()}`);
}

// --- post detail pages ---
const postsData = JSON.parse(fs.readFileSync(path.join(ROOT, "data/posts.json"), "utf8"));
const postsDir = path.join(ROOT, "posts");
fs.mkdirSync(postsDir, { recursive: true });

for (const post of postsData.posts) {
  const file = path.join(postsDir, `${post.slug}.html`);
  const catLabel = post.categoryId === "external" ? "External Event" : post.categoryId === "events" ? "Event" : "News";
  const safeTitle = post.title.replace(/</g, "&lt;");
  fs.writeFileSync(file, headPost(post.title, post.excerpt, 1, post.slug) + `
<body data-post-id="${post.id}">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <article class="vds-container vds-container--narrow f4p-prose">
    <p class="vds-eyebrow">${catLabel}</p>
    <h1 style="color:var(--f4p-blue)">${safeTitle}</h1>
    ${postFeaturedImage(post)}
    <div class="post-body">${enhanceContentImages(stripFeaturedImageFromContent(post.content, post.image, post.imageWebp, post.id))}</div>
    <p style="margin-top:32px"><a href="${post.categoryId === "news" ? "news" : "events"}.html">← Back to ${post.categoryId === "news" ? "News" : "Events"}</a></p>
  </article>
</main>
${foot(1)}`, "utf8");
}
console.log(`  posts/*.html (${postsData.posts.length} articles)`);

console.log("Build complete.");

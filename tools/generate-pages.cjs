#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function head(title, desc = "") {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — FUTURE4PRIMA</title>
  <meta name="description" content="${desc || title}">
  <meta name="theme-color" content="#1370b7">
  <script>(function(){try{localStorage.setItem("vds-lang","en");document.documentElement.lang="en";}catch(e){}})();</script>
  <link rel="stylesheet" href="styles/tokens.css">
  <link rel="stylesheet" href="styles/tokens-f4p.css">
  <link rel="stylesheet" href="styles/base.css">
  <link rel="stylesheet" href="styles/f4p.css">
</head>`;
}

function shell(body, extra = "") {
  return `${head("PAGE")}
<body${extra}>
<f4p-navbar></f4p-navbar>
${body}
<f4p-eu-footer></f4p-eu-footer>
<vds-back-top id="back-top"></vds-back-top>
<vds-cookie-consent id="cookie-consent"></vds-cookie-consent>
<script type="module" src="scripts/f4p-main.js"></script>
</body>
</html>`;
}

function pageWrap(title, slug, innerExtra = "") {
  return shell(`
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head" style="text-align:left;margin-bottom:32px">
      <h1 class="vds-h2" style="color:var(--f4p-blue)">${title}</h1>
    </header>
    <div id="page-content-mount"${innerExtra}><p>Loading…</p></div>
  </div>
</main>`, ` data-page-slug="${slug}"`);
}

const pages = JSON.parse(fs.readFileSync(path.join(ROOT, "data/pages-content.json"), "utf8"));

const PAGE_META = {
  overview: ["Overview", "FUTURE4PRIMA project overview and partners"],
  "work-packages": ["Work Packages", "FUTURE4PRIMA work packages"],
  "advisory-board": ["Advisory Board", "Meet the FUTURE4PRIMA Advisory Board"],
  news: ["News", "Latest FUTURE4PRIMA news"],
  events: ["Events", "FUTURE4PRIMA events"],
  newsletters: ["Newsletters", "FUTURE4PRIMA newsletters"],
  outcomes: ["Outcomes", "Project outcomes and publications"],
  dissemination: ["Dissemination", "Dissemination activities"],
  "media-kit": ["Media Kit", "FUTURE4PRIMA media resources"],
  "e-rim": ["E-RIM", "European Research Inventory Mediterranean"],
  "privacy-policy": ["Privacy Policy", "Privacy policy"],
  "mailchimp-form": ["Newsletter", "Subscribe to FUTURE4PRIMA newsletter"],
};

for (const [slug, meta] of Object.entries(PAGE_META)) {
  const [title, desc] = meta;
  let html;
  if (slug === "news") {
    html = head(title, desc).replace("PAGE", title) + `
<body data-post-filter="news">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head"><h1>News</h1><p>Latest updates from FUTURE4PRIMA</p></header>
    <div id="posts-grid" class="f4p-posts-grid"></div>
  </div>
</main>
<f4p-eu-footer></f4p-eu-footer>
<vds-back-top id="back-top"></vds-back-top>
<vds-cookie-consent id="cookie-consent"></vds-cookie-consent>
<script type="module" src="scripts/f4p-main.js"></script>
</body></html>`;
  } else if (slug === "events") {
    html = head(title, desc).replace("PAGE", title) + `
<body data-post-filter="events">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head"><h1>Events</h1><p>Workshops, conferences and external events</p></header>
    <div class="f4p-filter-bar" id="filter-bar">
      <button type="button" class="is-active" data-filter="all">All</button>
      <button type="button" data-filter="events">Events</button>
      <button type="button" data-filter="external">External</button>
    </div>
    <div id="posts-grid" class="f4p-posts-grid"></div>
  </div>
</main>
<f4p-eu-footer></f4p-eu-footer>
<vds-back-top id="back-top"></vds-back-top>
<vds-cookie-consent id="cookie-consent"></vds-cookie-consent>
<script type="module" src="scripts/f4p-main.js"></script>
</body></html>`;
  } else if (slug === "e-rim") {
    html = head(title, desc).replace("PAGE", title) + `
<body>
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head"><h1>E-RIM</h1><p>Knowledge &amp; Exploitation Repository for Impact Monitoring</p></header>
    <div class="f4p-pbi-wrap">
      <iframe title="E-RIM Power BI dashboard" loading="lazy" allowfullscreen
        src="https://app.powerbi.com/view?r=eyJrIjoiMjE3MTVhMmMtNjkxNS00NjkwLWE0OTAtYmFlZDc5NTNlZGE4IiwidCI6IjdhNzM2ZDlkLWQ3NDMtNDVlMC1iMTk3LTRjYWM5NTNkMTI3YiIsImMiOjl9"></iframe>
    </div>
  </div>
</main>
<f4p-eu-footer></f4p-eu-footer>
<vds-back-top id="back-top"></vds-back-top>
<vds-cookie-consent id="cookie-consent"></vds-cookie-consent>
<script type="module" src="scripts/f4p-main.js"></script>
</body></html>`;
  } else if (slug === "mailchimp-form") {
    html = head(title, desc).replace("PAGE", title) + `
<body data-page-slug="mailchimp-form">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head"><h1>Subscribe to Newsletter</h1></header>
    <div id="page-content-mount"></div>
    <p style="margin-top:24px"><a class="f4p-btn f4p-btn--orange" href="https://future4prima.us11.list-manage.com/subscribe/post?u=placeholder" target="_blank" rel="noopener">Open Mailchimp form</a></p>
  </div>
</main>
<f4p-eu-footer></f4p-eu-footer>
<vds-back-top id="back-top"></vds-back-top>
<vds-cookie-consent id="cookie-consent"></vds-cookie-consent>
<script type="module" src="scripts/f4p-main.js"></script>
</body></html>`;
  } else {
    html = head(title, desc).replace("PAGE", title) + pageWrap(title, slug).split(head("PAGE"))[1];
    if (!html.includes("<!DOCTYPE")) {
      html = head(title, desc).replace("PAGE", title) + `
<body data-page-slug="${slug}">
<f4p-navbar></f4p-navbar>
<main class="f4p-page-content">
  <div class="vds-container">
    <header class="f4p-section-head" style="text-align:left;margin-bottom:32px">
      <h1 class="vds-h2" style="color:var(--f4p-blue)">${title}</h1>
    </header>
    <div id="page-content-mount"><p>Loading…</p></div>
  </div>
</main>
<f4p-eu-footer></f4p-eu-footer>
<vds-back-top id="back-top"></vds-back-top>
<vds-cookie-consent id="cookie-consent"></vds-cookie-consent>
<script type="module" src="scripts/f4p-main.js"></script>
</body></html>`;
    }
  }
  const out = path.join(ROOT, `${slug}.html`);
  fs.writeFileSync(out, html, "utf8");
  console.log("Wrote", out);
}

console.log("Done generating pages");

#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { decodeEntities, stripTags, buildUrlMap, cleanElementorHtml } = require("./wp-html-clean.cjs");

const ROOT = path.resolve(__dirname, "..");
const pagesRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "import/raw/pages.json"), "utf8"));
const urlMap = buildUrlMap(path.join(ROOT, "import/raw/media-download-log.json"));

const SLUG_MAP = {
  overview: "overview",
  "work-packages": "work-packages",
  "advisory-board": "advisory-board",
  news: "news",
  events: "events",
  newsletters: "newsletters",
  outcomes: "outcomes",
  dissemination: "dissemination",
  "media-kit": "media-kit",
  kers: "e-rim",
  "privacy-policy": "privacy-policy",
  "mailchimp-form": "mailchimp-form",
};

const SKIP = new Set(["homepage", "posts", "test-elementor", "sample-page"]);

const pages = {};
for (const p of pagesRaw) {
  if (p.status !== "publish" || SKIP.has(p.slug)) continue;
  const outSlug = SLUG_MAP[p.slug] || p.slug;
  const title = decodeEntities(stripTags(p.title?.rendered || outSlug));
  const html = cleanElementorHtml(p.content?.rendered || "", urlMap);
  if (!html && outSlug !== "e-rim") continue;
  pages[outSlug] = { title, html, wpSlug: p.slug };
}

const outPath = path.join(ROOT, "data/pages-content.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(pages, null, 2), "utf8");
console.log(`Exported ${Object.keys(pages).length} pages → ${outPath}`);

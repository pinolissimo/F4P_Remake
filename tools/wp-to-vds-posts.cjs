#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const { decodeEntities, stripTags, buildUrlMap, resolveImageUrl, cleanElementorHtml, rasterToWebpPath } = require("./wp-html-clean.cjs");

const ROOT = path.resolve(__dirname, "..");
const postsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "import/raw/posts.json"), "utf8"));
const mediaRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "import/raw/media.json"), "utf8"));
const urlMap = buildUrlMap(path.join(ROOT, "import/raw/media-download-log.json"));

const mediaById = new Map(mediaRaw.map((m) => [m.id, m]));

const WP_CAT = { 1: "news", 3: "events", 8: "external" };

const categories = [
  { id: "news", label: "News", slug: "news" },
  { id: "events", label: "Events", slug: "events" },
  { id: "external", label: "External", slug: "external" },
];

function mapCategory(wpCats) {
  const ids = Array.isArray(wpCats) ? wpCats : [];
  if (ids.includes(8)) return "external";
  if (ids.includes(3)) return "events";
  return "news";
}
/* events page lists categoryId events + external */

function featuredImage(post) {
  const fm = post.featured_media;
  if (!fm) return "";
  const m = mediaById.get(fm);
  if (!m) return "";
  const src = m.source_url || m.guid?.rendered || "";
  return resolveImageUrl(src, urlMap);
}

function firstContentImage(html) {
  const m = String(html).match(/src="([^"]+)"/i);
  return m ? resolveImageUrl(m[1], urlMap) : "";
}

const posts = postsRaw
  .filter((p) => p.status === "publish")
  .map((p) => {
    const title = decodeEntities(stripTags(p.title?.rendered || ""));
    const rawExcerpt = p.excerpt?.rendered || "";
    const excerpt = stripTags(rawExcerpt).replace(/\s*\[&hellip;\]\s*/i, "…").slice(0, 220);
    const content = cleanElementorHtml(p.content?.rendered || "", urlMap);
    let image = featuredImage(p);
    if (!image) image = firstContentImage(p.content?.rendered || "");

    return {
      id: p.id,
      categoryId: mapCategory(p.categories),
      title,
      excerpt,
      image: image ? rasterToWebpPath(image) : "assets/imported/CYPRUS-24-6.webp",
      content,
      slug: p.slug,
      status: "published",
      publishedAt: p.date,
      url: `${p.slug}.html`,
    };
  })
  .sort((a, b) => b.id - a.id);

const out = {
  meta: { version: 2, updatedAt: new Date().toISOString(), source: "future4prima.eu" },
  categories,
  posts,
};

const outPath = path.join(ROOT, "data/posts.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(out, null, 2), "utf8");

console.log(`Converted ${posts.length} posts → ${outPath}`);
console.log(`  news: ${posts.filter((p) => p.categoryId === "news").length}`);
console.log(`  events: ${posts.filter((p) => p.categoryId === "events").length}`);
console.log(`  external: ${posts.filter((p) => p.categoryId === "external").length}`);

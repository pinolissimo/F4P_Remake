"use strict";

const fs = require("fs");
const path = require("path");

const BASE = "https://future4prima.eu";
const RAW_DIR = path.join(__dirname, "..", "import", "raw");
const ASSETS_DIR = path.join(__dirname, "..", "assets", "imported");
const PER_PAGE = 100;

const ENDPOINTS = [
  { key: "posts", url: `${BASE}/wp-json/wp/v2/posts?per_page=${PER_PAGE}&context=view` },
  { key: "pages", url: `${BASE}/wp-json/wp/v2/pages?per_page=${PER_PAGE}&context=view` },
  { key: "media", url: `${BASE}/wp-json/wp/v2/media?per_page=${PER_PAGE}` },
  { key: "categories", url: `${BASE}/wp-json/wp/v2/categories?per_page=${PER_PAGE}` },
];

async function fetchJsonPage(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "F4P-remake-wp-export/1.0" },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} ${url}: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  const total = Number(res.headers.get("X-WP-Total") || data.length);
  const totalPages = Number(res.headers.get("X-WP-TotalPages") || 1);
  return { data, total, totalPages };
}

async function fetchAllPaged(baseUrl) {
  const all = [];
  let page = 1;
  let totalPages = 1;
  let total = 0;
  while (page <= totalPages) {
    const sep = baseUrl.includes("?") ? "&" : "?";
    const url = `${baseUrl}${sep}page=${page}`;
    const result = await fetchJsonPage(url);
    all.push(...result.data);
    totalPages = result.totalPages;
    total = result.total;
    console.log(`  page ${page}/${totalPages} (+${result.data.length})`);
    page += 1;
  }
  return { items: all, total };
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function basenameFromUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    const base = path.basename(u.pathname);
    return base || `file-${Date.now()}`;
  } catch {
    return `file-${Date.now()}`;
  }
}

function extractImgUrlsFromHtml(html) {
  if (!html || typeof html !== "string") return [];
  const urls = [];
  const re = /<img[^>]+src=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (m[1].includes("future4prima.eu/wp-content/uploads")) urls.push(m[1]);
  }
  return urls;
}

function pickBestMediaUrl(mediaItem) {
  if (!mediaItem) return null;
  return mediaItem.source_url || mediaItem.guid?.rendered || null;
}

async function downloadFile(url, destPath) {
  const res = await fetch(url, {
    headers: { "User-Agent": "F4P-remake-wp-export/1.0" },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  ensureDir(path.dirname(destPath));
  fs.writeFileSync(destPath, buf);
  return buf.length;
}

async function exportJson() {
  ensureDir(RAW_DIR);
  const counts = {};
  const errors = [];

  for (const ep of ENDPOINTS) {
    console.log(`Export ${ep.key}...`);
    try {
      const { items, total } = await fetchAllPaged(ep.url);
      const out = path.join(RAW_DIR, `${ep.key}.json`);
      fs.writeFileSync(out, JSON.stringify(items, null, 2), "utf8");
      counts[ep.key] = { exported: items.length, apiTotal: total };
      console.log(`  saved ${items.length} -> ${out}`);
    } catch (e) {
      errors.push({ endpoint: ep.key, message: String(e.message || e) });
      console.error(`  ERROR ${ep.key}:`, e.message || e);
    }
  }

  const meta = {
    timestamp: new Date().toISOString(),
    source: BASE,
    endpoints: ENDPOINTS.map((e) => e.url.split("&page=")[0]),
    counts,
    errors,
  };
  fs.writeFileSync(path.join(RAW_DIR, "export-meta.json"), JSON.stringify(meta, null, 2), "utf8");
  return meta;
}

async function downloadMedia() {
  ensureDir(ASSETS_DIR);
  const posts = JSON.parse(fs.readFileSync(path.join(RAW_DIR, "posts.json"), "utf8"));
  const pages = JSON.parse(fs.readFileSync(path.join(RAW_DIR, "pages.json"), "utf8"));
  const media = JSON.parse(fs.readFileSync(path.join(RAW_DIR, "media.json"), "utf8"));

  const mediaById = new Map(media.map((m) => [m.id, m]));
  const urlSet = new Map();

  function addUrl(url, tag) {
    if (!url || !url.includes("/wp-content/uploads/")) return;
    const clean = url.split("?")[0];
    if (!urlSet.has(clean)) urlSet.set(clean, new Set());
    urlSet.get(clean).add(tag);
  }

  for (const p of posts) {
    if (p.featured_media) {
      const m = mediaById.get(p.featured_media);
      const u = pickBestMediaUrl(m);
      if (u) addUrl(u, `featured-post-${p.id}`);
    }
    for (const u of extractImgUrlsFromHtml(p.content?.rendered)) addUrl(u, `inline-post-${p.id}`);
  }

  for (const pg of pages) {
    if (pg.featured_media) {
      const m = mediaById.get(pg.featured_media);
      const u = pickBestMediaUrl(m);
      if (u) addUrl(u, `featured-page-${pg.id}`);
    }
    for (const u of extractImgUrlsFromHtml(pg.content?.rendered)) addUrl(u, `inline-page-${pg.id}`);
    const slug = (pg.slug || "").toLowerCase();
    if (slug === "home" || slug === "homepage" || pg.id === 2) {
      for (const u of extractImgUrlsFromHtml(pg.content?.rendered)) addUrl(u, "homepage-hero");
    }
  }

  const homeCandidates = pages.filter((pg) => {
    const s = (pg.slug || "").toLowerCase();
    return s === "home" || s === "homepage" || pg.link === `${BASE}/` || pg.link === `${BASE}`;
  });
  for (const pg of homeCandidates) {
    for (const u of extractImgUrlsFromHtml(pg.content?.rendered)) addUrl(u, "homepage");
  }

  const front = pages.find((pg) => pg.slug === "home" || pg.slug === "homepage");
  if (front) console.log(`Homepage page: id=${front.id} slug=${front.slug}`);

  let downloaded = 0;
  let skipped = 0;
  let failed = 0;
  const log = [];

  for (const [url, tags] of urlSet) {
    const name = basenameFromUrl(url);
    const dest = path.join(ASSETS_DIR, name);
    if (fs.existsSync(dest)) {
      skipped += 1;
      log.push({ url, dest: name, status: "exists", tags: [...tags] });
      continue;
    }
    try {
      const bytes = await downloadFile(url, dest);
      downloaded += 1;
      log.push({ url, dest: name, status: "ok", bytes, tags: [...tags] });
      if (downloaded % 10 === 0) console.log(`  downloaded ${downloaded}...`);
    } catch (e) {
      failed += 1;
      log.push({ url, dest: name, status: "error", error: String(e.message || e), tags: [...tags] });
    }
  }

  const mediaLog = {
    timestamp: new Date().toISOString(),
    mediaApiTotal: media.length,
    uniqueUrlsQueued: urlSet.size,
    downloaded,
    skippedExisting: skipped,
    failed,
    homepagePage: front ? { id: front.id, slug: front.slug, link: front.link } : null,
    items: log,
  };
  fs.writeFileSync(path.join(RAW_DIR, "media-download-log.json"), JSON.stringify(mediaLog, null, 2), "utf8");
  console.log(`Media: API total=${media.length}, queued=${urlSet.size}, downloaded=${downloaded}, skipped=${skipped}, failed=${failed}`);
  return mediaLog;
}

async function main() {
  const mode = process.argv[2] || "all";
  if (mode === "json" || mode === "all") {
    const meta = await exportJson();
    if (meta.errors.length) process.exitCode = 1;
  }
  if (mode === "media" || mode === "all") {
    await downloadMedia();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

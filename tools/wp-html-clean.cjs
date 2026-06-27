"use strict";

/**
 * Shared Elementor → clean HTML utilities for F4P WP export.
 */

const WP_ORIGIN = "https://future4prima.eu";

function decodeEntities(s) {
  return String(s || "")
    .replace(/&#8217;/g, "'")
    .replace(/&#8216;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#8211;/g, "–")
    .replace(/&#8212;/g, "—")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#038;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\[&hellip;\]/g, "…")
    .replace(/&#8230;/g, "…");
}

function stripTags(html) {
  return decodeEntities(String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function buildUrlMap(logPath) {
  const fs = require("fs");
  const log = JSON.parse(fs.readFileSync(logPath, "utf8"));
  const map = new Map();
  for (const item of log.items || []) {
    if (item.url && item.dest) map.set(item.url, `assets/imported/${item.dest}`);
    try {
      const u = new URL(item.url);
      const base = `${u.origin}${u.pathname}`;
      if (!map.has(base)) map.set(base, `assets/imported/${item.dest}`);
    } catch (_) {}
  }
  return map;
}

function resolveImageUrl(url, urlMap) {
  if (!url) return url;
  const clean = url.split("?")[0];
  if (urlMap.has(clean)) return urlMap.get(clean);
  if (urlMap.has(url)) return urlMap.get(url);
  try {
    const u = new URL(clean);
    const base = `${u.origin}${u.pathname}`;
    if (urlMap.has(base)) return urlMap.get(base);
    const leaf = u.pathname.split("/").pop();
    for (const [k, v] of urlMap) {
      if (k.includes(leaf)) return v;
    }
  } catch (_) {}
  return url;
}

function localizeLinks(html, urlMap) {
  let out = html;
  out = out.replace(/https?:\/\/future4prima\.eu\/wp-content\/uploads\/[^"'\s)]+/gi, (m) => resolveImageUrl(m, urlMap));
  out = out.replace(/href="https:\/\/future4prima\.eu\/([^"]*?)"/gi, (_, path) => {
    const p = path.replace(/\/$/, "");
    if (/\.(pdf|doc|docx|zip)$/i.test(p)) {
      const resolved = resolveImageUrl(`https://future4prima.eu/${p}`, urlMap);
      return `href="${resolved}"`;
    }
    const slug = p.split("/").pop() || "";
    const pageMap = {
      "": "index.html",
      overview: "overview.html",
      "work-packages": "work-packages.html",
      "advisory-board": "advisory-board.html",
      news: "news.html",
      events: "events.html",
      newsletters: "newsletters.html",
      outcomes: "outcomes.html",
      dissemination: "dissemination.html",
      "media-kit": "media-kit.html",
      kers: "e-rim.html",
      "privacy-policy": "privacy-policy.html",
      "mailchimp-form": "mailchimp-form.html",
    };
    if (pageMap[p] || pageMap[slug]) return `href="${pageMap[p] || pageMap[slug]}"`;
    if (p.startsWith("category/")) return `href="${p.includes("events") ? "events.html" : "news.html"}"`;
    if (slug) return `href="posts/${slug}.html"`;
    return `href="index.html"`;
  });
  return out;
}

function stripAllAttrs(tag, html) {
  const re = new RegExp(`<${tag}\\b[^>]*>`, "gi");
  return html.replace(re, `<${tag}>`);
}

function keepAttrs(tag, html, allowed) {
  const re = new RegExp(`<${tag}\\b([^>]*)>`, "gi");
  return html.replace(re, (_, attrs) => {
    const kept = [];
    for (const name of allowed) {
      const m = attrs.match(new RegExp(`${name}=("([^"]*)"|'([^']*)')`, "i"));
      if (m) kept.push(`${name}="${(m[2] || m[3] || "").replace(/"/g, "&quot;")}"`);
    }
    return kept.length ? `<${tag} ${kept.join(" ")}>` : `<${tag}>`;
  });
}

function imageBasename(url) {
  if (!url) return "";
  return String(url).split("?")[0].split("#")[0].split("/").pop().toLowerCase();
}

function normalizeImageRef(url) {
  if (!url) return "";
  return String(url).replace(/^\/+/, "").split("?")[0].split("#")[0].toLowerCase();
}

function collectFeaturedImageRefs(image, imageWebp, postId) {
  const refs = new Set();
  for (const candidate of [image, imageWebp, postId ? `assets/images/posts/${postId}.webp` : ""]) {
    if (!candidate) continue;
    refs.add(normalizeImageRef(candidate));
    const base = imageBasename(candidate);
    if (base) refs.add(base);
  }
  return refs;
}

function srcMatchesFeatured(src, refs) {
  if (!src || !refs.size) return false;
  if (refs.has(normalizeImageRef(src))) return true;
  const base = imageBasename(src);
  return !!(base && refs.has(base));
}

function stripFeaturedImageFromContent(html, image, imageWebp, postId) {
  if (!html || typeof html !== "string") return "";
  if (!image && !imageWebp && !postId) return html;

  const refs = collectFeaturedImageRefs(image, imageWebp, postId);
  if (!refs.size) return html;

  let out = html.replace(/<img\b[^>]*>/gi, (tag) => {
    const match = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    return match && srcMatchesFeatured(match[1], refs) ? "" : tag;
  });

  for (let i = 0; i < 10; i += 1) {
    const prev = out;
    out = out.replace(/<(div|span|figure|p)>\s*<\/\1>/gi, "");
    if (out === prev) break;
  }

  return out.trim();
}

function cleanElementorHtml(raw, urlMap) {
  let html = decodeEntities(String(raw || ""));

  html = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "");
  html = html.replace(/<link[^>]*>/gi, "");
  html = html.replace(/<svg[\s\S]*?<\/svg>/gi, "");

  html = html.replace(/<script[^>]*>[\s\S]*?document\.querySelector\([^]*?<\/script>/gi, "");
  html = html.replace(/<script[^>]*src="[^"]*(?:elfsight|platform\.js|googletagmanager)[^"]*"[^>]*><\/script>/gi, "");

  html = html.replace(/<div[^>]*class="[^"]*premium-person-social-list[^"]*"[\s\S]*?<\/ul>/gi, "");
  html = html.replace(/<h4[^>]*>\s*<span>Member \d+<\/span>\s*<\/h4>/gi, "");
  html = html.replace(/<p>\s*Add Your Tooltip Text Here\s*<\/p>/gi, "");

  html = html.replace(/<div[^>]*data-message-author-role="assistant"[^>]*>/gi, "<div>");
  html = html.replace(/<div[^>]*class="[^"]*markdown prose[^"]*"[^>]*>/gi, "<div>");
  html = html.replace(/<div[^>]*class="[^"]*flex max-w-full[^"]*"[^>]*>/gi, "<div>");
  html = html.replace(/<div[^>]*class="[^"]*min-h-8 text-message[^"]*"[^>]*>/gi, "<div>");

  html = keepAttrs("img", html, ["src", "alt", "title"]);
  html = keepAttrs("a", html, ["href", "target", "rel"]);
  html = keepAttrs("iframe", html, ["src", "title", "allowfullscreen"]);
  html = keepAttrs("input", html, ["type", "name", "id", "value", "required", "class"]);
  html = keepAttrs("form", html, ["action", "method", "id", "name", "target", "class"]);
  html = keepAttrs("label", html, ["for"]);
  html = keepAttrs("button", html, ["type", "class"]);

  ["div", "span", "section", "article", "figure", "figcaption", "i", "ul", "ol", "li", "h1", "h2", "h3", "h4", "h5", "h6", "p", "table", "tr", "td", "th", "tbody", "thead", "fieldset"].forEach((t) => {
    html = stripAllAttrs(t, html);
  });

  html = html.replace(/<img([^>]*?)>/gi, (tag) => {
    if (!/loading=/i.test(tag)) return tag.replace("<img", '<img loading="lazy"');
    return tag;
  });

  html = localizeLinks(html, urlMap);

  html = html.replace(/<div>\s*<\/div>/gi, "");
  html = html.replace(/\n[\t ]+\n/g, "\n");
  html = html.replace(/\n{3,}/g, "\n\n");

  return html.trim();
}

function rasterToWebpPath(url) {
  if (!url || typeof url !== "string") return url;
  if (/\.webp(\?|#|$)/i.test(url)) return url;
  if (!/\.(jpe?g|png)(\?|#|$)/i.test(url)) return url;
  return url.replace(/\.(jpe?g|png)(\?[^"'#]*)?(#.*)?$/i, ".webp$2$3");
}

function rewriteRasterToWebp(html) {
  if (!html || typeof html !== "string") return "";
  return html.replace(/(\b(?:src|href)\s*=\s*["'])([^"']+)(["'])/gi, (match, pre, url, suf) => {
    return `${pre}${rasterToWebpPath(url)}${suf}`;
  });
}

module.exports = {
  WP_ORIGIN,
  decodeEntities,
  stripTags,
  buildUrlMap,
  resolveImageUrl,
  localizeLinks,
  stripFeaturedImageFromContent,
  cleanElementorHtml,
  rasterToWebpPath,
  rewriteRasterToWebp,
};

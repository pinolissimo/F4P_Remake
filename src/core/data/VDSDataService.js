/**
 * VDS Engine 5 — Posts Data Service
 * Fetch posts JSON with cache, i18n suffix, category enrichment, draft filtering.
 */

import { VDSLanguageManager } from "./VDSLanguageManager.js";

const BASE_DATA_URL = "./data/posts";
const TTL = 60 * 1000;

let cache = {
  payload: null,
  fetchedAt: 0,
  promise: null,
  lang: null,
  includeDrafts: false
};

function cacheLangSuffix() {
  const lang = VDSLanguageManager.getLanguage();
  return lang === VDSLanguageManager.DEFAULT_LANGUAGE ? "" : `_${lang}`;
}

window.addEventListener("vds-lang-changed", (e) => {
  const next = e.detail?.language || cacheLangSuffix();
  if (cache.lang && cache.lang === next) return;
  clearDataCache();
});

if (typeof window !== "undefined") {
  window.addEventListener("focus", () => clearDataCache());
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) clearDataCache();
  });
}

function isFresh() {
  return cache.payload && (Date.now() - cache.fetchedAt) < TTL;
}

function enrichPosts(payload) {
  const categories = Array.isArray(payload?.categories) ? payload.categories : [];
  const categoryMap = new Map(categories.map((cat) => [cat.id, cat]));
  const posts = Array.isArray(payload?.posts) ? payload.posts : [];

  return posts.map((post) => {
    const cat = post.categoryId ? categoryMap.get(post.categoryId) : null;
    return {
      ...post,
      category: post.category || cat?.label || "Focus",
      categorySlug: cat?.slug || post.categoryId || "focus"
    };
  });
}

function filterPublished(posts, includeDrafts) {
  if (includeDrafts) return posts;
  return posts.filter((post) => post.status !== "draft");
}

function getPostRecencyValue(post) {
  const id = Number(post?.id);
  if (Number.isFinite(id) && id > 0) return id;

  const dateFields = [post?.updatedAt, post?.publishedAt, post?.date, post?.createdAt];
  for (const value of dateFields) {
    if (!value) continue;
    const ts = Date.parse(value);
    if (Number.isFinite(ts)) return ts;
  }

  return 0;
}

export function sortPostsByRecency(posts) {
  if (!Array.isArray(posts) || posts.length < 2) return Array.isArray(posts) ? [...posts] : [];
  return [...posts].sort((a, b) => getPostRecencyValue(b) - getPostRecencyValue(a));
}

export const SLIDER_POST_LIMIT = 6;

export async function getRecentPosts(limit = SLIDER_POST_LIMIT, force = false, options = {}) {
  const posts = await getPosts(force, options);
  return posts.slice(0, Math.max(0, limit));
}

async function fetchPostsPayload(suffix) {
  const dataUrl = `${BASE_DATA_URL}${suffix}.json`;
  let res = await fetch(dataUrl, { headers: { "Cache-Control": "no-cache" } });
  if (!res.ok && suffix) {
    res = await fetch(`${BASE_DATA_URL}.json`, { headers: { "Cache-Control": "no-cache" } });
    suffix = "";
  }
  if (!res.ok) throw new Error(`Errore caricamento dati: ${res.status}`);
  return { payload: await res.json(), suffix };
}

async function loadPayload(force = false, options = {}) {
  const { includeDrafts = false } = options;
  const suffix = cacheLangSuffix();

  if (!force && isFresh() && cache.lang === suffix && cache.includeDrafts === includeDrafts) {
    return cache.payload;
  }
  if (!force && cache.promise && cache.lang === suffix) return cache.promise;

  const pending = fetchPostsPayload(suffix)
    .then(({ payload, suffix: effectiveSuffix }) => {
      const enriched = enrichPosts(payload);
      cache.payload = {
        meta: payload?.meta || {},
        categories: Array.isArray(payload?.categories) ? payload.categories : [],
        posts: sortPostsByRecency(filterPublished(enriched, includeDrafts))
      };
      cache.includeDrafts = includeDrafts;
      cache.lang = effectiveSuffix;
      cache.fetchedAt = Date.now();
      cache.promise = null;
      return cache.payload;
    })
    .catch((err) => {
      cache.promise = null;
      throw err;
    });

  cache.lang = suffix;
  cache.promise = pending;
  return pending;
}

export async function getPayload(force = false, options = {}) {
  return loadPayload(force, options);
}

export async function getPosts(force = false, options = {}) {
  return (await loadPayload(force, options)).posts;
}

export async function getCategories(force = false, options = {}) {
  return (await loadPayload(force, options)).categories;
}

export async function getPostById(id, force = false, options = {}) {
  const posts = await getPosts(force, options);
  const numeric = Number(id);
  return posts.find((post) => Number(post.id) === numeric) || null;
}

export function clearDataCache() {
  cache = { payload: null, fetchedAt: 0, promise: null, lang: null, includeDrafts: false };
}

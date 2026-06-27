/**
 * FUTURE4PRIMA — site bootstrap
 */
import "./f4p-lang.js";
import "../components/base-component.js";
import { F4pPageModal } from "../components/f4p-page-modal.js";
import "../components/f4p-navbar.js";
import "../components/f4p-eu-footer.js";
import "../components/f4p-hero.js";
import "../components/f4p-project-banner.js";
import "../components/f4p-prima-banner.js";
import "../components/f4p-newsletter-cta.js";
import "../components/f4p-flip-card.js";
import "../components/f4p-powerbi-embed.js";
import "../components/f4p-partner-strip.js";
import "../components/f4p-partners-map.js";
import "./posts-loader.js";
import "../components/f4p-posts-section.js";
import "../components/f4p-linkedin-feed.js";
import "../components/f4p-document-gallery.js";
import "../components/vds-cookie-consent.js";

const DOCUMENT_GALLERY_PAGES = ["outcomes", "dissemination", "media-kit"];

const BOARD_LINKEDIN_ICON = `<span class="f4p-board-card__linkedin" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="currentColor" focusable="false"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg></span>`;

let boardLinkedInMapPromise;

function boardNameKey(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function normalizeLinkedInUrl(url) {
  const raw = String(url || "").trim();
  if (!raw || raw === "#" || raw.startsWith("#")) return "";
  if (!/linkedin\.com/i.test(raw)) return "";
  return raw.replace(/^http:\/\//i, "https://");
}

function extractLinkedInFromPersonEl(el) {
  const linkedinAnchor = el.querySelector(".premium-person-linkedin a[href], a[href*='linkedin.com']");
  const fromDom = normalizeLinkedInUrl(linkedinAnchor?.getAttribute("href"));
  if (fromDom) return fromDom;
  return "";
}

function resolveBoardLinkedIn(name, el, fallbackMap) {
  const fromDom = extractLinkedInFromPersonEl(el);
  if (fromDom) return fromDom;
  const key = boardNameKey(name);
  for (const [memberName, url] of Object.entries(fallbackMap || {})) {
    if (boardNameKey(memberName) === key) return normalizeLinkedInUrl(url);
  }
  return "";
}

function loadBoardLinkedInMap() {
  if (!boardLinkedInMapPromise) {
    const base = document.querySelector('script[src*="f4p-main"]')?.src.replace(/scripts\/f4p-main\.js.*$/, "") || "./";
    boardLinkedInMapPromise = fetch(new URL("data/advisory-board-linkedin.json", base).href)
      .then((res) => (res.ok ? res.json() : {}))
      .catch(() => ({}));
  }
  return boardLinkedInMapPromise;
}

function wrapBoardCardAsLink(el, url, name) {
  if (el.tagName === "A") {
    el.href = url;
    el.classList.add("f4p-board-card--link");
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
    el.setAttribute("aria-label", `${name} — LinkedIn profile`);
    return;
  }
  const link = document.createElement("a");
  link.className = `${el.className} f4p-board-card--link`.trim();
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.setAttribute("aria-label", `${name} — LinkedIn profile`);
  while (el.firstChild) link.appendChild(el.firstChild);
  el.replaceWith(link);
  if (!link.querySelector(".f4p-board-card__linkedin")) {
    const body = link.querySelector(".f4p-board-card__body, .premium-person-info-container");
    if (body) body.insertAdjacentHTML("beforeend", BOARD_LINKEDIN_ICON);
  }
}

import { getPosts } from "../src/core/data/VDSDataService.js";

const LS_THEME = "vds-theme";
const GA_ID = "G-PLACEHOLDER";

function setupTheme() {
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem(LS_THEME); } catch (_) {}
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
}

function setupCookieConsent() {
  const el = document.getElementById("cookie-consent");
  if (!el) return;
  el.content = {
    title: "Cookie preferences",
    description: "We use essential cookies and, with your consent, analytics to improve this site.",
    acceptAll: "Accept all",
    rejectOptional: "Reject optional",
    save: "Save preferences",
    manage: "Manage cookies",
    essential: "Essential",
    essentialDesc: "Required for basic site functionality.",
    analytics: "Analytics",
    analyticsDesc: "Help us understand how visitors use the site (Google Analytics).",
    privacyLink: { label: "Privacy Policy", href: "privacy-policy.html" },
  };
}

function loadGaIfConsented() {
  try {
    const raw = localStorage.getItem("vds-cookie-consent");
    if (!raw) return;
    const p = JSON.parse(raw);
    if (!p?.analytics) return;
    if (window.__f4pGaLoaded) return;
    window.__f4pGaLoaded = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
  } catch (_) {}
}

let _modalReady;
async function openPostModal(post) {
  if (!_modalReady) _modalReady = import("../src/components/editorial/vds-post-modal/vds-post-modal.js");
  await _modalReady;
  const modal = document.getElementById("post-modal");
  if (modal) {
    modal.post = post;
    modal.open();
  }
}

function categoryLabel(post) {
  if (post.categoryId === "external") return "Events External";
  if (post.categoryId === "events") return "Events";
  return "News";
}

function enrichPost(post) {
  return { ...post, category: categoryLabel(post) };
}

async function initHomeSliders() {
  /* Homepage sliders are handled by <f4p-posts-section> */
  const legacyNews = document.getElementById("news-slider");
  const legacyEvents = document.getElementById("events-slider");
  if (!legacyNews && !legacyEvents) return;

  const all = await getPosts();
  const news = all.filter((p) => p.categoryId === "news").slice(0, 9).map(enrichPost);
  const events = all.filter((p) => p.categoryId === "events" || p.categoryId === "external").slice(0, 6).map(enrichPost);

  if (legacyNews) {
    legacyNews.setAttribute("hide-header", "");
    legacyNews.posts = news;
  }
  if (legacyEvents) {
    legacyEvents.setAttribute("hide-header", "");
    legacyEvents.posts = events;
  }
}

function wirePostCards(container) {
  if (!container) return;
  container.addEventListener("click", async (e) => {
    const card = e.target.closest("vds-post-card");
    if (!card?.data?.id) return;
    const slug = card.data.slug;
    if (slug) {
      const prefix = window.location.pathname.includes("/posts/") ? "" : "posts/";
      window.location.href = `${prefix}${slug}.html`;
    }
  });
}

async function initPostsPage() {
  const grid = document.getElementById("posts-grid");
  if (!grid) return;

  const filter = document.body.dataset.postFilter || "news";
  const all = await getPosts();
  const items = filter === "events"
    ? all.filter((p) => p.categoryId === "events" || p.categoryId === "external")
    : all.filter((p) => p.categoryId === "news");

  const render = (list) => {
    grid.innerHTML = "";
    list.forEach((post) => {
      const card = document.createElement("vds-post-card");
      card.data = enrichPost(post);
      grid.appendChild(card);
    });
  };

  render(items);
  wirePostCards(grid);

  const bar = document.getElementById("filter-bar");
  if (bar && filter === "events") {
    bar.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        bar.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const f = btn.dataset.filter;
        const filtered = f === "all" ? items : items.filter((p) => p.categoryId === f);
        render(filtered);
      });
    });
  }
}

function ensureImgDimensions(root) {
  if (!root) return;
  root.querySelectorAll("img:not([width])").forEach((img) => {
    img.setAttribute("width", "800");
    img.setAttribute("height", "450");
    if (!img.getAttribute("loading")) img.setAttribute("loading", "lazy");
    if (!img.getAttribute("decoding")) img.setAttribute("decoding", "async");
  });
}

function initPostArticle() {
  ensureImgDimensions(document.querySelector(".f4p-prose"));
}

function enhancePageContent(mount, boardLinkedInMap = {}) {
  if (!mount) return;
  ensureImgDimensions(mount);
  mount.classList.add("f4p-modal-content");

  mount.querySelectorAll(".premium-person-container").forEach((el) => {
    el.classList.add("f4p-board-card");
    const img = el.querySelector("img");
    const name = el.querySelector(".premium-person-name, h2, h3")?.textContent?.trim();
    const body = el.querySelector(".premium-person-content");
    if (img && name) img.alt = name;
    el.querySelectorAll(".premium-person-social-list, ul:empty").forEach((s) => s.remove());
    el.querySelectorAll('a[href="#"]').forEach((a) => a.remove());
    if (body) {
      body.classList.add("f4p-board-card__body");
      const bio = body.querySelector("p");
      if (bio) bio.classList.add("f4p-board-card__bio");
    }
    const photoWrap = el.querySelector(".premium-person-image-container, div:has(> img)");
    if (photoWrap) photoWrap.classList.add("f4p-board-card__photo");
    const nameEl = el.querySelector(".premium-person-name, h2");
    if (nameEl) nameEl.classList.add("f4p-board-card__name");

    const linkedinUrl = name ? resolveBoardLinkedIn(name, el, boardLinkedInMap) : "";
    if (linkedinUrl) wrapBoardCardAsLink(el, linkedinUrl, name);
    else el.classList.add("f4p-board-card--static");
  });

  const boardRoot = mount.querySelector(".premium-persons-container");
  if (boardRoot) boardRoot.classList.add("f4p-board-grid");

  mount.querySelectorAll(".f4p-infographic-grid img, .f4p-overview-duo img, .f4p-partner-map img").forEach((img) => {
    if (!img.getAttribute("alt")) img.setAttribute("alt", "");
  });

  mount.querySelectorAll(".card-container .custom-button, .outcomes1 button").forEach((btn) => {
    const card = btn.closest(".card-container, .outcomes1");
    const img = card?.querySelector("img");
    if (!img) return;
    const parent = card.parentElement;
    if (parent?.tagName === "F4P-FLIP-CARD") return;
    const flip = document.createElement("f4p-flip-card");
    flip.setAttribute("image", img.getAttribute("src") || "");
    flip.setAttribute("alt", img.getAttribute("alt") || "");
    flip.setAttribute("label", btn.textContent?.trim() || "Download");
    const pdf = img.getAttribute("src")?.replace(/\.(png|jpg|jpeg|webp)$/i, ".pdf");
    if (pdf && pdf !== img.getAttribute("src")) flip.setAttribute("href", pdf);
    card.replaceWith(flip);
  });
}

function mountDocumentGallery(mount, slug) {
  if (!DOCUMENT_GALLERY_PAGES.includes(slug)) return false;
  if (mount.querySelector("f4p-document-gallery")) return true;
  mount.innerHTML = "";
  const gallery = document.createElement("f4p-document-gallery");
  gallery.setAttribute("page", slug);
  mount.appendChild(gallery);
  return true;
}

async function loadPageContent() {
  const mount = document.getElementById("page-content-mount");
  if (!mount) return;
  const slug = document.body.dataset.pageSlug;
  if (!slug) return;
  if (mountDocumentGallery(mount, slug)) return;
  try {
    const base = document.querySelector('script[src*="f4p-main"]')?.src.replace(/scripts\/f4p-main\.js.*$/, "") || "./";
    const res = await fetch(new URL("data/pages-content.json", base).href);
    const data = await res.json();
    const page = data[slug];
    if (page?.html) {
      mount.innerHTML = `<div class="f4p-prose">${page.html}</div>`;
      const boardLinkedInMap = slug === "advisory-board" ? await loadBoardLinkedInMap() : {};
      enhancePageContent(mount, boardLinkedInMap);
    } else {
      mount.innerHTML = "<p>Content not available.</p>";
    }
  } catch (_) {
    mount.innerHTML = "<p>Content could not be loaded. Use a local server (e.g. npx serve).</p>";
  }
}

function initModalPostsGrid(mount, section) {
  if (!mount || section?.kind !== "posts") return;
  const grid = mount.querySelector(".f4p-modal-posts-grid");
  if (!grid) return;

  const filter = section.postFilter || "news";

  getPosts().then((all) => {
    const items = filter === "events"
      ? all.filter((p) => p.categoryId === "events" || p.categoryId === "external")
      : all.filter((p) => p.categoryId === "news");

    const render = (list) => {
      grid.innerHTML = "";
      list.forEach((post) => {
        const card = document.createElement("vds-post-card");
        card.data = enrichPost(post);
        grid.appendChild(card);
      });
    };

    render(items);
    wirePostCards(grid);

    const bar = mount.querySelector("[data-modal-filter]");
    if (bar && section.eventsFilter) {
      bar.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          bar.querySelectorAll("button").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
          const f = btn.dataset.filter;
          const filtered = f === "all" ? items : items.filter((p) => p.categoryId === f);
          render(filtered);
        });
      });
    }
  }).catch(() => {
    grid.innerHTML = "<p>Posts could not be loaded.</p>";
  });
}

function initProjectModalDeepLink() {
  const tryHash = () => {
    const hash = location.hash.replace(/^#/, "");
    if (!hash.startsWith("modal-")) return;
    const section = hash.slice(6);
    if (section) F4pPageModal.open(section);
  };
  tryHash();
  window.addEventListener("hashchange", tryHash);
}

document.addEventListener("f4p-open-modal", (e) => {
  const section = e.detail?.section;
  if (section) F4pPageModal.open(section);
});

document.addEventListener("DOMContentLoaded", () => {
  setupTheme();
  setupCookieConsent();
  loadGaIfConsented();
  initHomeSliders();
  initPostsPage();
  initPostArticle();
  loadPageContent();
  initProjectModalDeepLink();
});

document.addEventListener("f4p-modal-content-mounted", (e) => {
  const { mount, section } = e.detail || {};
  if (mount) enhancePageContent(mount);
  if (mount && section) initModalPostsGrid(mount, section);
});

window.addEventListener("vds:cookies-saved", loadGaIfConsented);
document.addEventListener("vds:cookies-saved", loadGaIfConsented);

/**
 * VDS Engine 5 Demo — application controller.
 * - Defines components (imported for side effects).
 * - i18n runtime: resolves [data-i18n], [data-i18n-html], [data-i18n-attr]
 *   in light DOM and pushes localized `content` into Web Components.
 * - Theme toggle + persistence, language switch + persistence,
 *   reveal-on-scroll (GPU: transform + opacity).
 * Vanilla, zero runtime dependencies.
 */

import "../components/base-component.js";
// Hero is static light-DOM (no component) so it paints at FCP without JS.
import "../components/vds-button.js";
import "../components/vds-navbar.js";
import "../components/vds-card.js";
import "../components/vds-bento.js";
import "../components/vds-compare.js";
import "../components/vds-gallery.js";
import "../components/vds-steps.js";
import "../components/vds-pricing.js";
import "../components/vds-testimonials.js";
import "../components/vds-faq.js";
import "../components/vds-cta.js";
import "../components/vds-footer.js";
import "../components/vds-cookie-consent.js";
import "../components/vds-legal-modal.js";
import "../components/vds-back-top.js";
import "../components/vds-whatsapp-fab.js";

import { DICT, SUPPORTED, DEFAULT_LANG, detectBrowserLang, resolvePath, buildPortfolio, STATIC } from "./i18n.js";
import { setupHeroVideo } from "./hero-video.js";
import { guardServiceWorker } from "./sw-guard.js";
import "./posts-loader.js";

const LS_LANG = "vds-lang";
const LS_THEME = "vds-theme";

/* ---------------- language ---------------- */

function detectLang() {
  let saved = null;
  try { saved = localStorage.getItem(LS_LANG); } catch (_) {}
  if (SUPPORTED.includes(saved)) return saved;
  return detectBrowserLang();
}

function setComponentContent(id, content) {
  const el = document.getElementById(id);
  if (el) el.content = content;
}

function applyLang(lang) {
  const d = DICT[lang] || DICT[DEFAULT_LANG];
  document.documentElement.lang = lang;

  // <title> + meta description
  if (d.meta) {
    document.title = d.meta.title;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", d.meta.description);
    const ogt = document.querySelector('meta[property="og:title"]');
    if (ogt) ogt.setAttribute("content", d.meta.title);
    const ogd = document.querySelector('meta[property="og:description"]');
    if (ogd) ogd.setAttribute("content", d.meta.description);
  }

  // text nodes — only write when changed (avoids needless repaints, e.g. the
  // static hero text on first paint, which would otherwise reset LCP to JS time)
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    if (el.closest("vds-hero")) return;
    const val = resolvePath(d, el.getAttribute("data-i18n"));
    if (typeof val === "string" && el.textContent !== val) el.textContent = val;
  });

  // trusted, in-house HTML (e.g. gradient span in the hero title)
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    if (el.closest("vds-hero")) return;
    const val = resolvePath(d, el.getAttribute("data-i18n-html"));
    if (typeof val === "string" && el.innerHTML !== val) el.innerHTML = val;
  });

  // attributes: "alt:path;aria-label:path"
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    if (el.closest("vds-hero")) return;
    el.getAttribute("data-i18n-attr").split(";").forEach((pair) => {
      const [attr, path] = pair.split(":").map((s) => s && s.trim());
      if (!attr || !path) return;
      const val = resolvePath(d, path);
      if (typeof val === "string" && el.getAttribute(attr) !== val) el.setAttribute(attr, val);
    });
  });

  // components (content pushed; each re-renders)
  const nav = document.getElementById("nav");
  if (nav) {
    nav.content = {
      links: d.nav.links,
      cta: d.nav.cta,
      contact: d.footer.contact,
      social: d.footer.social,
      contactData: STATIC.contact,
      socialLinks: STATIC.social,
      openMenu: d.nav.openMenu,
      closeMenu: d.nav.closeMenu,
      menuLabel: d.nav.menuLabel,
    };
    nav.lang = lang;
  }
  setComponentContent("bento", { items: d.bento.items });
  setComponentContent("compare", { aLabel: d.compare.aLabel, bLabel: d.compare.bLabel, rows: d.compare.rows });
  setComponentContent("gallery", buildPortfolio(d));
  setComponentContent("steps", { steps: d.steps.steps });
  setComponentContent("pricing", { plans: d.pricing.plans, note: d.pricing.note });
  setComponentContent("testimonials", { items: d.testimonials.items });
  setComponentContent("faq-acc", { items: d.faq.items });
  setComponentContent("finalcta", {
    title: d.finalCta.title, lead: d.finalCta.lead,
    primary: { label: d.finalCta.primary, href: "#contatto" },
    secondary: { label: d.finalCta.secondary, href: "#contatto" },
    microcopy: d.finalCta.microcopy,
  });
  setComponentContent("footer", {
    brand: d.footer.brand,
    tagline: d.footer.tagline,
    columns: d.footer.columns,
    legal: d.footer.legal,
    contact: d.footer.contact,
    social: d.footer.social,
    contactData: STATIC.contact,
    socialLinks: STATIC.social,
  });
  setComponentContent("cookie-consent", d.cookieConsent);
  setComponentContent("legal-modal", d.legal);

  const backTop = document.getElementById("back-top");
  if (backTop && d.fab) backTop.label = d.fab.backTop;
  const whatsapp = document.getElementById("whatsapp-fab");
  if (whatsapp && d.fab) whatsapp.label = d.fab.whatsapp;

  try { localStorage.setItem(LS_LANG, lang); } catch (_) {}
  window.dispatchEvent(new CustomEvent("vds-lang-changed", { detail: { language: lang } }));
}

/* ---------------- theme ---------------- */

function setupTheme() {
  const root = document.documentElement;
  let saved = null;
  try { saved = localStorage.getItem(LS_THEME); } catch (_) {}
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);

  document.addEventListener("vds:toggle-theme", () => {
    const current = root.getAttribute("data-theme") ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem(LS_THEME, next); } catch (_) {}
  });
}

/* ---------------- reveal-on-scroll (light DOM) ---------------- */

function setupReveal() {
  const els = Array.from(document.querySelectorAll(".reveal"));
  if (els.length === 0) return;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    els.forEach((e) => e.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver((entries, obs) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("is-visible");
      obs.unobserve(e.target);
    }
  }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
  els.forEach((e) => io.observe(e));
}

/* ---------------- bootstrap ---------------- */

function setupLegal() {
  const modal = document.getElementById("legal-modal");
  const open = (panel) => { if (modal && typeof modal.open === "function") modal.open(panel); };
  document.addEventListener("vds:open-legal", (e) => {
    const panel = e.detail && e.detail.panel;
    if (panel) open(panel);
  });
  document.addEventListener("vds:manage-cookies", () => {
    const consent = document.getElementById("cookie-consent");
    if (consent && typeof consent.openPreferences === "function") consent.openPreferences();
  });
}

function init() {
  guardServiceWorker();
  setupTheme();
  setupLegal();
  applyLang(detectLang());
  setupReveal();
  setupHeroVideo();

  document.addEventListener("vds:lang", (e) => {
    const lang = e.detail && e.detail.lang;
    if (SUPPORTED.includes(lang)) applyLang(lang);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

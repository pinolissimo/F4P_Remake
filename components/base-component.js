/**
 * VDS Engine 5 Demo — VdsElement
 * Minimal base class for the demo's Web Components.
 * Open Shadow DOM, rAF-batched render, listener/observer cleanup.
 * V8: properties declared in constructor for stable hidden classes.
 */
export class VdsElement extends HTMLElement {
  constructor() {
    super();
    this.root = this.attachShadow({ mode: "open" });
    this._mounted = false;
    this._raf = 0;
    this._cleanups = [];
  }

  connectedCallback() {
    if (this._mounted) return;
    this._mounted = true;
    this.scheduleRender();
  }

  disconnectedCallback() {
    this._mounted = false;
    if (this._raf) {
      cancelAnimationFrame(this._raf);
      this._raf = 0;
    }
    for (const fn of this._cleanups) {
      try { fn(); } catch (_) { /* ignore */ }
    }
    this._cleanups.length = 0;
  }

  /** Register a teardown callback run on disconnect. */
  onCleanup(fn) {
    if (typeof fn === "function") this._cleanups.push(fn);
  }

  /** Add an event listener that is auto-removed on disconnect. */
  listen(target, type, handler, opts) {
    target.addEventListener(type, handler, opts);
    this.onCleanup(() => target.removeEventListener(type, handler, opts));
  }

  /** Track an observer (IntersectionObserver/MutationObserver/etc). */
  observe(observer) {
    this.onCleanup(() => { try { observer.disconnect(); } catch (_) {} });
    return observer;
  }

  scheduleRender() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = requestAnimationFrame(() => {
      this._raf = 0;
      if (this._mounted) this.render();
    });
  }

  /** Render shadow DOM from a template string + style string. */
  paint(styles, html) {
    this.root.innerHTML = `<style>${styles}</style>${html}`;
  }

  /** Read JSON from a slotted/inner <script type="application/json">. Parsed once. */
  readJson(selector = 'script[type="application/json"]') {
    const node = this.querySelector(selector);
    if (!node) return null;
    try { return JSON.parse(node.textContent || "null"); }
    catch (_) { return null; }
  }

  attr(name, fallback = "") {
    return this.getAttribute(name) ?? fallback;
  }

  emit(name, detail = {}) {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  static define(tag, cls) {
    if (!customElements.get(tag)) customElements.define(tag, cls);
  }
}

/** Escape text for safe insertion (we mostly use textContent, this is a guard). */
export function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

import { VdsElement, esc } from "./base-component.js";

/** @type {string[]} populated after first fetch */
let SECTION_IDS = [];

/**
 * Fullscreen menu section modal — project, news, resources, outcomes, E-RIM.
 * Open: F4pPageModal.open("overview") or f4p-open-modal event
 * Deep link: #modal-partners
 */
class F4pPageModal extends VdsElement {
  static _scrollLockCount = 0;
  static _savedScrollY = 0;
  static _savedHtmlOverflow = "";
  static _savedBodyOverflow = "";
  static _savedBodyPosition = "";
  static _savedBodyTop = "";
  static _savedBodyWidth = "";

  constructor() {
    super();
    this._sections = null;
    this._openId = null;
    this._prevFocus = null;
    this._scrollLocked = false;
    this._loading = false;
    this._onKeydown = this._onKeydown.bind(this);
  }

  static open(sectionId) {
    let el = document.getElementById("f4p-page-modal");
    if (!el) {
      el = document.createElement("f4p-page-modal");
      el.id = "f4p-page-modal";
      document.body.appendChild(el);
    }
    el.open(sectionId);
    return el;
  }

  connectedCallback() {
    super.connectedCallback();
    this.listen(document, "f4p-open-modal", (e) => {
      const id = e.detail?.section;
      if (id) this.open(id);
    });
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKeydown);
    this._unlockBodyScroll();
    super.disconnectedCallback();
  }

  async open(sectionId) {
    const id = String(sectionId || "").trim();
    await this._ensureSections();
    if (!SECTION_IDS.includes(id)) return;

    this._openId = id;
    this._prevFocus = document.activeElement;
    this.removeAttribute("hidden");
    this.classList.add("is-open");
    document.body.classList.add("f4p-modal-open");
    document.dispatchEvent(new CustomEvent("f4p-modal-opened", { bubbles: true, detail: { section: id } }));
    this.scheduleRender();
    document.removeEventListener("keydown", this._onKeydown);
    document.addEventListener("keydown", this._onKeydown);
    this._lockBodyScroll();

    if (location.hash !== `#modal-${id}`) {
      history.replaceState(null, "", `#modal-${id}`);
    }

    const section = this._sections?.find((s) => s.id === id);
    if (!section) {
      this.close();
      return;
    }

    this.scheduleRender();

    requestAnimationFrame(() => {
      const close = this.root.querySelector(".close");
      if (close) close.focus();
    });
  }

  close() {
    this._openId = null;
    this.removeAttribute("data-open");
    this.classList.remove("is-open");
    document.body.classList.remove("f4p-modal-open");
    document.dispatchEvent(new CustomEvent("f4p-modal-closed", { bubbles: true }));
    this.paint(this._styles(), "");
    document.removeEventListener("keydown", this._onKeydown);
    this._unlockBodyScroll();
    if (this._prevFocus?.focus) {
      try { this._prevFocus.focus(); } catch (_) {}
    }
    this._prevFocus = null;
    if (/^#modal-/.test(location.hash)) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  _resolveBase() {
    const script = document.querySelector('script[src*="f4p-main"]');
    if (script?.src) {
      return script.src.replace(/scripts\/f4p-main\.js.*$/, "");
    }
    try {
      return new URL("./", document.baseURI).href;
    } catch (_) {
      return "./";
    }
  }

  async _ensureSections() {
    if (this._sections) return;
    if (this._loading) {
      await new Promise((r) => {
        const check = () => (this._sections ? r() : requestAnimationFrame(check));
        check();
      });
      return;
    }
    this._loading = true;
    try {
      const base = this._resolveBase();
      let res = await fetch(new URL("data/menu-sections.json", base).href);
      if (!res.ok) {
        res = await fetch(new URL("data/project-sections.json", base).href);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("invalid sections payload");
      this._sections = data;
      SECTION_IDS = data.map((s) => s.id);
    } catch (_) {
      this._sections = [];
      SECTION_IDS = [];
    } finally {
      this._loading = false;
    }
  }

  _lockBodyScroll() {
    if (this._scrollLocked) return;
    if (F4pPageModal._scrollLockCount === 0) {
      const html = document.documentElement;
      const body = document.body;
      F4pPageModal._savedScrollY = window.scrollY || html.scrollTop || 0;
      F4pPageModal._savedHtmlOverflow = html.style.overflow;
      F4pPageModal._savedBodyOverflow = body.style.overflow;
      F4pPageModal._savedBodyPosition = body.style.position;
      F4pPageModal._savedBodyTop = body.style.top;
      F4pPageModal._savedBodyWidth = body.style.width;
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      body.style.position = "fixed";
      body.style.top = `-${F4pPageModal._savedScrollY}px`;
      body.style.width = "100%";
    }
    this._scrollLocked = true;
    F4pPageModal._scrollLockCount += 1;
  }

  _unlockBodyScroll() {
    if (!this._scrollLocked) return;
    this._scrollLocked = false;
    if (F4pPageModal._scrollLockCount <= 0) return;
    F4pPageModal._scrollLockCount -= 1;
    if (F4pPageModal._scrollLockCount > 0) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollY = F4pPageModal._savedScrollY;
    html.style.overflow = F4pPageModal._savedHtmlOverflow;
    body.style.overflow = F4pPageModal._savedBodyOverflow;
    body.style.position = F4pPageModal._savedBodyPosition;
    body.style.top = F4pPageModal._savedBodyTop;
    body.style.width = F4pPageModal._savedBodyWidth;
    window.scrollTo(0, scrollY);
  }

  _onKeydown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      this.close();
    }
  }

  _wireDialog() {
    const close = this.root.querySelector(".close");
    const dialog = this.root.querySelector(".dialog");
    const body = this.root.querySelector(".body");

    if (close) this.listen(close, "click", () => this.close());
    if (dialog) {
      this.listen(dialog, "keydown", (e) => {
        if (e.key !== "Tab") return;
        const focusable = dialog.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    }

    if (body) {
      const section = this._sections?.find((s) => s.id === this._openId);
      this.emit("f4p-modal-content-mounted", { mount: body, section });
    }
  }

  _bodyHtml(section) {
    const kind = section.kind || "html";
    if (kind === "posts") {
      const filterBar = section.eventsFilter
        ? `<div class="f4p-filter-bar" data-modal-filter>
            <button type="button" class="is-active" data-filter="all">All</button>
            <button type="button" data-filter="events">Events</button>
            <button type="button" data-filter="external">External</button>
          </div>`
        : "";
      return `${section.intro || ""}${filterBar}<div class="f4p-modal-posts-grid f4p-posts-grid" data-post-filter="${esc(section.postFilter || "news")}"></div>`;
    }
    if (kind === "gallery") {
      return `<div class="f4p-modal-gallery-wrap"><f4p-document-gallery page="${esc(section.galleryPage || section.id)}"></f4p-document-gallery></div>`;
    }
    if (kind === "powerbi") {
      return `<div class="f4p-erim-embed"><p class="f4p-erim-intro">Knowledge &amp; Exploitation Repository for Impact Monitoring</p><f4p-powerbi-embed layout="fullscreen"></f4p-powerbi-embed></div>`;
    }
    return section.html || "";
  }

  render() {
    if (!this._openId) {
      this.paint(this._styles(), "");
      return;
    }
    const section = this._sections?.find((s) => s.id === this._openId);
    if (!section) {
      this.paint(this._styles(), `
        <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="f4p-modal-title">
          <header class="head">
            <h2 id="f4p-modal-title">Loading…</h2>
            <button type="button" class="close" aria-label="Close">×</button>
          </header>
        </div>`);
      this._wireDialog();
      return;
    }

    const bodyClass =
      section.kind === "powerbi" || section.id === "partners"
        ? "body body--flush"
        : "body";

    this.paint(this._styles(), `
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="f4p-modal-title">
        <header class="head">
          <h2 id="f4p-modal-title">${esc(section.title)}</h2>
          <button type="button" class="close" aria-label="Close">×</button>
        </header>
        <div class="${bodyClass} f4p-prose f4p-modal-content" tabindex="-1">${this._bodyHtml(section)}</div>
      </div>
    `);
    this._wireDialog();
  }

  _modalContentCssHref() {
    return new URL("styles/f4p-modal-content.css", this._resolveBase()).href;
  }

  paint(styles, html) {
    const contentCss = this._modalContentCssHref();
    this.root.innerHTML =
      `<link rel="stylesheet" href="${contentCss}">` +
      `<style>${styles}</style>${html}`;
  }

  _styles() {
    return `
    :host {
      --vds-curve: var(--vds-ease, cubic-bezier(0.4, 0, 0.2, 1));
      --vds-speed: var(--vds-motion-normal, 220ms);
      --f4p-z-modal: 10050;
      position: fixed;
      inset: 0;
      z-index: var(--f4p-z-modal, 10050);
      width: 100%;
      height: 100dvh;
      height: 100vh;
      pointer-events: none;
    }
    :host(:not([data-open])) { display: none; visibility: hidden; }
    :host([data-open]) {
      pointer-events: auto;
      display: block;
      visibility: visible;
    }

    .dialog {
      position: fixed;
      inset: 0;
      z-index: calc(var(--f4p-z-modal, 10050) + 1);
      width: 100%;
      height: 100%;
      height: 100dvh;
      display: flex;
      flex-direction: column;
      background: var(--vds-color-surface, #fff);
      color: var(--vds-color-text-primary, #1d1d1f);
      transform: scale(0.98);
      opacity: 0;
      animation: f4pModalIn var(--vds-speed) var(--vds-curve) forwards;
      animation-fill-mode: forwards;
    }
    @keyframes f4pModalIn {
      to { opacity: 1; transform: scale(1); }
    }
    :host([data-open]) .dialog { opacity: 1; transform: scale(1); }

    .head {
      position: relative;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      min-height: 56px;
      padding:
        max(14px, env(safe-area-inset-top, 0px))
        max(56px, calc(env(safe-area-inset-right, 0px) + 48px))
        14px
        max(clamp(16px, 3vw, 28px), env(safe-area-inset-left, 0px));
      border-bottom: 1px solid var(--vds-color-border, rgba(0, 0, 0, 0.08));
      background: var(--vds-color-surface, #fff);
    }
    .head h2 {
      margin: 0;
      font-size: clamp(1.15rem, 2.5vw, 1.45rem);
      letter-spacing: -0.02em;
      color: var(--f4p-blue, var(--vds-color-accent, #1370b7));
    }
    .close {
      position: absolute;
      top: max(10px, env(safe-area-inset-top, 0px));
      right: max(12px, env(safe-area-inset-right, 0px));
      width: 40px;
      height: 40px;
      border: none;
      border-radius: var(--vds-radius-pill, 999px);
      background: var(--vds-color-surface-2, #f0f0f2);
      color: var(--vds-color-text-secondary, #6e6e73);
      font-size: 1.5rem;
      line-height: 1;
      cursor: pointer;
      transition: background var(--vds-motion-fast, 150ms) var(--vds-curve),
                  color var(--vds-motion-fast, 150ms) var(--vds-curve);
    }
    .close:hover { background: var(--vds-color-accent-soft, rgba(19, 112, 183, 0.12)); color: var(--f4p-blue, #1370b7); }
    .close:focus-visible { outline: 2px solid var(--vds-color-accent, #1370b7); outline-offset: 2px; }

    .body {
      flex: 1 1 auto;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding:
        clamp(16px, 3vw, 28px)
        max(clamp(16px, 3vw, 28px), env(safe-area-inset-right, 0px))
        max(clamp(20px, 4vw, 32px), env(safe-area-inset-bottom, 0px))
        max(clamp(16px, 3vw, 28px), env(safe-area-inset-left, 0px));
      -webkit-overflow-scrolling: touch;
      line-height: 1.65;
    }
    .body--flush {
      padding-inline: 0;
      padding-bottom: max(12px, env(safe-area-inset-bottom, 0px));
    }
    .body p { margin: 0 0 1em; }
    .body ul, .body ol { margin: 0 0 1em; padding-left: 1.4em; }

    @media (prefers-reduced-motion: reduce) {
      .dialog { animation: none; opacity: 1; transform: none; }
    }
    `;
  }

  scheduleRender() {
    if (this._openId) this.setAttribute("data-open", "");
    else this.removeAttribute("data-open");
    super.scheduleRender();
  }
}

VdsElement.define("f4p-page-modal", F4pPageModal);
export { F4pPageModal, SECTION_IDS };

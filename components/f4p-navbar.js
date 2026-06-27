import { VdsElement, esc } from "./base-component.js";
import { F4pPageModal } from "./f4p-page-modal.js";

const MODAL_SECTIONS = new Set([
  "overview", "partners", "work-packages", "advisory-board",
  "news", "events", "newsletters",
  "outcomes", "dissemination", "media-kit", "documents",
  "e-rim",
]);

const MENU = [
  {
    label: "The Project",
    children: [
      { label: "Overview", modal: "overview" },
      { label: "Partners", modal: "partners" },
      { label: "Work-Packages", modal: "work-packages" },
      { label: "Advisory Board", modal: "advisory-board" },
    ],
  },
  {
    label: "News & Events",
    children: [
      { label: "News", modal: "news" },
      { label: "Events", modal: "events" },
      { label: "Newsletters", modal: "newsletters" },
    ],
  },
  { label: "Outcomes", modal: "outcomes" },
  {
    label: "Resources",
    children: [
      { label: "Dissemination", modal: "dissemination" },
      { label: "Media Kit", modal: "media-kit" },
      { label: "Documents", modal: "documents" },
    ],
  },
  { label: "E-RIM", modal: "e-rim" },
];

const SEARCH_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ' +
  'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';

/** Official brand marks — aligned with f4p-eu-footer.js */
const SOCIAL = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61557090936041",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9.101 23.691v-9.808H6.037v-4.108h3.064v-3.127c0-3.066 1.874-4.737 4.608-4.737 1.307 0 2.431.097 2.758.14v3.187l-1.895.001c-1.489 0-1.777.707-1.777 1.743v2.279h3.545l-.464 4.108h-3.081v9.808H9.101z"/></svg>`,
  },
  {
    label: "X (Twitter)",
    href: "https://twitter.com/FUTURE4PRIMA",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>`,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@FUTURE4PRIMA",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/future4prima/",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a-2.064 2.064 0 1 1 0-4.128 2.064 2.064 0 0 1 0 4.128zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
  },
];

class F4pNavbar extends VdsElement {
  constructor() {
    super();
    this._drawerOpen = false;
    this._searchOpen = false;
    this._closeCleanup = null;
    this._animRaf = 0;
    this._onFocusTrap = this._onFocusTrap.bind(this);
    this._onDrawerKeydown = this._onDrawerKeydown.bind(this);
  }

  connectedCallback() {
    super.connectedCallback();
    this.listen(document, "click", (e) => {
      if (!this._searchOpen) return;
      const wrap = this.root.querySelector(".search-wrap");
      if (wrap && !wrap.contains(e.target)) this.toggleSearch(false);
    });
    this.listen(window, "hashchange", () => this._refreshCurrent());
    this.listen(window, "popstate", () => this._refreshCurrent());
    this.listen(document, "keydown", this._onFocusTrap);
    this.listen(document, "keydown", this._onDrawerKeydown);
    this.listen(document, "f4p-modal-opened", () => {
      this._forceCloseDrawer();
      this._refreshCurrent();
    });
    this.listen(document, "f4p-modal-closed", () => {
      this.classList.remove("modal-active");
      this._forceCloseDrawer();
      this._refreshCurrent();
    });
  }

  disconnectedCallback() {
    this._cancelCloseAnimation();
    if (this._animRaf) {
      cancelAnimationFrame(this._animRaf);
      this._animRaf = 0;
    }
    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    super.disconnectedCallback();
  }

  _cancelCloseAnimation() {
    if (!this._closeCleanup) return;
    const panel = this.root.querySelector(".drawer-panel");
    if (panel) panel.removeEventListener("transitionend", this._closeCleanup);
    this._closeCleanup = null;
  }

  _forceCloseDrawer() {
    this._cancelCloseAnimation();
    if (this._animRaf) {
      cancelAnimationFrame(this._animRaf);
      this._animRaf = 0;
    }
    const drawer = this.root.querySelector(".drawer");
    const btn = this.root.querySelector(".burger:not(.drawer-close)");
    this._drawerOpen = false;
    if (drawer) {
      drawer.classList.remove("is-open", "is-closing", "will-animate");
      drawer.setAttribute("aria-hidden", "true");
    }
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (!document.body.classList.contains("f4p-modal-open")) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    }
    this.classList.remove("modal-active");
  }

  _onDrawerKeydown(e) {
    if (e.key === "Escape" && this._drawerOpen) {
      e.preventDefault();
      this.toggleMenu(false);
    }
  }

  _onFocusTrap(e) {
    if (!this._drawerOpen || e.key !== "Tab") return;
    const panel = this.root.querySelector(".drawer-panel");
    if (!panel) return;
    const focusable = panel.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.root.activeElement || document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  _pageName() {
    const slug = document.body?.dataset?.pageSlug;
    if (slug) {
      if (slug === "index" || slug === "homepage") return "index.html";
      return `${slug}.html`;
    }
    let cur = window.location.pathname.replace(/\\/g, "/").split("/").pop() || "index.html";
    if (cur && !cur.includes(".")) cur += ".html";
    return cur;
  }

  toggleMenu(force) {
    const next = typeof force === "boolean" ? force : !this._drawerOpen;
    if (next === this._drawerOpen) return;

    const drawer = this.root.querySelector(".drawer");
    const panel = this.root.querySelector(".drawer-panel");
    const btn = this.root.querySelector(".burger:not(.drawer-close)");
    const closeBtn = this.root.querySelector(".drawer-close");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (next) {
      this._cancelCloseAnimation();
      this._drawerOpen = true;

      if (drawer) {
        drawer.classList.remove("is-closing");
        drawer.classList.add("is-open");
        drawer.setAttribute("aria-hidden", "false");
        if (!reduced) drawer.classList.add("will-animate");
      }
      if (btn) btn.setAttribute("aria-expanded", "true");

      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      this._animRaf = requestAnimationFrame(() => {
        this._animRaf = 0;
        const target = closeBtn || panel;
        if (target && typeof target.focus === "function") target.focus();
        if (drawer && !reduced) {
          drawer.addEventListener(
            "transitionend",
            () => drawer.classList.remove("will-animate"),
            { once: true }
          );
        } else if (drawer) {
          drawer.classList.remove("will-animate");
        }
      });
      return;
    }

    this._drawerOpen = false;

    if (drawer) {
      drawer.classList.remove("is-open");
      drawer.classList.add("is-closing");
      if (!reduced) drawer.classList.add("will-animate");
    }
    if (btn) btn.setAttribute("aria-expanded", "false");

    let closeTimer = null;
    const finishClose = () => {
      if (this._drawerOpen || !drawer?.classList.contains("is-closing")) return;
      this._cancelCloseAnimation();
      if (closeTimer) clearTimeout(closeTimer);
      if (drawer) {
        drawer.classList.remove("is-closing", "will-animate");
        drawer.setAttribute("aria-hidden", "true");
      }
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (btn && typeof btn.focus === "function") btn.focus();
    };

    if (!panel || reduced) {
      finishClose();
      return;
    }

    this._closeCleanup = (e) => {
      if (e.target !== panel || e.propertyName !== "transform") return;
      finishClose();
    };
    panel.addEventListener("transitionend", this._closeCleanup);
    closeTimer = setTimeout(finishClose, 500);
  }

  toggleSearch(force) {
    this._searchOpen = typeof force === "boolean" ? force : !this._searchOpen;
    const panel = this.root.querySelector(".search-panel");
    const btn = this.root.querySelector(".search-toggle");
    if (panel) panel.classList.toggle("is-open", this._searchOpen);
    if (btn) btn.setAttribute("aria-expanded", String(this._searchOpen));
    if (this._searchOpen) {
      requestAnimationFrame(() => {
        this.root.querySelector(".search-field")?.focus();
      });
    }
  }

  _isCurrent(href) {
    const cur = this._pageName();
    const [pathPart, hashPart] = href.split("#");
    let target = pathPart.split("/").pop() || "index.html";
    if (target && !target.includes(".")) target += ".html";
    if (cur !== target) return false;
    if (hashPart) {
      return window.location.hash.toLowerCase() === `#${hashPart.toLowerCase()}`;
    }
    return !window.location.hash;
  }

  _isModalCurrent(modalId) {
    if (!modalId) return false;
    return window.location.hash.toLowerCase() === `#modal-${modalId.toLowerCase()}`;
  }

  _refreshCurrent() {
    const prefix = this._prefix();
    this.root.querySelectorAll(".sub-link, .nav-link, .drawer-sub, .drawer-link").forEach((el) => {
      const modalId = el.getAttribute("data-f4p-modal");
      if (modalId) {
        if (this._isModalCurrent(modalId)) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
        return;
      }
      const href = (el.getAttribute("href") || "").slice(prefix.length);
      if (this._isCurrent(href)) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
  }

  _prefix() {
    const p = window.location.pathname.replace(/\\/g, "/");
    return p.includes("/posts/") ? "../" : "";
  }

  _openProjectModal(sectionId) {
    this._forceCloseDrawer();
    this.classList.add("modal-active");
    F4pPageModal.open(sectionId);
  }

  _renderSubLink(c, prefix, className) {
    if (c.modal && MODAL_SECTIONS.has(c.modal)) {
      const current = this._isModalCurrent(c.modal) ? " is-current" : "";
      return `<button type="button" class="${className}${current}" data-f4p-modal="${esc(c.modal)}">${esc(c.label)}</button>`;
    }
    return `<a class="${className}" href="${esc(prefix + (c.href || ""))}">${esc(c.label)}</a>`;
  }

  _renderNavItem(item, prefix) {
    if (item.children) {
      const sub = item.children.map((c) => this._renderSubLink(c, prefix, "sub-link")).join("");
      return `<div class="nav-group">
        <button type="button" class="nav-group-btn" aria-haspopup="true" aria-expanded="false">${esc(item.label)}</button>
        <div class="sub-menu" role="menu">${sub}</div>
      </div>`;
    }
    if (item.modal && MODAL_SECTIONS.has(item.modal)) {
      const current = this._isModalCurrent(item.modal) ? ' aria-current="page"' : "";
      return `<button type="button" class="nav-link" data-f4p-modal="${esc(item.modal)}"${current}>${esc(item.label)}</button>`;
    }
    return `<a class="nav-link" href="${esc(prefix + item.href)}">${esc(item.label)}</a>`;
  }

  _renderDrawerSubgroup(item, prefix) {
    const sub = item.children.map((c) => {
      const current = (c.modal && this._isModalCurrent(c.modal)) || (c.href && this._isCurrent(c.href))
        ? " is-current"
        : "";
      return this._renderSubLink(c, prefix, `drawer-sub${current}`);
    }).join("");
    return `<div class="drawer-subgroup">
      <h3 class="drawer-subgroup-title">${esc(item.label)}</h3>
      <div class="drawer-sub-links">${sub}</div>
    </div>`;
  }

  _renderDrawerNav(prefix) {
    const project = MENU.find((m) => m.label === "The Project");
    const news = MENU.find((m) => m.label === "News & Events");
    const resources = MENU.find((m) => m.label === "Resources");
    const outcomes = MENU.find((m) => m.label === "Outcomes");
    const erim = MENU.find((m) => m.label === "E-RIM");

    const topLinks = [outcomes, erim].map((item) => {
      if (item.modal && MODAL_SECTIONS.has(item.modal)) {
        const current = this._isModalCurrent(item.modal) ? " is-current" : "";
        return `<button type="button" class="drawer-link drawer-link--modal${current}" data-f4p-modal="${esc(item.modal)}">${esc(item.label)}</button>`;
      }
      const current = this._isCurrent(item.href) ? " is-current" : "";
      return `<a class="drawer-link${current}" href="${esc(prefix + item.href)}">${esc(item.label)}</a>`;
    }).join("");

    return `
      <div class="drawer-section drawer-section-project">
        ${this._renderDrawerSubgroup(project, prefix)}
      </div>
      <div class="drawer-submenu-grid drawer-menu-pairs">
        ${this._renderDrawerSubgroup(news, prefix)}
        ${this._renderDrawerSubgroup(resources, prefix)}
      </div>
      <div class="drawer-top-links">${topLinks}</div>
    `;
  }

  _renderDrawerContacts() {
    const socialHtml = SOCIAL.map((s) =>
      `<a class="drawer-social-link" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}">${s.icon}</a>`
    ).join("");

    return `
      <div class="drawer-contacts">
        <p class="drawer-contact-line"><span class="drawer-contact-label">Coordinating Entity:</span> PRIMA FOUNDATION</p>
        <p class="drawer-contact-line"><span class="drawer-contact-label">Project Coordinator:</span> Antonella Autino</p>
        <p class="drawer-contact-line">08034 – Barcelona</p>
        <p class="drawer-contact-line">
          <a href="tel:+34930190823">+34 930 19 08 23</a>
        </p>
        <p class="drawer-contact-line">
          <a href="mailto:info@future4prima.eu">info@future4prima.eu</a>
        </p>
      </div>
      <div class="drawer-socials" aria-label="Social media">${socialHtml}</div>
    `;
  }

  render() {
    const prefix = this._prefix();
    const menuHtml = MENU.map((item) => this._renderNavItem(item, prefix)).join("");
    const drawerNavHtml = this._renderDrawerNav(prefix);
    const drawerContactsHtml = this._renderDrawerContacts();
    const searchAction = `${prefix}news.html`;

    this.root.innerHTML = `
      <style>
        :host {
          display: block;
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          width: 100%;
          z-index: var(--vds-z-nav, 1000);
        }
        .bar {
          display: grid;
          grid-template-columns: minmax(124px, auto) 1fr minmax(auto, max-content);
          align-items: center;
          gap: clamp(12px, 2vw, 24px);
          padding: 6px clamp(16px, 3vw, 28px);
          background: #fff;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .brand {
          display: flex;
          align-items: center;
          text-decoration: none;
          flex-shrink: 0;
        }
        .brand img {
          display: block;
          width: 124px;
          height: 136px;
          object-fit: contain;
        }
        .desktop-nav {
          display: flex;
          align-items: flex-end;
          justify-content: center;
          gap: 0;
          flex-wrap: nowrap;
        }
        .desktop-nav > .nav-link,
        .desktop-nav > .nav-group {
          margin: 0 20px;
        }
        .nav-link,
        .nav-group-btn,
        button.nav-link {
          padding: 15px 0 12px;
          border: none;
          border-bottom: 3px solid transparent;
          background: none;
          cursor: pointer;
          font-family: var(--f4p-nav-font, "Red Hat Display", sans-serif);
          font-size: var(--f4p-nav-size, 18px);
          font-weight: 700;
          color: var(--f4p-nav-text, #1a1b1e);
          text-decoration: none;
          white-space: nowrap;
          letter-spacing: .01em;
          transition: color .15s, border-color .15s;
        }
        .nav-link:hover,
        .nav-group-btn:hover,
        .nav-group-btn[aria-expanded="true"] {
          color: #ffb12c;
          border-bottom-color: #ffb12c;
        }
        .nav-group {
          position: relative;
        }
        .nav-group:hover .sub-menu,
        .nav-group:focus-within .sub-menu {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }
        .sub-menu {
          position: absolute;
          top: 100%;
          left: 0;
          transform: translateY(8px);
          min-width: 196px;
          padding: 10px 0;
          background: #fff;
          border-radius: 10px;
          box-shadow: 0 8px 28px rgba(0, 0, 0, .1);
          opacity: 0;
          visibility: hidden;
          transition: opacity .2s, transform .2s, visibility .2s;
          z-index: 10;
        }
        .sub-link {
          display: block;
          position: relative;
          width: 100%;
          padding: 10px 20px;
          border: none;
          background: none;
          text-align: left;
          text-decoration: none;
          font-family: var(--f4p-nav-font, "Red Hat Display", sans-serif);
          color: var(--f4p-nav-text, #1a1b1e);
          font-size: 16px;
          font-weight: 500;
          cursor: pointer;
          transition: color .15s, padding-left .15s;
        }
        .sub-link:hover {
          color: #ffb12c;
          padding-left: 28px;
        }
        .sub-link:hover::before {
          content: "";
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #ffb12c;
        }
        .bar-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          flex-shrink: 0;
        }
        .search-wrap {
          position: relative;
        }
        .search-toggle {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border: none;
          border-radius: 50%;
          background: var(--f4p-search-bg, #e8f0f8);
          color: var(--f4p-nav-text, #2b2b2b);
          cursor: pointer;
          transition: background .15s;
        }
        .search-toggle:hover {
          background: #dce8f4;
        }
        .search-toggle svg {
          width: 18px;
          height: 18px;
        }
        .search-panel {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: min(300px, 72vw);
          padding: 12px;
          background: #fff;
          border-radius: 12px;
          box-shadow: 0 8px 28px rgba(0, 0, 0, .12);
          opacity: 0;
          visibility: hidden;
          transform: translateY(6px);
          transition: opacity .2s, transform .2s, visibility .2s;
          z-index: 20;
        }
        .search-panel.is-open {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }
        .search-form {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .search-field {
          flex: 1;
          min-width: 0;
          padding: 10px 12px;
          border: 1px solid rgba(0, 0, 0, .1);
          border-radius: 8px;
          font: inherit;
          font-size: .9rem;
          color: var(--f4p-nav-text, #2b2b2b);
        }
        .search-field:focus {
          outline: 2px solid var(--f4p-blue, #1370b7);
          outline-offset: 1px;
        }
        .search-submit {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: none;
          border-radius: 50%;
          background: var(--f4p-search-bg, #e8f0f8);
          color: var(--f4p-nav-text, #2b2b2b);
          cursor: pointer;
          flex-shrink: 0;
        }
        .search-submit svg {
          width: 16px;
          height: 16px;
        }
        .cta-contact {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 26px;
          border-radius: 999px;
          background: var(--f4p-green, #94c125);
          color: #fff;
          font-family: inherit;
          font-size: .95rem;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          box-shadow: 0 4px 14px rgba(0, 0, 0, .18);
          transition: background .15s, box-shadow .15s, transform .15s;
        }
        .cta-contact:hover {
          background: #85ad21;
          box-shadow: 0 6px 18px rgba(0, 0, 0, .22);
          transform: translateY(-1px);
        }
        .cta-contact:active {
          transform: translateY(0);
          box-shadow: 0 3px 10px rgba(0, 0, 0, .16);
        }
        .burger {
          display: none;
          width: 44px;
          height: 44px;
          border: none;
          background: none;
          cursor: pointer;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
        }
        .burger span {
          display: block;
          width: 22px;
          height: 2px;
          background: var(--f4p-nav-text, #2b2b2b);
          transition: .2s;
        }
        .drawer {
          position: fixed;
          inset: 0;
          z-index: 9999;
          pointer-events: none;
          visibility: hidden;
        }
        .drawer.is-open,
        .drawer.is-closing {
          visibility: visible;
        }
        .drawer.is-open {
          pointer-events: auto;
        }
        .drawer.is-closing {
          pointer-events: none;
        }
        :host(.modal-active) .drawer {
          pointer-events: none !important;
          visibility: hidden !important;
        }
        .drawer-panel {
          position: fixed;
          inset: 0;
          width: 100vw;
          height: 100vh;
          max-height: 100dvh;
          display: flex;
          flex-direction: column;
          background: var(--vds-color-surface, #fff);
          transform: translateX(100%);
          opacity: 0;
          transition: transform 0.35s cubic-bezier(0.32, 0.72, 0, 1),
            opacity 0.35s cubic-bezier(0.32, 0.72, 0, 1);
          overflow: hidden;
        }
        .drawer.will-animate .drawer-panel {
          will-change: transform, opacity;
        }
        .drawer.is-open .drawer-panel {
          transform: translateX(0);
          opacity: 1;
        }
        .drawer.is-closing .drawer-panel {
          transform: translateX(100%);
          opacity: 0;
        }
        .drawer-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-shrink: 0;
          padding: 12px clamp(16px, 3vw, 28px);
          border-bottom: 1px solid rgba(0, 0, 0, .08);
        }
        .drawer-brand {
          display: flex;
          align-items: center;
          text-decoration: none;
          flex-shrink: 0;
        }
        .drawer-brand img {
          display: block;
          width: 96px;
          height: 105px;
          object-fit: contain;
        }
        .drawer-close {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          border: none;
          border-radius: 50%;
          background: var(--f4p-search-bg, #e8f0f8);
          color: var(--f4p-nav-text, #2b2b2b);
          cursor: pointer;
          font-size: 1.5rem;
          line-height: 1;
          flex-shrink: 0;
          transition: background .15s;
        }
        .drawer-close:hover {
          background: #dce8f4;
        }
        .drawer-body {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 1.25rem;
          padding: 12px clamp(16px, 3vw, 28px) 28px;
        }
        .drawer-nav {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.25rem;
          width: 100%;
          max-width: 520px;
        }
        .drawer-section,
        .drawer-submenu-grid,
        .drawer-top-links {
          width: 100%;
        }
        .drawer-submenu-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
          gap: 1rem;
          max-width: 480px;
        }
        .drawer-section-project .drawer-sub-links {
          grid-template-columns: repeat(2, minmax(120px, 1fr));
        }
        .drawer-subgroup {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
        }
        .drawer-subgroup-title {
          margin: 0;
          font-family: var(--f4p-nav-font, "Red Hat Display", sans-serif);
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--f4p-nav-text, #2b2b2b);
          letter-spacing: .01em;
        }
        .drawer-sub-links {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 0.35rem 0.75rem;
          width: 100%;
        }
        .drawer-top-links {
          display: grid;
          grid-template-columns: repeat(2, minmax(120px, 1fr));
          gap: 0.5rem 1rem;
          max-width: 480px;
        }
        .drawer-cta-wrap {
          display: flex;
          justify-content: center;
          width: 100%;
        }
        .drawer-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 12px 28px;
          border-radius: 999px;
          background: var(--f4p-green, #94c125);
          color: #fff;
          font-weight: 700;
          font-size: .95rem;
          text-decoration: none;
          box-shadow: 0 4px 14px rgba(0, 0, 0, .18);
          transition: background .15s, box-shadow .15s, transform .15s;
        }
        .drawer-cta:hover {
          background: #85ad21;
          box-shadow: 0 6px 18px rgba(0, 0, 0, .22);
          transform: translateY(-1px);
        }
        .drawer-link,
        .drawer-link--modal {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          padding: 14px 12px;
          border: none;
          text-decoration: none;
          color: var(--f4p-nav-text, #2b2b2b);
          font-weight: 600;
          font-size: 1.05rem;
          border-radius: 10px;
          background: rgba(0, 0, 0, .03);
          font-family: inherit;
          cursor: pointer;
        }
        .drawer-link.is-current {
          color: var(--f4p-nav-active, var(--f4p-secondary, #ffb12c));
          background: rgba(255, 177, 44, .12);
        }
        .drawer-sub {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          min-height: 2.5rem;
          padding: 10px 8px;
          border: none;
          border-radius: 8px;
          background: rgba(0, 0, 0, .03);
          text-decoration: none;
          color: var(--f4p-nav-text, #2b2b2b);
          font-family: var(--f4p-nav-font, "Red Hat Display", sans-serif);
          font-weight: 500;
          font-size: .92rem;
          line-height: 1.25;
          cursor: pointer;
          transition: color .15s, background .15s;
        }
        .drawer-sub:hover {
          color: var(--f4p-nav-active, var(--f4p-secondary, #ffb12c));
          background: rgba(255, 177, 44, .1);
        }
        .drawer-sub.is-current {
          color: var(--f4p-nav-active, var(--f4p-secondary, #ffb12c));
          background: rgba(255, 177, 44, .14);
          font-weight: 600;
        }
        .drawer-contacts {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          width: 100%;
          max-width: 480px;
          font-size: .88rem;
          line-height: 1.45;
          color: var(--f4p-nav-text, #2b2b2b);
        }
        .drawer-contact-line {
          margin: 0;
        }
        .drawer-contact-label {
          font-weight: 700;
        }
        .drawer-contacts a {
          color: var(--f4p-blue, #1370b7);
          text-decoration: none;
        }
        .drawer-contacts a:hover {
          text-decoration: underline;
        }
        .drawer-socials {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
        }
        .drawer-social-link {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--f4p-blue, #1370b7);
          color: #fff;
          text-decoration: none;
          transition: background .15s, transform .15s;
        }
        .drawer-social-link svg {
          width: 17px;
          height: 17px;
          display: block;
        }
        .drawer-social-link:hover {
          background: #0f5d96;
          transform: translateY(-1px);
        }
        .drawer-search {
          width: 100%;
          max-width: 480px;
          padding-bottom: 4px;
          border-bottom: 1px solid rgba(0, 0, 0, .06);
        }
        .drawer-search .search-form {
          width: 100%;
        }
        .drawer-search .search-field {
          flex: 1;
        }
        @media (prefers-reduced-motion: reduce) {
          .drawer-panel {
            transition: none !important;
          }
          .drawer-panel {
            transform: none;
          }
          .drawer:not(.is-open):not(.is-closing) .drawer-panel {
            opacity: 0;
          }
          .drawer.is-open .drawer-panel {
            transform: none;
            opacity: 1;
          }
        }
        @media (orientation: landscape) and (min-height: 360px) {
          .drawer-menu-pairs {
            grid-template-columns: repeat(2, minmax(140px, 1fr));
          }
          .drawer-body {
            gap: 1rem;
            padding-block: 10px 20px;
          }
        }
        @media (min-width: 1024px) {
          .bar {
            padding-inline: 35px;
          }
          .drawer { display: none; }
        }
        @media (max-width: 1023px) {
          .desktop-nav { display: none; }
          .bar-actions .cta-contact { display: none; }
          .burger { display: flex; }
          .bar {
            grid-template-columns: 1fr auto auto;
          }
        }
        @media (max-width: 480px) {
          .brand img {
            width: 96px;
            height: 105px;
          }
        }
      </style>
      <div class="bar">
        <a class="brand" href="${prefix}index.html">
          <img src="${prefix}assets/imported/logo.webp" alt="FUTURE4PRIMA" width="124" height="136">
        </a>
        <nav class="desktop-nav" aria-label="Main">${menuHtml}</nav>
        <div class="bar-actions">
          <div class="search-wrap">
            <button type="button" class="search-toggle" aria-label="Search" aria-expanded="false" aria-controls="nav-search-panel">
              ${SEARCH_SVG}
            </button>
            <div class="search-panel" id="nav-search-panel">
              <form class="search-form" role="search" method="get" action="${esc(searchAction)}">
                <input class="search-field" type="search" name="s" placeholder="Search…" autocomplete="off">
                <button type="submit" class="search-submit" aria-label="Submit search">${SEARCH_SVG}</button>
              </form>
            </div>
          </div>
          <a class="cta-contact" href="${prefix}mailchimp-form.html">Contact Us</a>
          <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="f4p-nav-drawer">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
      <div class="drawer" aria-hidden="true">
        <div class="drawer-panel" id="f4p-nav-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div class="drawer-head">
            <a class="drawer-brand" href="${prefix}index.html">
              <img src="${prefix}assets/imported/logo.webp" alt="FUTURE4PRIMA" width="96" height="105">
            </a>
            <button class="drawer-close" type="button" aria-label="Close menu">
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div class="drawer-body">
            <div class="drawer-search">
              <form class="search-form" role="search" method="get" action="${esc(searchAction)}">
                <input class="search-field" type="search" name="s" placeholder="Search…" autocomplete="off">
                <button type="submit" class="search-submit" aria-label="Submit search">${SEARCH_SVG}</button>
              </form>
            </div>
            <nav class="drawer-nav" aria-label="Mobile">${drawerNavHtml}</nav>
            <div class="drawer-cta-wrap">
              <a class="drawer-cta" href="${prefix}mailchimp-form.html">Contact Us</a>
            </div>
            ${drawerContactsHtml}
          </div>
        </div>
      </div>
    `;

    const burger = this.root.querySelector(".burger:not(.drawer-close)");
    const closeBtn = this.root.querySelector(".drawer-close");
    if (burger) this.listen(burger, "click", () => this.toggleMenu());
    if (closeBtn) this.listen(closeBtn, "click", () => this.toggleMenu(false));
    const searchToggle = this.root.querySelector(".search-toggle");
    if (searchToggle) {
      this.listen(searchToggle, "click", (e) => {
        e.stopPropagation();
        this.toggleSearch();
      });
    }
    this.root.querySelectorAll(".drawer a, .drawer-link, [data-f4p-modal]").forEach((el) => {
      this.listen(el, "click", () => this.toggleMenu(false));
    });
    this.root.querySelectorAll("[data-f4p-modal]").forEach((btn) => {
      this.listen(btn, "click", (e) => {
        e.preventDefault();
        const id = btn.getAttribute("data-f4p-modal");
        if (id) this._openProjectModal(id);
      });
    });
    this.root.querySelectorAll(".nav-group").forEach((group) => {
      const btn = group.querySelector(".nav-group-btn");
      if (!btn) return;
      const collapseOthers = () => {
        this.root.querySelectorAll(".nav-group-btn").forEach((b) => {
          if (b !== btn) b.setAttribute("aria-expanded", "false");
        });
      };
      group.addEventListener("mouseenter", () => {
        collapseOthers();
        btn.setAttribute("aria-expanded", "true");
      });
      group.addEventListener("mouseleave", () => {
        btn.setAttribute("aria-expanded", "false");
      });
      group.addEventListener("focusin", () => {
        collapseOthers();
        btn.setAttribute("aria-expanded", "true");
      });
      group.addEventListener("focusout", (e) => {
        if (!group.contains(e.relatedTarget)) {
          btn.setAttribute("aria-expanded", "false");
        }
      });
    });
    this._refreshCurrent();
  }
}

customElements.define("f4p-navbar", F4pNavbar);

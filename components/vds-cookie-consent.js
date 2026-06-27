import { VdsElement, esc } from "./base-component.js";

const LS_KEY = "vds-cookie-consent";

/**
 * EU GDPR cookie consent — granular categories, legal links, preference storage.
 * Localized via `content` (see i18n.js cookieConsent).
 * Storage: { essential: true, analytics: bool, marketing: bool, timestamp: ISO }
 * Reopen: el.openPreferences() or vds:manage-cookies event.
 */
class VdsCookieConsent extends VdsElement {
  constructor() {
    super();
    this._content = null;
    this._visible = false;
    this._expanded = false;
    this._prefs = { essential: true, analytics: false, marketing: false };
    this._onKeydown = this._onKeydown.bind(this);
    this._prevFocus = null;
  }

  set content(v) {
    this._content = v;
    if (this._mounted && this._visible) this.scheduleRender();
  }
  get content() { return this._content; }

  connectedCallback() {
    if (this._mounted) return;
    this._mounted = true;
    const stored = this._loadConsent();
    this._visible = !stored;
    if (stored) {
      this._prefs = this._normalizeConsent(stored);
    } else {
      this._expanded = true;
    }
    this.scheduleRender();
    document.addEventListener("vds:manage-cookies", this._onManageCookies);
    this.onCleanup(() => document.removeEventListener("vds:manage-cookies", this._onManageCookies));
  }

  _onManageCookies = () => this.openPreferences();

  /** Reopen banner with current stored preferences (GDPR withdraw/change). */
  openPreferences() {
    const stored = this._loadConsent();
    if (stored) this._prefs = this._normalizeConsent(stored);
    this._expanded = true;
    this._visible = true;
    this._prevFocus = document.activeElement;
    this.scheduleRender();
    requestAnimationFrame(() => {
      const first = this.root.querySelector(".banner button, .banner input:not([disabled])");
      if (first) first.focus();
    });
  }

  _loadConsent() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return null;
      return raw;
    } catch (_) {
      return null;
    }
  }

  _normalizeConsent(raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && "essential" in parsed) {
        return {
          essential: true,
          analytics: !!parsed.analytics,
          marketing: !!parsed.marketing,
        };
      }
    } catch (_) { /* legacy string */ }
    if (raw === "accepted") return { essential: true, analytics: true, marketing: true };
    if (raw === "essential" || raw === "rejected") {
      return { essential: true, analytics: false, marketing: false };
    }
    return { essential: true, analytics: false, marketing: false };
  }

  _saveConsent(prefs) {
    const payload = {
      essential: true,
      analytics: !!prefs.analytics,
      marketing: !!prefs.marketing,
      timestamp: new Date().toISOString(),
    };
    try { localStorage.setItem(LS_KEY, JSON.stringify(payload)); } catch (_) {}
    this._prefs = payload;
    return payload;
  }

  _readFormPrefs() {
    const analytics = this.root.querySelector("#cat-analytics");
    const marketing = this.root.querySelector("#cat-marketing");
    return {
      essential: true,
      analytics: analytics ? analytics.checked : false,
      marketing: marketing ? marketing.checked : false,
    };
  }

  _applyAndHide(prefs) {
    const saved = this._saveConsent(prefs);
    this.emit("vds:cookies-saved", { consent: saved });
    if (saved.analytics || saved.marketing) {
      this.emit("vds:cookies-accepted", { level: "all", consent: saved });
    } else {
      this.emit("vds:cookies-essential", { level: "essential", consent: saved });
    }
    this._hide();
  }

  _acceptAll() {
    this._applyAndHide({ essential: true, analytics: true, marketing: true });
  }

  _essentialOnly() {
    this._applyAndHide({ essential: true, analytics: false, marketing: false });
  }

  _savePreferences() {
    this._applyAndHide(this._readFormPrefs());
  }

  _toggleExpand() {
    this._expanded = !this._expanded;
    this.scheduleRender();
  }

  _hide() {
    this._visible = false;
    this._expanded = false;
    document.removeEventListener("keydown", this._onKeydown);
    const banner = this.root.querySelector(".banner");
    if (banner) {
      banner.classList.add("out");
      const t = setTimeout(() => {
        if (!this._visible) this.paint(this._styles(), "");
        if (this._prevFocus && typeof this._prevFocus.focus === "function") {
          try { this._prevFocus.focus(); } catch (_) {}
        }
        this._prevFocus = null;
      }, 320);
      this.onCleanup(() => clearTimeout(t));
    } else {
      this.paint(this._styles(), "");
    }
  }

  _openLegal(e, panel) {
    e.preventDefault();
    document.dispatchEvent(new CustomEvent("vds:open-legal", { detail: { panel }, bubbles: true }));
  }

  _categoryRow(id, label, desc, checked, disabled) {
    const dis = disabled ? " disabled checked" : checked ? " checked" : "";
    const disAttr = disabled ? ' disabled aria-disabled="true"' : "";
    return `
      <label class="cat" for="${id}">
        <input type="checkbox" id="${id}" class="cat-input"${dis}${disAttr}
          aria-describedby="${id}-desc" />
        <span class="cat-body">
          <span class="cat-label">${esc(label)}</span>
          <span class="cat-desc" id="${id}-desc">${esc(desc)}</span>
        </span>
      </label>`;
  }

  render() {
    if (!this._visible) {
      document.removeEventListener("keydown", this._onKeydown);
      this.paint(this._styles(), "");
      return;
    }

    const d = this._content || {};
    const cats = d.categories || {};
    const legal = d.legalLinks || {};
    const expanded = this._expanded;
    const p = this._prefs;

    const categoriesHtml = `
      <div class="cats" role="group" aria-label="${esc(d.categoriesLabel || "Cookie categories")}">
        ${this._categoryRow("cat-essential", cats.essential?.label || "Necessary", cats.essential?.desc || "", true, true)}
        ${this._categoryRow("cat-analytics", cats.analytics?.label || "Analytics", cats.analytics?.desc || "", p.analytics, false)}
        ${this._categoryRow("cat-marketing", cats.marketing?.label || "Marketing", cats.marketing?.desc || "", p.marketing, false)}
      </div>`;

    const legalHtml = `
      <nav class="legal-nav" aria-label="${esc(d.legalNavLabel || "Legal documents")}">
        <button type="button" class="legal-link" data-panel="privacy">${esc(legal.privacy || "Privacy")}</button>
        <span class="sep" aria-hidden="true">·</span>
        <button type="button" class="legal-link" data-panel="cookies">${esc(legal.cookies || "Cookies")}</button>
        <span class="sep" aria-hidden="true">·</span>
        <button type="button" class="legal-link" data-panel="terms">${esc(legal.terms || "Terms")}</button>
      </nav>`;

    this.paint(this._styles(), `
      <div class="banner${expanded ? " expanded" : ""}" role="dialog" aria-modal="true"
        aria-labelledby="cc-title" aria-describedby="cc-msg">
        <h2 class="title" id="cc-title">${esc(d.title || "Cookie consent")}</h2>
        <p class="msg" id="cc-msg">${esc(d.message || "")}</p>
        ${expanded ? categoriesHtml : ""}
        ${legalHtml}
        <div class="actions">
          ${expanded ? "" : `<button type="button" class="btn customize">${esc(d.customize || "Customize")}</button>`}
          <button type="button" class="btn essential">${esc(d.essentialOnly || "Only necessary")}</button>
          ${expanded ? `<button type="button" class="btn save">${esc(d.savePreferences || "Save preferences")}</button>` : ""}
          <button type="button" class="btn accept">${esc(d.acceptAll || "Accept all")}</button>
        </div>
        <button type="button" class="policy-link">${esc(d.policyLabel || "Cookie policy")}</button>
      </div>
    `);

    const analytics = this.root.querySelector("#cat-analytics");
    const marketing = this.root.querySelector("#cat-marketing");
    if (analytics) analytics.checked = !!p.analytics;
    if (marketing) marketing.checked = !!p.marketing;

    this._wire();
    document.removeEventListener("keydown", this._onKeydown);
    document.addEventListener("keydown", this._onKeydown);
    this.onCleanup(() => document.removeEventListener("keydown", this._onKeydown));
  }

  _wire() {
    const banner = this.root.querySelector(".banner");
    const customize = this.root.querySelector(".customize");
    const essential = this.root.querySelector(".essential");
    const accept = this.root.querySelector(".accept");
    const save = this.root.querySelector(".save");
    const policy = this.root.querySelector(".policy-link");

    if (customize) this.listen(customize, "click", () => this._toggleExpand());
    if (essential) this.listen(essential, "click", () => this._essentialOnly());
    if (accept) this.listen(accept, "click", () => this._acceptAll());
    if (save) this.listen(save, "click", () => this._savePreferences());
    if (policy) this.listen(policy, "click", (e) => this._openLegal(e, "cookies"));

    this.root.querySelectorAll(".legal-link").forEach((btn) => {
      this.listen(btn, "click", (e) => {
        const panel = btn.getAttribute("data-panel");
        if (panel) this._openLegal(e, panel);
      });
    });

    if (banner) {
      this.listen(banner, "keydown", (e) => {
        if (e.key !== "Tab") return;
        const focusable = banner.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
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
  }

  _onKeydown(e) {
    if (!this._visible) return;
    if (e.key === "Escape") {
      if (this._expanded && this._loadConsent()) {
        this._hide();
      } else if (this._expanded) {
        this._expanded = false;
        this.scheduleRender();
      }
    }
  }

  _styles() {
    return `
    :host {
      display: block; position: fixed; bottom: 20px; left: 20px; z-index: 1500;
      max-width: min(460px, calc(100vw - 40px)); pointer-events: none;
    }
    .banner {
      pointer-events: auto;
      background: var(--vds-color-surface); border: 1px solid var(--vds-color-border);
      border-radius: var(--vds-radius-lg); padding: 20px 20px 16px;
      box-shadow: var(--vds-shadow-lg);
      opacity: 0; transform: translateY(16px);
      animation: in var(--vds-motion-normal) var(--vds-ease-out) forwards;
      transition: opacity var(--vds-motion-normal) var(--vds-ease), transform var(--vds-motion-normal) var(--vds-ease);
    }
    .banner.out { opacity: 0; transform: translateY(16px); pointer-events: none; }
    .banner.expanded { max-height: min(85vh, 560px); overflow-y: auto; -webkit-overflow-scrolling: touch; }
    @keyframes in { to { opacity: 1; transform: none; } }
    .title { margin: 0 0 8px; font-size: 1rem; font-weight: 700; letter-spacing: -0.02em; color: var(--vds-color-text-primary); }
    .msg { margin: 0 0 14px; font-size: .84rem; line-height: 1.55; color: var(--vds-color-text-secondary); }
    .cats { display: grid; gap: 10px; margin-bottom: 14px; }
    .cat {
      display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px;
      border: 1px solid var(--vds-color-border); border-radius: var(--vds-radius-md);
      background: var(--vds-color-surface-2); cursor: pointer;
      transition: border-color var(--vds-motion-fast) var(--vds-ease), background var(--vds-motion-fast) var(--vds-ease);
    }
    .cat:has(.cat-input:not(:disabled):checked) { border-color: var(--vds-color-accent); background: var(--vds-color-accent-soft); }
    .cat-input {
      flex-shrink: 0; width: 18px; height: 18px; margin-top: 2px; accent-color: var(--vds-color-accent);
      cursor: pointer;
    }
    .cat-input:disabled { cursor: not-allowed; opacity: .7; }
    .cat-body { display: grid; gap: 2px; min-width: 0; }
    .cat-label { font-size: .84rem; font-weight: 600; color: var(--vds-color-text-primary); }
    .cat-desc { font-size: .78rem; line-height: 1.45; color: var(--vds-color-text-secondary); }
    .legal-nav {
      display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px;
      margin-bottom: 14px; font-size: .78rem;
    }
    .legal-link {
      background: none; border: none; padding: 2px 0; font-family: inherit;
      color: var(--vds-color-accent); text-decoration: underline; cursor: pointer; font-size: inherit;
    }
    .legal-link:hover { opacity: .85; }
    .legal-link:focus-visible { outline: 2px solid var(--vds-color-accent); outline-offset: 2px; border-radius: 2px; }
    .sep { color: var(--vds-color-text-tertiary); user-select: none; }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .btn {
      padding: 9px 18px; border-radius: var(--vds-radius-pill); font-size: .8rem; font-weight: 600;
      font-family: inherit; cursor: pointer; border: none;
      transition: opacity var(--vds-motion-fast) var(--vds-ease), transform var(--vds-motion-fast) var(--vds-ease);
    }
    .btn:focus-visible { outline: 2px solid var(--vds-color-accent); outline-offset: 2px; }
    .btn.accept { background: var(--vds-color-accent); color: var(--vds-color-on-accent); }
    .btn.save { background: var(--vds-color-surface-2); color: var(--vds-color-text-primary); border: 1px solid var(--vds-color-border); }
    .btn.essential, .btn.customize { background: transparent; color: var(--vds-color-text-secondary); border: 1px solid var(--vds-color-border); }
    .btn:hover { opacity: .88; }
    .btn:active { transform: scale(.98); }
    .policy-link {
      display: block; margin-top: 12px; padding: 0; background: none; border: none;
      font-family: inherit; font-size: .76rem; color: var(--vds-color-text-tertiary);
      text-decoration: underline; cursor: pointer; text-align: left;
    }
    .policy-link:hover { color: var(--vds-color-accent); }
    .policy-link:focus-visible { outline: 2px solid var(--vds-color-accent); outline-offset: 2px; }
    @media (max-width: 600px) {
      :host { left: 12px; right: 12px; bottom: 12px; max-width: none; }
      .actions .btn { flex: 1 1 auto; min-width: calc(50% - 4px); text-align: center; }
    }
    @media (prefers-reduced-motion: reduce) {
      .banner { animation: none; opacity: 1; transform: none; transition: none; }
      .btn:active { transform: none; }
    }
    `;
  }
}

VdsElement.define("vds-cookie-consent", VdsCookieConsent);

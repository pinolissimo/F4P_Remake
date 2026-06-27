import { VdsElement, esc } from "./base-component.js";

const PANELS = ["privacy", "cookies", "terms"];

/**
 * Legal content modal — Privacy, Cookie Policy, Terms of Service.
 * Localized via `content`: { privacy, cookies, terms } each { title, updated, sections:[{heading, body}] }
 * Open: el.open("privacy") or document.dispatchEvent(new CustomEvent("vds:open-legal", { detail: { panel } }))
 */
class VdsLegalModal extends VdsElement {
  constructor() {
    super();
    this._content = null;
    this._openPanel = null;
    this._prevFocus = null;
    this._onKeydown = this._onKeydown.bind(this);
  }

  set content(v) { this._content = v; if (this._mounted && this._openPanel) this.scheduleRender(); }
  get content() { return this._content; }

  open(panel) {
    if (!PANELS.includes(panel)) return;
    this._openPanel = panel;
    this._prevFocus = document.activeElement;
    this.scheduleRender();
    requestAnimationFrame(() => {
      const close = this.root.querySelector(".close");
      if (close) close.focus();
    });
  }

  close() {
    this._openPanel = null;
    this.paint(this._styles(), "");
    document.removeEventListener("keydown", this._onKeydown);
    if (this._prevFocus && typeof this._prevFocus.focus === "function") {
      try { this._prevFocus.focus(); } catch (_) {}
    }
    this._prevFocus = null;
  }

  render() {
    if (!this._openPanel) {
      this.paint(this._styles(), "");
      return;
    }
    const data = this._content || {};
    const panel = data[this._openPanel] || {};
    const sections = Array.isArray(panel.sections) ? panel.sections : [];
    const body = sections.map((s) => `
      <section class="sec">
        <h3>${esc(s.heading || "")}</h3>
        <p>${esc(s.body || "")}</p>
      </section>
    `).join("");

    this.paint(this._styles(), `
      <div class="backdrop" part="backdrop" aria-hidden="true"></div>
      <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="legal-title">
        <header class="head">
          <h2 id="legal-title">${esc(panel.title || "")}</h2>
          ${panel.updated ? `<p class="upd">${esc(panel.updated)}</p>` : ""}
          <button type="button" class="close" aria-label="${esc(panel.closeLabel || "Close")}">×</button>
        </header>
        <div class="body" tabindex="-1">${body}</div>
      </div>
    `);
    this._wire();
    document.removeEventListener("keydown", this._onKeydown);
    document.addEventListener("keydown", this._onKeydown);
  }

  _wire() {
    const backdrop = this.root.querySelector(".backdrop");
    const close = this.root.querySelector(".close");
    const dialog = this.root.querySelector(".dialog");
    if (backdrop) this.listen(backdrop, "click", () => this.close());
    if (close) this.listen(close, "click", () => this.close());
    if (dialog) {
      this.listen(dialog, "keydown", (e) => {
        if (e.key !== "Tab") return;
        const focusable = dialog.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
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
    if (e.key === "Escape") this.close();
  }

  _styles() {
    return `
    :host { display: contents; }
    .backdrop {
      position: fixed; inset: 0; z-index: var(--vds-z-modal, 2000);
      background: rgba(0,0,0,.45); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px);
      opacity: 0; animation: fadeIn var(--vds-motion-normal) var(--vds-ease-out) forwards;
    }
    .dialog {
      position: fixed; z-index: calc(var(--vds-z-modal, 2000) + 1);
      top: 50%; left: 50%; width: min(92vw, 640px); max-height: min(85vh, 720px);
      display: flex; flex-direction: column;
      background: var(--vds-color-surface); border: 1px solid var(--vds-color-border);
      border-radius: var(--vds-radius-xl); box-shadow: var(--vds-shadow-lg);
      transform: translate(-50%, -48%) scale(.98); opacity: 0;
      animation: slideIn var(--vds-motion-normal) var(--vds-ease-out) forwards;
    }
    @keyframes fadeIn { to { opacity: 1; } }
    @keyframes slideIn { to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
    .head {
      position: relative; padding: 24px 56px 16px 24px;
      border-bottom: 1px solid var(--vds-color-border); flex-shrink: 0;
    }
    .head h2 { margin: 0; font-size: 1.35rem; letter-spacing: -0.02em; color: var(--vds-color-text-primary); }
    .upd { margin: 6px 0 0; font-size: .8rem; color: var(--vds-color-text-tertiary); }
    .close {
      position: absolute; top: 16px; right: 16px; width: 36px; height: 36px;
      border: none; border-radius: var(--vds-radius-pill); background: var(--vds-color-surface-2);
      color: var(--vds-color-text-secondary); font-size: 1.4rem; line-height: 1; cursor: pointer;
      transition: background var(--vds-motion-fast) var(--vds-ease), color var(--vds-motion-fast) var(--vds-ease);
    }
    .close:hover { background: var(--vds-color-accent-soft); color: var(--vds-color-accent); }
    .close:focus-visible { outline: 2px solid var(--vds-color-accent); outline-offset: 2px; }
    .body { overflow-y: auto; padding: 20px 24px 28px; -webkit-overflow-scrolling: touch; }
    .sec { margin-bottom: 20px; }
    .sec:last-child { margin-bottom: 0; }
    .sec h3 { margin: 0 0 8px; font-size: 1rem; color: var(--vds-color-text-primary); }
    .sec p { margin: 0; font-size: .92rem; line-height: 1.65; color: var(--vds-color-text-secondary); white-space: pre-line; }
    @media (max-width: 520px) {
      .dialog { width: 100%; max-height: 92vh; top: auto; bottom: 0; left: 0; right: 0;
        border-radius: var(--vds-radius-xl) var(--vds-radius-xl) 0 0;
        transform: translateY(100%); animation: slideUp var(--vds-motion-normal) var(--vds-ease-out) forwards; }
      @keyframes slideUp { to { opacity: 1; transform: translateY(0); } }
    }
    @media (prefers-reduced-motion: reduce) {
      .backdrop, .dialog { animation: none; opacity: 1; transform: translate(-50%, -50%); }
      @media (max-width: 520px) { .dialog { transform: none; } }
    }
    `;
  }
}

VdsElement.define("vds-legal-modal", VdsLegalModal);

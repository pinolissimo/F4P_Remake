import { VdsElement, esc } from "./base-component.js";
import { iconSvg } from "./vds-icons.js";

/**
 * <vds-back-top></vds-back-top>
 * Fixed FAB bottom-left. Visible after scroll threshold; scrolls to #top.
 * Localized via `label` (aria-label).
 */
class VdsBackTop extends VdsElement {
  constructor() {
    super();
    this._visible = false;
    this._label = "Back to top";
    this._threshold = 320;
  }

  set label(v) {
    this._label = String(v ?? "");
    const btn = this.root.querySelector(".fab");
    if (btn) btn.setAttribute("aria-label", this._label);
  }
  get label() { return this._label; }

  render() {
    const arrow = iconSvg("arrowUp") || "";
    this.paint(this._styles(), `
      <button class="fab${this._visible ? " is-visible" : ""}" type="button" aria-label="${esc(this._label)}">${arrow}</button>
    `);
    this._wire();
  }

  _wire() {
    const btn = this.root.querySelector(".fab");
    if (!btn) return;
    this.listen(btn, "click", () => {
      const top = document.getElementById("top");
      if (top) top.scrollIntoView({ behavior: "auto" });
      else window.scrollTo({ top: 0, behavior: "auto" });
      btn.focus();
    });
    let scrollRaf = 0;
    const scheduleScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        this._syncVisibility();
      });
    };
    this.listen(window, "scroll", scheduleScroll, { passive: true });
    this.listen(window, "resize", scheduleScroll, { passive: true });
    requestAnimationFrame(() => this._syncVisibility());
  }

  _syncVisibility() {
    const show = (window.scrollY || document.documentElement.scrollTop) > this._threshold;
    if (show === this._visible) return;
    this._visible = show;
    const btn = this.root.querySelector(".fab");
    if (btn) btn.classList.toggle("is-visible", show);
  }

  _styles() {
    return `
    :host { display: block; }
    .fab {
      position: fixed;
      bottom: max(20px, env(safe-area-inset-bottom, 0px));
      left: max(20px, env(safe-area-inset-left, 0px));
      z-index: var(--vds-z-fab, 1100);
      width: 52px; height: 52px; padding: 0; border: none;
      border-radius: var(--vds-radius-pill);
      display: grid; place-items: center; cursor: pointer;
      background: var(--vds-color-accent-cta); color: var(--vds-color-on-accent);
      box-shadow: var(--vds-shadow-md);
      opacity: 0; transform: translateY(12px) scale(0.92); pointer-events: none;
      transition: transform var(--vds-motion-normal) var(--vds-ease-out),
                  opacity var(--vds-motion-normal) var(--vds-ease-out),
                  box-shadow var(--vds-motion-fast) var(--vds-ease);
      will-change: transform, opacity;
    }
    .fab svg { width: 22px; height: 22px; display: block; }
    .fab.is-visible { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }
    .fab:hover { transform: translateY(-3px) scale(1.04); box-shadow: var(--vds-shadow-lg); background: var(--vds-color-accent-cta-hover); }
    .fab:active { transform: translateY(0) scale(0.98); }
    .fab:focus { outline: none; }
    .fab:focus-visible { outline: 2px solid var(--vds-color-accent); outline-offset: 3px; }
    @media (max-width: 900px) {
      .fab { bottom: max(65px, env(safe-area-inset-bottom, 0px)); }
    }
    @media (prefers-reduced-motion: reduce) {
      .fab { transition: none; will-change: auto; }
      .fab:hover, .fab:active { transform: none; }
    }
    `;
  }
}

VdsElement.define("vds-back-top", VdsBackTop);

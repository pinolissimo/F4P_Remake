import { VdsElement, esc } from "./base-component.js";

/**
 * <vds-button variant="primary|secondary|ghost" size="md|lg" href="#">Label</vds-button>
 * Renders an anchor (if href) or button. Label via default slot.
 */
class VdsButton extends VdsElement {
  render() {
    const variant = this.attr("variant", "primary");
    const size = this.attr("size", "md");
    const href = this.attr("href");
    const tag = href ? "a" : "button";
    const hrefAttr = href ? ` href="${esc(href)}"` : ` type="button"`;

    this.paint(this._styles(), `
      <${tag} class="btn v-${esc(variant)} s-${esc(size)}"${hrefAttr}>
        <span class="lbl"><slot></slot></span>
      </${tag}>
    `);

    const el = this.root.querySelector(".btn");
    if (!href) this.listen(el, "click", () => this.emit("vds:click"));
  }

  _styles() {
    return `
    :host { display: inline-block; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      font-family: inherit; font-weight: 600; text-decoration: none; cursor: pointer;
      border-radius: var(--vds-radius-pill); border: 1px solid transparent;
      white-space: nowrap; line-height: 1;
      transition: transform var(--vds-motion-fast) var(--vds-ease),
                  background var(--vds-motion-fast) var(--vds-ease),
                  border-color var(--vds-motion-fast) var(--vds-ease),
                  box-shadow var(--vds-motion-fast) var(--vds-ease);
    }
    .s-md { height: 48px; padding: 0 24px; font-size: .95rem; }
    .s-lg { height: 56px; padding: 0 32px; font-size: 1.05rem; }
    .v-primary { background: var(--vds-color-accent-cta); color: var(--vds-color-on-accent); box-shadow: var(--vds-shadow-md); }
    .v-primary:hover { background: var(--vds-color-accent-cta-hover); transform: translateY(-2px); box-shadow: var(--vds-shadow-lg); }
    .v-secondary { background: rgba(255,255,255,.12); color: #fff; border-color: rgba(255,255,255,.3); backdrop-filter: blur(8px); }
    .v-secondary:hover { background: rgba(255,255,255,.2); transform: translateY(-2px); }
    .v-ghost { background: transparent; color: var(--vds-color-accent); border-color: var(--vds-color-border-strong); }
    .v-ghost:hover { background: var(--vds-color-accent-soft); transform: translateY(-2px); }
    .btn:active { transform: translateY(0); }
    @media (prefers-reduced-motion: reduce) { .btn { transition: none; } .btn:hover { transform: none; } }
    `;
  }
}

VdsElement.define("vds-button", VdsButton);

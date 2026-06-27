import { VdsElement, esc } from "./base-component.js";
import { iconSvg } from "./vds-icons.js";

/**
 * <vds-card variant="glass|elevated|outline" glow icon="⚡" banner-src="…" title="…">body…</vds-card>
 * Generic premium card. Title via attr or [slot=title]; body via default slot.
 * Optional full-width banner via banner-src (hides icon block).
 */
class VdsCard extends VdsElement {
  static get observedAttributes() {
    return ["variant", "glow", "icon", "title", "banner-src", "banner-srcset", "banner-sizes", "banner-alt", "banner-width", "banner-height"];
  }

  attributeChangedCallback() {
    if (this._mounted) this.scheduleRender();
  }

  render() {
    const variant = this.attr("variant", "glass");
    const glow = this.hasAttribute("glow");
    const icon = this.attr("icon");
    const title = this.attr("title");
    const bannerSrc = this.attr("banner-src");
    const bannerSrcset = this.attr("banner-srcset");
    const bannerSizes = this.attr("banner-sizes", "(max-width: 620px) 100vw, (max-width: 980px) 50vw, 400px");
    const bannerAlt = this.attr("banner-alt");
    const bannerW = this.attr("banner-width", "800");
    const bannerH = this.attr("banner-height", "533");
    const hasBanner = Boolean(bannerSrc);
    const showIcon = icon && !hasBanner;

    const bannerHtml = hasBanner ? `
      <div class="banner">
        <img src="${esc(bannerSrc)}"
             ${bannerSrcset ? `srcset="${esc(bannerSrcset)}"` : ""}
             ${bannerSrcset ? `sizes="${esc(bannerSizes)}"` : ""}
             alt="${esc(bannerAlt)}"
             width="${esc(bannerW)}" height="${esc(bannerH)}"
             loading="lazy" decoding="async">
      </div>` : "";

    this.paint(this._styles(), `
      <article class="card v-${esc(variant)} ${glow ? "glow" : ""}${hasBanner ? " has-banner" : ""}">
        ${bannerHtml}
        <div class="content">
          ${showIcon ? `<div class="icon" aria-hidden="true">${iconSvg(icon) || esc(icon)}</div>` : ""}
          ${title ? `<h3 class="title">${esc(title)}</h3>` : `<div class="title"><slot name="title"></slot></div>`}
          <div class="body"><slot></slot></div>
          <div class="foot"><slot name="footer"></slot></div>
        </div>
      </article>
    `);
  }

  _styles() {
    return `
    :host { display: flex; flex-direction: column; height: 100%; min-height: 0; }
    .card {
      flex: 1;
      height: 100%;
      box-sizing: border-box;
      padding: clamp(22px, 3vw, 32px);
      border-radius: var(--vds-radius-xl); border: 1px solid var(--vds-color-border);
      display: flex; flex-direction: column;
      overflow: hidden;
      transition: transform var(--vds-motion-normal) var(--vds-ease-out),
                  box-shadow var(--vds-motion-normal) var(--vds-ease),
                  border-color var(--vds-motion-normal) var(--vds-ease);
    }
    :host([glow]) .card {
      position: relative;
      isolation: isolate;
    }
    :host([glow]) .banner,
    :host([glow]) .content {
      position: relative;
      z-index: 2;
    }
    :host([glow]) .card::before,
    :host([glow]) .card::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      padding: 2px;
      pointer-events: none;
      -webkit-mask:
        linear-gradient(#fff 0 0) content-box,
        linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask:
        linear-gradient(#fff 0 0) content-box,
        linear-gradient(#fff 0 0);
      mask-composite: exclude;
    }
    :host([glow]) .card::before {
      z-index: 0;
      background: linear-gradient(
        135deg,
        var(--vds-color-accent),
        var(--vds-accent-cyan),
        var(--vds-color-accent)
      );
      opacity: 0.3;
      transition: opacity var(--vds-motion-normal) var(--vds-ease);
    }
    :host([glow]) .card::after {
      z-index: 1;
      background: linear-gradient(
        90deg,
        transparent 0%,
        transparent 28%,
        rgba(43, 212, 255, 0.35) 38%,
        var(--vds-accent-cyan) 44%,
        #fff 50%,
        var(--vds-accent-cyan) 56%,
        rgba(43, 212, 255, 0.35) 62%,
        transparent 72%,
        transparent 100%
      );
      opacity: 0;
      transform: translateX(-115%);
    }
    :host([glow]) .card:hover::before {
      opacity: 0.9;
    }
    :host([glow]) .card:hover::after {
      will-change: transform, opacity;
      animation: vds-electric-sweep 0.78s var(--vds-ease-out) forwards;
    }
    @keyframes vds-electric-sweep {
      0% { transform: translateX(-115%); opacity: 0; }
      10% { opacity: 1; }
      18% { opacity: 0.45; }
      26% { opacity: 1; }
      82% { opacity: 0.95; }
      100% { transform: translateX(215%); opacity: 0; }
    }
    .card.has-banner { padding: 0; }
    .content {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      padding: clamp(22px, 3vw, 32px);
    }
    .banner {
      flex-shrink: 0;
      width: 100%;
      aspect-ratio: 2 / 1;
      overflow: hidden;
      background: var(--vds-color-accent-soft);
    }
    .banner img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .v-glass { background: var(--vds-color-surface-glass); backdrop-filter: blur(var(--vds-blur-glass)); -webkit-backdrop-filter: blur(var(--vds-blur-glass)); box-shadow: var(--vds-shadow-sm); }
    .v-elevated { background: var(--vds-color-surface); box-shadow: var(--vds-shadow-md); }
    .v-outline { background: transparent; }
    .card:hover { transform: translateY(-6px); box-shadow: var(--vds-shadow-lg); border-color: var(--vds-color-border-strong); }
    .glow:hover { box-shadow: var(--vds-shadow-glow); border-color: transparent; }
    .icon {
      width: 54px; height: 54px; border-radius: var(--vds-radius-md);
      display: grid; place-items: center; font-size: 1.6rem; margin-bottom: 18px;
      background: var(--vds-color-accent-soft); color: var(--vds-color-accent);
    }
    .icon svg { width: 26px; height: 26px; display: block; }
    .title { font-size: 1.3rem; font-weight: 650; letter-spacing: -0.015em; margin: 0 0 10px; color: var(--vds-color-text-primary); }
    .body { flex: 1; min-height: 0; color: var(--vds-color-text-secondary); line-height: 1.6; font-size: 1rem; }
    ::slotted(p) { margin: 0; }
    .foot { margin-top: auto; }
    .foot:empty { display: none; }
    @media (prefers-reduced-motion: reduce) {
      .card { transition: none; }
      .card:hover { transform: none; }
      :host([glow]) .card::after { display: none; }
      :host([glow]) .card:hover::before { opacity: 0.65; }
      :host([glow]) .card:hover::after { animation: none; will-change: auto; }
    }
    `;
  }
}

VdsElement.define("vds-card", VdsCard);

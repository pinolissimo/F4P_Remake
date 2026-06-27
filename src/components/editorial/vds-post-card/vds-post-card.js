import { VDSElement } from "../../../core/editorial/VDSElement.js";
import { VDSLanguageManager } from "../../../core/data/VDSLanguageManager.js";

const DICT = {
  en: { readMore: "Read more" },
  es: { readMore: "Leer más" },
  it: { readMore: "Leggi di più" }
};

export class VdsPostCard extends VDSElement {
  constructor() {
    super();
    this._data = {};
  }

  set data(value) {
    this._data = value || {};
    this.render();
  }

  get data() {
    return this._data;
  }

  connectedCallback() {
    super.connectedCallback();
    this._langHandler = () => this.render();
    window.addEventListener("vds-lang-changed", this._langHandler);
  }

  disconnectedCallback() {
    window.removeEventListener("vds-lang-changed", this._langHandler);
  }

  _asset(path) {
    const clean = String(path || "").replace(/^\/+/, "");
    return new URL(clean, document.baseURI).href;
  }

  _resolveImage() {
    if (this._data?.imageWebp) {
      return this._asset(this._data.imageWebp);
    }
    if (this._data?.image) {
      const img = this._data.image;
      if (img.startsWith("http")) return img;
      if (img.endsWith(".webp")) return this._asset(img);
      const webp = img.replace(/\.(jpe?g|png)$/i, ".webp");
      return this._asset(webp);
    }
    if (this._data?.id) return this._asset(`assets/images/posts/${this._data.id}.webp`);
    return this._asset("assets/images/newposter.webp");
  }

  _badgeMeta() {
    const id = this._data.categoryId;
    if (id === "external") {
      return { label: this._data.category || "Events External", color: "#FFB12C", bg: "rgba(255, 177, 44, 0.16)" };
    }
    if (id === "events") {
      return { label: this._data.category || "Events", color: "#94C125", bg: "rgba(148, 193, 37, 0.16)" };
    }
    return { label: this._data.category || "News", color: "#1370B7", bg: "rgba(19, 112, 183, 0.12)" };
  }

  render() {
    if (!this._data?.id) return;

    const imagePath = this._resolveImage();
    const fallbackImage = this._asset("assets/images/newposter.webp");
    const lang = VDSLanguageManager.getLanguage();
    const t = DICT[lang] || DICT.en;
    const title = this._data.title || "";
    const badge = this._badgeMeta();
    const excerpt = this._data.excerpt || "";

    this.applyStyle(`
      :host { display: block; width: 100%; max-width: 100%; height: 100%; flex-shrink: 0; user-select: none; }
      .card { position: relative; display: flex; flex-direction: column; height: 100%; min-height: 0; overflow: hidden; cursor: pointer; outline: none; border-radius: 24px; background: var(--vds-color-surface, #ffffff); border: none; box-shadow: var(--vds-shadow-md, 0 4px 16px rgba(0,0,0,.06)); transition: transform var(--vds-motion-normal, .32s) var(--vds-ease, ease), box-shadow var(--vds-motion-normal, .32s) var(--vds-ease, ease); isolation: isolate; }
      .card:hover { transform: translateY(-6px) scale(1.015); box-shadow: var(--vds-shadow-lg, 0 10px 30px rgba(0,0,0,.08)); }
      :host-context(:root[data-theme="dark"]) .card,
      :host-context(:root[data-theme="dark"]) .card:hover { background: var(--vds-color-surface, #1c1c1e); }
      @media (prefers-color-scheme: dark) {
        :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .card,
        :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .card:hover { background: var(--vds-color-surface, #1c1c1e); }
      }
      .card:focus-visible { outline: 3px solid var(--vds-color-accent, #0071e3); outline-offset: 3px; }
      .image-container { width: 100%; aspect-ratio: 16 / 9; flex: 0 0 auto; position: relative; overflow: hidden; background: var(--vds-color-surface-2, #f5f5f7); border-radius: 24px 24px 0 0; }
      img { width: 100%; height: 100%; object-fit: cover; object-position: center; display: block; transition: transform var(--vds-motion-normal, .32s) var(--vds-ease, ease); }
      .card:hover img { transform: scale(1.06); }
      .content { display: flex; flex-direction: column; flex: 1; padding: 18px; background: var(--vds-color-surface, #ffffff); }
      :host-context(:root[data-theme="dark"]) .content { background: var(--vds-color-surface, #1c1c1e); }
      @media (prefers-color-scheme: dark) {
        :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .content { background: var(--vds-color-surface, #1c1c1e); }
      }
      .category {
        position: absolute;
        top: 12px;
        left: 12px;
        z-index: 2;
        display: inline-block;
        margin: 0;
        padding: 5px 10px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: .06em;
        color: ${badge.color};
        background: ${badge.bg};
      }
      h3 { margin: 0 0 10px; font-size: clamp(0.95rem, 2.8cqw, 1.25rem); font-weight: 800; line-height: 1.22; color: var(--vds-color-text-primary, #1d1d1f); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      p { margin: 0; font-size: .96rem; line-height: 1.48; color: var(--vds-color-text-secondary, #6e6e73); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
      .footer { margin-top: auto; padding-top: 16px; display: flex; align-items: center; justify-content: space-between; border-top: 1px solid var(--vds-color-border, rgba(0,0,0,.08)); }
      .read-more { font-size: .92rem; font-weight: 700; color: var(--vds-color-text-primary, #1d1d1f); }
      svg { width: 18px; height: 18px; flex-shrink: 0; transition: transform .2s ease; }
      .card:hover svg { transform: translateX(2px); }
    `);

    this.shadowRoot.innerHTML = `
      <div class="card" tabindex="0" role="article" aria-label="${title.replace(/"/g, "&quot;")}">
        <div class="image-container">
          <span class="category">${badge.label}</span>
          <picture>
            <source srcset="${imagePath}" type="image/webp">
            <img src="${imagePath}" alt="${title.replace(/"/g, "&quot;")}" width="640" height="360" loading="lazy" decoding="async" onerror="this.src='${fallbackImage}'">
          </picture>
        </div>
        <div class="content">
          <h3>${title}</h3>
          <p>${excerpt}</p>
          <div class="footer">
            <span class="read-more">${t.readMore}</span>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
          </div>
        </div>
      </div>`;
  }
}

if (!customElements.get("vds-post-card")) {
  customElements.define("vds-post-card", VdsPostCard);
}

export default VdsPostCard;

import { VdsElement, esc } from "./base-component.js";

/**
 * Interactive partner map with clickable hotspots.
 * Data: data/partners-hotspots.json
 */
class F4pPartnersMap extends VdsElement {
  constructor() {
    super();
    this._data = null;
    this._loaded = false;
  }

  connectedCallback() {
    super.connectedCallback();
    this._load();
  }

  _resolveBase() {
    const script = document.querySelector('script[src*="f4p-main"]');
    if (script?.src) return script.src.replace(/scripts\/f4p-main\.js.*$/, "");
    try {
      return new URL("./", document.baseURI).href;
    } catch (_) {
      return "./";
    }
  }

  async _load() {
    try {
      const base = this._resolveBase();
      const res = await fetch(new URL("data/partners-hotspots.json", base).href);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this._data = await res.json();
      this._loaded = true;
      this.scheduleRender();
    } catch (_) {
      this.paint(this._styles(), `<p class="empty">Partner map could not be loaded.</p>`);
    }
  }

  _hotspotHtml(partner) {
    const label = esc(partner.name);
    const href = partner.url ? esc(partner.url) : "#";
    const ext = partner.url ? ' target="_blank" rel="noopener noreferrer"' : "";
    const style = `left:${Number(partner.left)}%;top:${Number(partner.top)}%;`;
    return `<a
      class="hotspot"
      href="${href}"${ext}
      style="${style}"
      aria-label="${label} — visit website"
      title="${label}"
    ><span class="hotspot__dot" aria-hidden="true"></span><span class="hotspot__tip">${label}</span></a>`;
  }

  render() {
    if (!this._loaded) {
      this.paint(this._styles(), `<p class="empty">Loading partner map…</p>`);
      return;
    }

    const mapSrc = esc(this._data.mapSrc || "assets/imported/mappa-partners.webp");
    const w = Number(this._data.mapWidth) || 1441;
    const h = Number(this._data.mapHeight) || 839;
    const partners = Array.isArray(this._data.partners) ? this._data.partners : [];
    const hotspots = partners.map((p) => this._hotspotHtml(p)).join("\n      ");

    this.paint(this._styles(), `
      <div class="map" style="--f4p-map-ratio:${w} / ${h}">
        <img
          class="map__img"
          src="${mapSrc}"
          alt="Map of FUTURE4PRIMA partner countries"
          width="${w}"
          height="${h}"
          loading="lazy"
          decoding="async"
        >
        <div class="map__hotspots" role="list">
          ${hotspots}
        </div>
      </div>
    `);
  }

  _styles() {
    return `
    :host {
      display: block;
      width: 100%;
      --f4p-hotspot: #FFB12C;
      --f4p-hotspot-ring: rgba(255, 177, 44, 0.45);
    }
    .empty {
      margin: 0;
      padding: 1rem;
      text-align: center;
      color: var(--vds-color-text-secondary, #6e6e73);
      font-size: 0.92rem;
    }
    .map {
      position: relative;
      width: 100%;
      aspect-ratio: var(--f4p-map-ratio, 1441 / 839);
      min-height: min(52dvh, 640px);
      background: var(--vds-color-surface-2, #eef1f4);
    }
    .map__img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center;
    }
    .map__hotspots {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .hotspot {
      position: absolute;
      z-index: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      margin: -14px 0 0 -14px;
      border: none;
      border-radius: 50%;
      background: transparent;
      text-decoration: none;
      pointer-events: auto;
      cursor: pointer;
      transition: transform 150ms ease;
    }
    .hotspot:focus-visible {
      outline: 2px solid var(--f4p-hotspot, #FFB12C);
      outline-offset: 3px;
    }
    .hotspot__dot {
      display: block;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--f4p-blue, #1370b7);
      border: 2px solid #fff;
      box-shadow: 0 0 0 2px rgba(19, 112, 183, 0.35);
      transition: background 150ms ease, box-shadow 150ms ease, transform 150ms ease;
    }
    .hotspot:hover .hotspot__dot,
    .hotspot:focus-visible .hotspot__dot {
      background: var(--f4p-hotspot, #FFB12C);
      box-shadow: 0 0 0 4px var(--f4p-hotspot-ring, rgba(255, 177, 44, 0.45));
      transform: scale(1.15);
    }
    .hotspot__tip {
      position: absolute;
      bottom: calc(100% + 8px);
      left: 50%;
      transform: translateX(-50%) translateY(4px);
      padding: 4px 10px;
      border-radius: 6px;
      background: rgba(29, 29, 31, 0.92);
      color: #fff;
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 150ms ease, transform 150ms ease;
    }
    .hotspot:hover .hotspot__tip,
    .hotspot:focus-visible .hotspot__tip {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    @media (max-width: 480px) {
      .map { min-height: min(44dvh, 420px); }
      .hotspot { width: 32px; height: 32px; margin: -16px 0 0 -16px; }
      .hotspot__dot { width: 16px; height: 16px; }
    }
    `;
  }
}

VdsElement.define("f4p-partners-map", F4pPartnersMap);
export { F4pPartnersMap };

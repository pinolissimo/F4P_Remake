import { VdsElement } from "./base-component.js";

/**
 * Uniform partner logo grid — used in Partners modal when individual logos are available.
 * Fallback: composite partners.webp image via f4p-partner-strip.
 */
class F4pPartnerGrid extends VdsElement {
  static get observedAttributes() { return ["src"]; }

  render() {
    const src = this.getAttribute("src") || "assets/imported/partners.webp";
    this.root.innerHTML = `
      <style>
        :host { display: block; }
        figure { margin: 0; }
        img {
          width: 100%; height: auto; display: block;
          border-radius: var(--vds-radius-md, 12px);
          object-fit: contain;
        }
      </style>
      <figure class="f4p-partner-logos">
        <img src="${src}" alt="FUTURE4PRIMA project partner logos" loading="lazy" decoding="async" width="1920" height="646">
      </figure>`;
  }
}

customElements.define("f4p-partner-grid", F4pPartnerGrid);
export { F4pPartnerGrid };

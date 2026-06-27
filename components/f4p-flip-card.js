import { VdsElement, esc } from "./base-component.js";

/**
 * <f4p-flip-card image="..." href="..." label="Download"></f4p-flip-card>
 */
class F4pFlipCard extends VdsElement {
  static get observedAttributes() {
    return ["image", "href", "label", "alt"];
  }

  connectedCallback() {
    super.connectedCallback();
    this.render();
  }

  attributeChangedCallback() {
    if (this._mounted) this.render();
  }

  render() {
    const image = esc(this.getAttribute("image") || "");
    const href = esc(this.getAttribute("href") || "#");
    const label = esc(this.getAttribute("label") || "Download");
    const alt = esc(this.getAttribute("alt") || "");

    this.root.innerHTML = `
      <style>
        :host { display: block; }
        .card {
          width: min(320px, 100%); margin: 0 auto; border-radius: 16px; overflow: hidden;
          background: var(--vds-color-surface, #fff); border: 1px solid var(--vds-color-border, rgba(0,0,0,.1));
          box-shadow: var(--vds-shadow-md); transition: transform .25s ease, box-shadow .25s ease;
        }
        .card:hover { transform: translateY(-4px); box-shadow: var(--vds-shadow-lg); }
        img { width: 100%; aspect-ratio: 3/4; object-fit: cover; display: block; }
        a {
          display: block; text-align: center; padding: 14px; font-weight: 700; text-decoration: none;
          background: var(--f4p-blue, #1370b7); color: #fff;
        }
        a:hover { background: #0f5f9e; }
      </style>
      <article class="card">
        <img src="${image}" alt="${alt}" loading="lazy" decoding="async">
        <a href="${href}" target="_blank" rel="noopener">${label}</a>
      </article>
    `;
  }
}

customElements.define("f4p-flip-card", F4pFlipCard);

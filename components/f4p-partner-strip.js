import { VdsElement } from "./base-component.js";

class F4pPartnerStrip extends VdsElement {
  static get observedAttributes() { return ["src"]; }

  render() {
    const src = this.getAttribute("src") || "assets/imported/partners.webp";
    this.root.innerHTML = `
      <style>
        :host { display: block; padding: 32px 0; }
        img { width: 100%; height: auto; display: block; border-radius: 12px; }
      </style>
      <img src="${src}" alt="FUTURE4PRIMA project partners" loading="lazy" decoding="async" width="1920" height="646">
    `;
  }
}

customElements.define("f4p-partner-strip", F4pPartnerStrip);

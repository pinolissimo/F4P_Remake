/**
 * VDS Engine 5 — Editorial VDSElement base
 * Shadow DOM + adoptedStyleSheets for editorial/post components.
 */

export class VDSElement extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.sheet = new CSSStyleSheet();
  }

  applyStyle(css) {
    this.sheet.replaceSync(css);
    this.shadowRoot.adoptedStyleSheets = [this.sheet];
  }

  connectedCallback() {
    this.render();
  }

  render() {}

  $(selector) {
    return this.shadowRoot.querySelector(selector);
  }

  $$(selector) {
    return this.shadowRoot.querySelectorAll(selector);
  }
}

export default VDSElement;

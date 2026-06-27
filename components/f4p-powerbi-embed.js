import { VdsElement } from "./base-component.js";

const DEFAULT_SRC = "https://app.powerbi.com/view?r=eyJrIjoiMjE3MTVhMmMtNjkxNS00NjkwLWE0OTAtYmFlZDc5NTNlZGE4IiwidCI6IjdhNzM2ZDlkLWQ3NDMtNDVlMC1iMTk3LTRjYWM5NTNkMTI3YiIsImMiOjl9";

class F4pPowerbiEmbed extends VdsElement {
  static get observedAttributes() { return ["src", "layout"]; }

  render() {
    const src = this.getAttribute("src") || DEFAULT_SRC;
    const fullscreen = this.getAttribute("layout") === "fullscreen";
    this.root.innerHTML = `
      <style>
        :host { display: block; width: 100%; ${fullscreen ? "height: 100%; min-height: 0;" : ""} }
        .wrap {
          position: relative;
          width: 100%;
          ${fullscreen
            ? "height: min(72dvh, 900px); min-height: 360px; border-radius: 0;"
            : "padding-top: 56.25%; border-radius: 16px; overflow: hidden; box-shadow: var(--vds-shadow-md);"}
        }
        iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
      </style>
      <div class="wrap">
        <iframe title="E-RIM Power BI dashboard" loading="lazy" allowfullscreen src="${src}"></iframe>
      </div>
    `;
  }
}

customElements.define("f4p-powerbi-embed", F4pPowerbiEmbed);

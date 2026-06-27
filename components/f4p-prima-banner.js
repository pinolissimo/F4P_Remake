/**
 * Homepage PRIMA banner — linked image between news and events sliders.
 * <f4p-prima-banner></f4p-prima-banner>
 */
class F4pPrimaBanner extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;

    const prefix = this._prefix();
    const imgSrc = `${prefix}assets/imported/what-is-PRIMA-1.webp`;

    this.innerHTML = `
      <div class="vds-container">
        <section class="f4p-prima-banner__inner" aria-label="What is PRIMA?">
          <a class="f4p-prima-banner__link" href="https://prima-med.org/" target="_blank" rel="noopener noreferrer">
            <div class="f4p-prima-banner__media">
              <img
                src="${imgSrc}"
                alt="What is PRIMA? — Partnership for Research and Innovation in the Mediterranean Area"
                width="1920"
                height="480"
                decoding="async"
                loading="lazy"
              >
            </div>
          </a>
        </section>
      </div>`;
  }

  _prefix() {
    const p = window.location.pathname.replace(/\\/g, "/");
    return p.includes("/posts/") ? "../" : "";
  }
}

customElements.define("f4p-prima-banner", F4pPrimaBanner);

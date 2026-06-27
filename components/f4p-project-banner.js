/**
 * Homepage project banner — map image + overview CTA (between hero and news).
 * <f4p-project-banner></f4p-project-banner>
 */
class F4pProjectBanner extends HTMLElement {
  connectedCallback() {
    if (this._rendered) return;
    this._rendered = true;

    const prefix = this._prefix();
    const imgSrc = `${prefix}assets/imported/DI-COSA-TRATTA-IL-PROGETTO-TEXT-1.webp`;
    const href = `${prefix}overview.html`;

    this.innerHTML = `
      <section class="f4p-project-banner__inner" aria-label="What is the project about">
        <a class="f4p-project-banner__media-link" href="${href}">
          <div class="f4p-project-banner__media">
            <img
              src="${imgSrc}"
              alt="What is the project about? — Euro-Mediterranean research and innovation"
              width="1920"
              height="480"
              decoding="async"
              fetchpriority="high"
            >
          </div>
        </a>
        <div class="f4p-project-banner__cta">
          <h2 class="f4p-project-banner__title">FUTURE4PRIMA aims to:</h2>
          <p class="f4p-project-banner__desc">Develop a strategic plan for research and innovation (R&amp;I) in the Euro-Mediterranean region.</p>
          <a class="f4p-btn f4p-btn--orange f4p-project-banner__btn" href="${href}">Click Here!</a>
        </div>
      </section>`;
  }

  _prefix() {
    const p = window.location.pathname.replace(/\\/g, "/");
    return p.includes("/posts/") ? "../" : "";
  }
}

customElements.define("f4p-project-banner", F4pProjectBanner);

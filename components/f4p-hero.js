import { VdsElement } from "./base-component.js";

/**
 * <f4p-hero video-webm="..." poster="..."></f4p-hero>
 * Full-viewport hero — WebM only, WebP poster.
 */
class F4pHero extends VdsElement {
  constructor() {
    super();
    this._revealVideo = null;
  }

  static get observedAttributes() {
    return ["video-webm", "poster"];
  }

  attributeChangedCallback() {
    if (this._mounted) this.scheduleRender();
  }

  render() {
    const videoWebm = this.getAttribute("video-webm") || "assets/video/FUTURE4PRIMA.webm";
    const poster = this.getAttribute("poster") || "assets/video/poster.webp";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.root.innerHTML = `
      <style>
        :host { display: block; }
        .wrap {
          position: relative;
          min-height: 100svh;
          overflow: hidden;
          background: #000;
          content-visibility: auto;
        }
        .media {
          position: absolute;
          inset: 0;
        }
        .poster, video {
          position: absolute; inset: 0;
          width: 100%; height: 100%; object-fit: cover; display: block;
        }
        video {
          opacity: 0;
          transition: opacity .8s var(--vds-ease-out, ease);
          will-change: opacity;
        }
        video.is-visible { opacity: 1; }
        @media (prefers-reduced-motion: reduce) { video { display: none; } }
      </style>
      <section class="wrap">
        <div class="media">
          <img class="poster" src="${poster}" alt="" fetchpriority="high" decoding="async" width="1920" height="1080">
          ${reduced ? "" : `<video autoplay muted loop playsinline preload="none" poster="${poster}">
            <source src="${videoWebm}" type="video/webm">
          </video>`}
        </div>
      </section>
    `;

    if (!reduced) {
      const v = this.root.querySelector("video");
      if (v) {
        this._revealVideo = () => v.classList.add("is-visible");
        this.listen(v, "canplay", this._revealVideo, { once: true });
        this.listen(v, "playing", this._revealVideo, { once: true });
        if (v.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) this._revealVideo();
        v.play().catch(() => {});
      }
    }
  }
}

customElements.define("f4p-hero", F4pHero);

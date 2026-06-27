import { VdsElement, esc } from "./base-component.js";

class F4pNewsletterCta extends VdsElement {
  _prefix() {
    const p = window.location.pathname.replace(/\\/g, "/");
    return p.includes("/posts/") ? "../" : "";
  }

  render() {
    const prefix = this._prefix();
    this.root.innerHTML = `
      <style>
        :host { display: block; }
        .band {
          text-align: center; padding: clamp(48px, 8vw, 80px) clamp(20px, 5vw, 40px);
          background: linear-gradient(135deg, var(--f4p-blue, #1370b7), #0a4d7a); color: #fff;
        }
        h2 { margin: 0 0 20px; font-size: clamp(1.5rem, 3vw, 2.25rem); font-weight: 700; }
        a {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          padding: 14px 32px; border-radius: 999px; font-weight: 700; text-decoration: none;
          background: var(--f4p-orange, #ffb12c); color: #1d1d1f;
          transition: transform .2s ease, background .2s ease;
        }
        a:hover { transform: translateY(-2px); background: #e6a028; }
      </style>
      <section class="band">
        <h2>Subscribe to Newsletter</h2>
        <a href="${prefix}mailchimp-form.html">Click here</a>
      </section>
    `;
  }
}

customElements.define("f4p-newsletter-cta", F4pNewsletterCta);

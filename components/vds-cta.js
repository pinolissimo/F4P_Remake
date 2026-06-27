import { VdsElement, esc } from "./base-component.js";

/**
 * Localized via `content`:
 *   cta.content = { title, lead, primary:{label,href}, secondary:{label,href}, microcopy }
 * Full-width dark gradient final CTA band.
 */
class VdsCta extends VdsElement {
  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  render() {
    const d = this._content || this.readJson() || {};
    const p = d.primary, s = d.secondary;
    this.paint(this._styles(), `
      <div class="band">
        <div class="glow" aria-hidden="true"></div>
        <h2 class="title">${esc(d.title || "")}</h2>
        <p class="lead">${esc(d.lead || "")}</p>
        <div class="actions">
          ${p ? `<a class="b solid" href="${esc(p.href)}">${esc(p.label)}</a>` : ""}
          ${s ? `<a class="b ghost" href="${esc(s.href)}">${esc(s.label)}</a>` : ""}
        </div>
        ${d.microcopy ? `<p class="micro">${esc(d.microcopy)}</p>` : ""}
      </div>
    `);
  }

  _styles() {
    return `
    :host { display: block; }
    .band {
      position: relative; overflow: hidden; isolation: isolate;
      text-align: center; padding: clamp(48px, 8vw, 96px) clamp(24px, 5vw, 64px);
      border-radius: var(--vds-radius-2xl);
      background: radial-gradient(120% 140% at 50% 0%, #1a2a52 0%, #0a0f1f 55%, #05070f 100%);
      color: #fff; box-shadow: var(--vds-shadow-lg);
    }
    .glow { position: absolute; inset: -40% 20% auto; height: 320px; z-index: -1;
      background: radial-gradient(closest-side, rgba(41,151,255,.5), transparent 70%); filter: blur(20px); }
    .title { margin: 0 0 14px; font-size: clamp(1.9rem, 4.5vw, 3.3rem); font-weight: 700; letter-spacing: -0.03em; line-height: 1.05; }
    .lead { margin: 0 auto 32px; max-width: 50ch; font-size: clamp(1.05rem, 1.8vw, 1.3rem); line-height: 1.55; color: rgba(255,255,255,.8); }
    .actions { display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; }
    .b { display: inline-flex; align-items: center; justify-content: center; height: 56px; padding: 0 32px; border-radius: var(--vds-radius-pill); font-weight: 600; font-size: 1.05rem; text-decoration: none; transition: transform var(--vds-motion-fast) var(--vds-ease), background var(--vds-motion-fast) var(--vds-ease); }
    .b.solid { background: #fff; color: #0a0f1f; }
    .b.solid:hover { transform: translateY(-2px); background: #f0f0f3; }
    .b.ghost { background: rgba(255,255,255,.1); color: #fff; border: 1px solid rgba(255,255,255,.3); }
    .b.ghost:hover { transform: translateY(-2px); background: rgba(255,255,255,.18); }
    .micro { margin: 22px 0 0; font-size: .9rem; color: rgba(255,255,255,.6); }
    @media (prefers-reduced-motion: reduce) { .b:hover { transform: none; } }
    `;
  }
}

VdsElement.define("vds-cta", VdsCta);

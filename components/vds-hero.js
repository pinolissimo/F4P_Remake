import { VdsElement, esc } from "./base-component.js";

/**
 * <vds-hero bg="..." bg-768="..." bg-1280="..." bg-1920="..." bg-w="1536" bg-h="1024" overlay="strong">
 *   <span slot="eyebrow">…</span>
 *   <h1 slot="title">…</h1>
 *   <p slot="subtitle">…</p>
 *   <div slot="actions">…</div>
 *   <div slot="counters">…</div>
 * </vds-hero>
 * Cinematic full-bleed hero. The background <img> is the LCP element
 * (fetchpriority=high, responsive srcset). Text overlays via Shadow DOM slots.
 */
class VdsHero extends VdsElement {
  render() {
    const overlay = this.attr("overlay", "strong");

    // The hero <img> lives in light DOM (index.html) so the preload scanner
    // discovers and paints it at first paint — it is the LCP element, no JS gate.
    const media = `
      <div class="bg" aria-hidden="true">
        <slot name="media"></slot>
        <div class="scrim scrim--${esc(overlay)}"></div>
      </div>`;

    this.paint(this._styles(), `
      <section class="hero">
        ${media}
        <div class="wrap">
          <p class="eyebrow"><slot name="eyebrow"></slot></p>
          <div class="title"><slot name="title"></slot></div>
          <div class="subtitle"><slot name="subtitle"></slot></div>
          <div class="actions"><slot name="actions"></slot></div>
          <div class="counters"><slot name="counters"></slot></div>
        </div>
        <div class="scroll-hint" aria-hidden="true"><span></span></div>
      </section>
    `);
  }

  _styles() {
    return `
    :host { display: block; }
    .hero {
      position: relative; min-height: 100svh;
      display: flex; align-items: center;
      padding: 120px clamp(20px,5vw,40px) 80px;
      overflow: hidden; isolation: isolate;
    }
    .bg { position: absolute; inset: 0; z-index: -2; }
    .bg ::slotted(img) { width: 100%; height: 100%; object-fit: cover; display: block; }
    .scrim { position: absolute; inset: 0; z-index: -1; }
    .scrim--strong {
      background:
        linear-gradient(90deg, rgba(0,0,0,.82) 0%, rgba(0,0,0,.55) 38%, rgba(0,0,0,.05) 75%),
        linear-gradient(0deg, rgba(0,0,0,.6), rgba(0,0,0,0) 45%);
    }
    .scrim--soft { background: linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,0) 70%); }
    .wrap { position: relative; width: 100%; max-width: var(--vds-max-width-wide); margin-inline: auto; }
    .eyebrow {
      margin: 0 0 18px; font-size: .8125rem; font-weight: 600;
      letter-spacing: .12em; text-transform: uppercase; color: #7fb6ff;
    }
    .title { color: #fff; max-width: 16ch; }
    ::slotted([slot="title"]) {
      margin: 0; font-weight: 700; color: #fff;
      font-size: clamp(2.6rem, 6.8vw, 5.5rem); line-height: 1.02; letter-spacing: -0.03em;
    }
    .subtitle { margin-top: 22px; max-width: 46ch; }
    ::slotted([slot="subtitle"]) {
      margin: 0; color: rgba(255,255,255,.82);
      font-size: clamp(1.0625rem, 1.9vw, 1.4rem); line-height: 1.5; font-weight: 400;
    }
    .actions { margin-top: 34px; display: flex; flex-wrap: wrap; gap: 14px; }
    .counters { margin-top: 56px; display: flex; flex-wrap: wrap; gap: clamp(28px, 6vw, 72px); }
    .scroll-hint {
      position: absolute; bottom: 26px; left: 50%; transform: translateX(-50%);
      width: 26px; height: 42px; border: 1.6px solid rgba(255,255,255,.5);
      border-radius: 999px; display: grid; justify-items: center; padding-top: 7px;
    }
    .scroll-hint span {
      width: 4px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.85);
      animation: dropd 1.6s var(--vds-ease) infinite;
    }
    @keyframes dropd { 0%{opacity:0;transform:translateY(0)} 30%{opacity:1} 70%{opacity:1} 100%{opacity:0;transform:translateY(12px)} }
    @media (max-width: 700px) {
      .scrim--strong { background: linear-gradient(0deg, rgba(0,0,0,.85), rgba(0,0,0,.35) 60%, rgba(0,0,0,.55)); }
      .title { max-width: none; }
    }
    @media (prefers-reduced-motion: reduce) { .scroll-hint span { animation: none; } }
    `;
  }
}

VdsElement.define("vds-hero", VdsHero);

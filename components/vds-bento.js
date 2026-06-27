import { VdsElement, esc } from "./base-component.js";
import { iconSvg } from "./vds-icons.js";

/** Maps i18n gridArea keys → placement classes (explicit col/row span, no named areas). */
const AREA_CLASS = {
  accent: "area-accent",
  host: "area-host",
  dark: "area-dark",
  a11y: "area-a11y",
  seo: "area-seo",
};

/**
 * <vds-bento>
 *   <script type="application/json">
 *   {"items":[{"icon":"⚡","title":"…","text":"…","size":"lg|md|sm","accent":true,"gridArea":"accent"}]}
 *   </script>
 * </vds-bento>
 * Premium modular bento grid: one dominant card + supporting cards.
 */
class VdsBento extends VdsElement {
  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  render() {
    const data = this._content || this.readJson() || {};
    const items = Array.isArray(data.items) ? data.items : [];

    const cards = items.map((it, i) => {
      const areaKey = it.gridArea && /^[a-z]+$/.test(it.gridArea) ? it.gridArea : "";
      const areaCls = AREA_CLASS[areaKey] || "";
      return `
      <div class="cell ${esc(it.size || "md")} ${it.accent ? "accent" : ""} ${areaCls} reveal" data-i="${i}">
        ${it.icon ? `<div class="icon" aria-hidden="true">${iconSvg(it.icon) || esc(it.icon)}</div>` : ""}
        <h3 class="t">${esc(it.title || "")}</h3>
        <p class="x">${esc(it.text || "")}</p>
        ${it.metric ? `<div class="metric">${esc(it.metric)}</div>` : ""}
      </div>`;
    }).join("");

    this.paint(this._styles(), `<div class="bento">${cards}</div>`);
    this._reveal();
  }

  _reveal() {
    const els = this.root.querySelectorAll(".reveal");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("on"));
      return;
    }
    const io = this.observe(new IntersectionObserver((ents, obs) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = Number(e.target.dataset.i) || 0;
        setTimeout(() => e.target.classList.add("on"), i * 70);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -32px 0px" }));
    els.forEach((el) => io.observe(el));
  }

  _styles() {
    return `
    :host { display: block; }
    .bento {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: var(--vds-space-lg);
      align-items: stretch;
    }
    .cell {
      position: relative;
      overflow: hidden;
      isolation: isolate;
      border: 1px solid var(--vds-color-border); border-radius: var(--vds-radius-xl);
      background: var(--vds-color-surface); box-shadow: var(--vds-shadow-sm);
      padding: clamp(20px, 2.6vw, 30px); display: flex; flex-direction: column; gap: 8px;
      min-height: 180px;
      opacity: 0; transform: translateY(16px);
      transition: opacity .65s var(--vds-ease-out), transform .65s var(--vds-ease-out);
    }
    .cell > * { position: relative; z-index: 2; }
    .cell::before,
    .cell::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
    }
    .cell::before {
      z-index: 0;
      opacity: 0;
      background: radial-gradient(
        ellipse 130% 90% at 50% -18%,
        color-mix(in srgb, var(--vds-color-accent) 16%, transparent) 0%,
        transparent 62%
      );
      transition: opacity var(--vds-motion-normal) var(--vds-ease);
    }
    .cell:not(.accent)::before {
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--vds-color-accent) 0%, transparent),
        inset 0 0 0 0 color-mix(in srgb, var(--vds-color-accent) 0%, transparent);
    }
    .cell:not(.accent):hover::before {
      opacity: 1;
      box-shadow:
        inset 0 0 0 1px color-mix(in srgb, var(--vds-color-accent) 28%, transparent),
        inset 0 1px 20px color-mix(in srgb, var(--vds-color-accent) 10%, transparent);
    }
    .cell::after {
      z-index: 1;
      opacity: 0;
      transform: translateX(-115%);
      background: linear-gradient(
        105deg,
        transparent 0%,
        transparent 34%,
        rgba(255, 255, 255, 0.05) 44%,
        rgba(255, 255, 255, 0.13) 50%,
        rgba(255, 255, 255, 0.05) 56%,
        transparent 66%,
        transparent 100%
      );
    }
    .cell:hover::after {
      will-change: transform, opacity;
      animation: vds-bento-sheen 0.88s var(--vds-ease-out) forwards;
    }
    @keyframes vds-bento-sheen {
      0% { transform: translateX(-115%); opacity: 0; }
      12% { opacity: 0.85; }
      88% { opacity: 0.7; }
      100% { transform: translateX(215%); opacity: 0; }
    }
    .area-accent { grid-column: 1 / span 2; grid-row: 1 / span 2; min-height: 220px; }
    .area-host   { grid-column: 3 / span 2; grid-row: 1 / span 1; }
    .area-dark   { grid-column: 3 / span 1; grid-row: 2 / span 1; }
    .area-a11y   { grid-column: 4 / span 1; grid-row: 2 / span 1; }
    .area-seo    { grid-column: 1 / span 4; grid-row: 3 / span 1; min-height: 160px; }
    .cell.on { opacity: 1; transform: translateY(0); }
    .lg .t { font-size: clamp(1.5rem, 2.4vw, 2.1rem); }
    .accent { background: linear-gradient(150deg, var(--vds-color-accent), var(--vds-accent-violet)); border-color: transparent; color: #fff; }
    .accent::before {
      background: radial-gradient(
        ellipse 150% 110% at 50% -8%,
        rgba(255, 255, 255, 0.28) 0%,
        rgba(255, 255, 255, 0.08) 42%,
        transparent 72%
      );
      box-shadow: none;
    }
    .accent:hover::before {
      opacity: 1;
      animation: vds-bento-glow 1.5s var(--vds-ease) infinite;
    }
    @keyframes vds-bento-glow {
      0%, 100% { opacity: 0.5; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.03); }
    }
    .accent .x { color: rgba(255,255,255,.85); }
    .accent .icon { background: rgba(255,255,255,.2); color: #fff; }
    .icon {
      width: 50px; height: 50px; border-radius: var(--vds-radius-md);
      display: grid; place-items: center; font-size: 1.5rem;
      background: var(--vds-color-accent-soft); color: var(--vds-color-accent);
      transition: transform var(--vds-motion-normal) var(--vds-ease);
    }
    .cell:hover .icon { transform: scale(1.06); }
    .icon svg { width: 26px; height: 26px; display: block; }
    .t { margin: 6px 0 0; font-size: clamp(1.15rem,1.6vw,1.45rem); font-weight: 650; letter-spacing: -0.02em; }
    .x { margin: 0; color: var(--vds-color-text-secondary); line-height: 1.55; }
    .metric { margin-top: auto; font-size: clamp(2rem,3.4vw,3rem); font-weight: 700; letter-spacing: -0.03em; }
    .accent .metric { color: #fff; }
    @media (max-width: 900px) {
      .bento { grid-template-columns: repeat(2, 1fr); }
      .area-accent { grid-column: 1 / span 2; grid-row: auto; min-height: 200px; }
      .area-host   { grid-column: 1 / span 2; grid-row: auto; }
      .area-dark   { grid-column: 1 / span 1; grid-row: auto; }
      .area-a11y   { grid-column: 2 / span 1; grid-row: auto; }
      .area-seo    { grid-column: 1 / span 2; grid-row: auto; }
      .cell { min-height: 168px; }
    }
    @media (max-width: 560px) {
      .bento { grid-template-columns: 1fr; }
      .area-accent, .area-host, .area-dark, .area-a11y, .area-seo {
        grid-column: 1 / -1;
        grid-row: auto;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .cell { opacity: 1; transform: none; transition: none; }
      .cell::before, .cell::after { display: none; }
      .cell:hover .icon { transform: none; }
    }
    `;
  }
}

VdsElement.define("vds-bento", VdsBento);

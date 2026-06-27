import { VdsElement, esc } from "./base-component.js";

/**
 * Localized via `content`:
 *   pricing.content = { note, plans:[{name,desc,features:[],cta:{label,href},badge,featured}] }
 * Interactive: click or Enter/Space selects a plan; featured marks the default selection on load.
 */
class VdsPricing extends VdsElement {
  constructor() {
    super();
    this._selected = -1;
  }

  set content(v) {
    this._content = v;
    const plans = Array.isArray(v?.plans) ? v.plans : [];
    const def = plans.findIndex((p) => p.featured);
    this._selected = def >= 0 ? def : (plans.length > 1 ? 1 : 0);
    if (this._mounted) this.scheduleRender();
  }
  get content() { return this._content; }

  _select(i) {
    if (i < 0 || i === this._selected) return;
    this._selected = i;
    this.root.querySelectorAll(".plan").forEach((el, idx) => {
      const on = idx === i;
      el.classList.toggle("is-selected", on);
      el.setAttribute("aria-pressed", String(on));
      const cta = el.querySelector(".pcta");
      if (cta) {
        cta.classList.toggle("solid", on);
        cta.classList.toggle("ghost", !on);
      }
      const badge = el.querySelector(".badge");
      if (badge) badge.hidden = !on;
    });
  }

  render() {
    const data = this._content || this.readJson() || {};
    const plans = Array.isArray(data.plans) ? data.plans : [];
    if (this._selected < 0 || this._selected >= plans.length) {
      const def = plans.findIndex((p) => p.featured);
      this._selected = def >= 0 ? def : (plans.length > 1 ? 1 : 0);
    }

    const cards = plans.map((p, i) => {
      const sel = i === this._selected;
      return `
      <article class="plan reveal${sel ? " is-selected" : ""}" data-index="${i}" role="button" tabindex="0"
               aria-pressed="${sel}" aria-label="${esc(p.name || "Plan")}">
        ${p.badge ? `<div class="badge"${sel ? "" : " hidden"}>${esc(p.badge)}</div>` : ""}
        <h3 class="name">${esc(p.name || "")}</h3>
        <p class="desc">${esc(p.desc || "")}</p>
        <ul class="feats">${(p.features || []).map((f) => `<li><span class="ck" aria-hidden="true">✓</span>${esc(f)}</li>`).join("")}</ul>
        ${p.cta ? `<a class="pcta ${sel ? "solid" : "ghost"}" href="${esc(p.cta.href)}" tabindex="-1">${esc(p.cta.label)}</a>` : ""}
      </article>`;
    }).join("");

    this.paint(this._styles(), `
      <div class="grid">${cards}</div>
      ${data.note ? `<p class="note">${esc(data.note)}</p>` : ""}
    `);
    this._wire();
    this._reveal();
  }

  _wire() {
    this.root.querySelectorAll(".plan").forEach((el) => {
      const i = Number(el.dataset.index);
      this.listen(el, "click", (e) => {
        if (e.target.closest(".pcta")) return;
        this._select(i);
      });
      this.listen(el, "keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this._select(i);
        }
      });
    });
  }

  _reveal() {
    const els = this.root.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("on")); return; }
    const io = this.observe(new IntersectionObserver((ents, obs) => {
      ents.forEach((e, i) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add("on"), i * 90); obs.unobserve(e.target); } });
    }, { threshold: 0.2 }));
    els.forEach((e) => io.observe(e));
  }

  _styles() {
    return `
    :host { display: block; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; align-items: stretch; }
    .plan {
      position: relative; display: flex; flex-direction: column; cursor: pointer;
      padding: clamp(24px, 3vw, 36px); border-radius: var(--vds-radius-xl);
      border: 2px solid var(--vds-color-border); background: var(--vds-color-surface); box-shadow: var(--vds-shadow-sm);
      opacity: 0; transform: translateY(24px);
      transition: opacity .6s var(--vds-ease-out), transform .6s var(--vds-ease-out),
                  box-shadow var(--vds-motion-normal) var(--vds-ease), border var(--vds-motion-fast) var(--vds-ease);
    }
    .plan.on { opacity: 1; transform: none; }
    .plan:focus { outline: none; }
    .plan:focus-visible { outline: 2px solid var(--vds-color-accent); outline-offset: 3px; }
    .plan:not(.is-selected):hover { border: 2px dashed var(--vds-color-accent); box-shadow: var(--vds-shadow-lg); }
    .plan.is-selected { border: 2px solid var(--vds-color-accent); box-shadow: var(--vds-shadow-glow); }
    .badge { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: var(--vds-color-accent-cta); color: #fff; font-size: .75rem; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; padding: 5px 14px; border-radius: 999px; white-space: nowrap; }
    .badge[hidden] { display: none; }
    .name { margin: 0 0 8px; font-size: 1.15rem; font-weight: 600; color: var(--vds-color-text-secondary); }
    .desc { margin: 0 0 20px; color: var(--vds-color-text-secondary); line-height: 1.5; }
    .feats { list-style: none; margin: 0 0 26px; padding: 0; display: grid; gap: 12px; flex: 1; }
    .feats li { display: flex; gap: 10px; align-items: flex-start; color: var(--vds-color-text-primary); line-height: 1.45; }
    .ck { color: var(--vds-color-accent); font-weight: 700; }
    .pcta { display: inline-flex; align-items: center; justify-content: center; height: 50px; border-radius: var(--vds-radius-pill); font-weight: 600; text-decoration: none; transition: transform var(--vds-motion-fast) var(--vds-ease), background var(--vds-motion-fast) var(--vds-ease); }
    .pcta.solid { background: var(--vds-color-accent-cta); color: var(--vds-color-on-accent); }
    .pcta.solid:hover { background: var(--vds-color-accent-cta-hover); transform: translateY(-2px); }
    .pcta.ghost { background: transparent; color: var(--vds-color-accent); border: 1px solid var(--vds-color-border-strong); }
    .pcta.ghost:hover { background: var(--vds-color-accent-soft); transform: translateY(-2px); }
    .note { text-align: center; margin: 28px 0 0; color: var(--vds-color-text-secondary); font-size: .9rem; }
    @media (max-width: 900px) { .grid { grid-template-columns: 1fr; max-width: 460px; margin-inline: auto; } }
    @media (prefers-reduced-motion: reduce) { .plan { opacity: 1; transform: none; transition: none; } }
    `;
  }
}

VdsElement.define("vds-pricing", VdsPricing);

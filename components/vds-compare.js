import { VdsElement, esc } from "./base-component.js";

/**
 * <vds-compare a-label="VDS Engine 5" b-label="CMS tradizionale">
 *   <script type="application/json">
 *   {"rows":[{"metric":"Lighthouse","a":"100","b":"61","aPct":100,"bPct":61,"better":"high"}]}
 *   </script>
 * </vds-compare>
 * Animated before/after performance bars. Bars animate on scroll (width via transform scaleX).
 */
class VdsCompare extends VdsElement {
  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  render() {
    const data = this._content || this.readJson() || {};
    const aLabel = data.aLabel || this.attr("a-label", "VDS Engine 5");
    const bLabel = data.bLabel || this.attr("b-label", "Tradizionale");
    const rows = Array.isArray(data.rows) ? data.rows : [];

    const rowsHtml = rows.map((r) => `
      <div class="row reveal">
        <div class="metric">${esc(r.metric || "")}${r.note ? `<span class="note">${esc(r.note)}</span>` : ""}</div>
        <div class="bars">
          <div class="bar-line">
            <div class="bar a"><span class="fill" style="--p:${Number(r.aPct) || 0}%"></span></div>
            <div class="bv a">${esc(r.a ?? "")}</div>
          </div>
          <div class="bar-line">
            <div class="bar b"><span class="fill" style="--p:${Number(r.bPct) || 0}%"></span></div>
            <div class="bv b">${esc(r.b ?? "")}</div>
          </div>
        </div>
      </div>
    `).join("");

    this.paint(this._styles(), `
      <div class="legend">
        <span class="lg a"><i></i>${esc(aLabel)}</span>
        <span class="lg b"><i></i>${esc(bLabel)}</span>
      </div>
      <div class="rows">${rowsHtml}</div>
    `);
    this._reveal();
  }

  _reveal() {
    const els = this.root.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("on")); return; }
    const io = this.observe(new IntersectionObserver((ents, obs) => {
      ents.forEach((e, i) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add("on"), i * 90); obs.unobserve(e.target); } });
    }, { threshold: 0.3 }));
    els.forEach((e) => io.observe(e));
  }

  _styles() {
    return `
    :host { display: block; }
    .legend { display: flex; gap: 24px; justify-content: center; margin-bottom: 36px; font-size: .9rem; color: var(--vds-color-text-secondary); }
    .lg { display: inline-flex; align-items: center; gap: 8px; }
    .lg i { width: 14px; height: 14px; border-radius: 4px; }
    .lg.a i { background: var(--vds-color-accent); }
    .lg.b i { background: var(--vds-color-text-tertiary); }
    .rows { display: grid; gap: 26px; }
    .row { display: grid; grid-template-columns: 200px 1fr; gap: 24px; align-items: center; }
    .metric { font-weight: 600; color: var(--vds-color-text-primary); display: flex; flex-direction: column; }
    .note { font-weight: 400; font-size: .8rem; color: var(--vds-color-text-secondary); }
    .bars { display: grid; gap: 10px; }
    .bar-line { display: grid; grid-template-columns: 1fr auto; gap: 14px; align-items: center; }
    .bar { height: 16px; border-radius: 999px; background: var(--vds-color-surface-2); overflow: hidden; }
    .fill { display: block; height: 100%; width: var(--p); border-radius: 999px; transform: scaleX(0); transform-origin: left; transition: transform 1s var(--vds-ease-out); }
    .row.on .fill { transform: scaleX(1); }
    .bar.a .fill { background: linear-gradient(90deg, var(--vds-color-accent), var(--vds-accent-violet)); }
    .bar.b .fill { background: var(--vds-color-text-tertiary); }
    .bv { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 48px; text-align: right; }
    .bv.a { color: var(--vds-color-accent); }
    .bv.b { color: var(--vds-color-text-secondary); }
    @media (max-width: 680px) { .row { grid-template-columns: 1fr; gap: 10px; } }
    @media (prefers-reduced-motion: reduce) { .fill { transition: none; transform: scaleX(1); } }
    `;
  }
}

VdsElement.define("vds-compare", VdsCompare);

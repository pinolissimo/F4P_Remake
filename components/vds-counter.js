import { VdsElement, esc } from "./base-component.js";

/**
 * <vds-counter target="100" suffix="/100" prefix="" decimals="0" duration="1800" tone="light|dark">
 *   Etichetta
 * </vds-counter>
 * Animated number that counts up once visible. rAF easing, IntersectionObserver.
 */
class VdsCounter extends VdsElement {
  constructor() {
    super();
    this._done = false;
    this._raf2 = 0;
  }

  render() {
    const prefix = this.attr("prefix", "");
    const suffix = this.attr("suffix", "");
    const tone = this.attr("tone", "");
    this.paint(this._styles(), `
      <div class="c ${tone === "light" ? "tone-light" : ""}">
        <div class="num"><span class="p">${esc(prefix)}</span><span class="val">0</span><span class="s">${esc(suffix)}</span></div>
        <div class="lbl"><slot></slot></div>
      </div>
    `);
    this._setup();
  }

  _setup() {
    const valEl = this.root.querySelector(".val");
    const target = parseFloat(this.attr("target", "0")) || 0;
    const decimals = parseInt(this.attr("decimals", "0"), 10) || 0;
    const duration = parseInt(this.attr("duration", "1600"), 10) || 1600;

    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fmt = (n) => n.toLocaleString("it-IT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

    // Reserve the final width so the suffix never shifts while counting (CLS = 0).
    const finalStr = fmt(target);
    valEl.style.display = "inline-block";
    valEl.style.textAlign = "right";
    valEl.style.minWidth = finalStr.length + "ch";

    const run = () => {
      if (this._done) return;
      this._done = true;
      if (reduced) { valEl.textContent = fmt(target); return; }
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
        valEl.textContent = fmt(target * eased);
        if (t < 1) this._raf2 = requestAnimationFrame(tick);
        else valEl.textContent = fmt(target);
      };
      this._raf2 = requestAnimationFrame(tick);
    };

    if (!("IntersectionObserver" in window)) { run(); return; }
    const io = this.observe(new IntersectionObserver((entries, obs) => {
      for (const e of entries) {
        if (e.isIntersecting) { run(); obs.unobserve(e.target); }
      }
    }, { threshold: 0.4 }));
    io.observe(this);
    this.onCleanup(() => { if (this._raf2) cancelAnimationFrame(this._raf2); });
  }

  _styles() {
    return `
    :host { display: block; }
    .num {
      font-size: clamp(2.2rem, 4.4vw, 3.4rem); font-weight: 700;
      letter-spacing: -0.03em; line-height: 1; color: var(--vds-color-text-primary);
      font-variant-numeric: tabular-nums;
    }
    .tone-light .num { color: #fff; }
    .lbl { margin-top: 8px; font-size: .9rem; color: var(--vds-color-text-secondary); }
    .tone-light .lbl { color: rgba(255,255,255,.7); }
    .p, .s { background: linear-gradient(120deg, var(--vds-color-accent), var(--vds-accent-violet)); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
    `;
  }
}

VdsElement.define("vds-counter", VdsCounter);

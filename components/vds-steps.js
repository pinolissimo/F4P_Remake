import { VdsElement, esc } from "./base-component.js";

/**
 * <vds-steps>
 *   <script type="application/json">
 *   {"steps":[{"title":"…","text":"…","day":"Giorno 1"}]}
 *   </script>
 * </vds-steps>
 * Numbered process — horizontal connected timeline (stacks on mobile).
 */
class VdsSteps extends VdsElement {
  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  render() {
    const data = this._content || this.readJson() || {};
    const steps = Array.isArray(data.steps) ? data.steps : [];
    const html = steps.map((s, i) => `
      <li class="step" data-i="${i}">
        <div class="num">${i + 1}</div>
        ${s.day ? `<div class="day">${esc(s.day)}</div>` : ""}
        <h3 class="t">${esc(s.title || "")}</h3>
        <p class="x">${esc(s.text || "")}</p>
      </li>
    `).join("");
    this.paint(this._styles(), `<ol class="steps reveal">${html}</ol>`);
    this._reveal();
  }

  _reveal() {
    const root = this.root.querySelector(".steps");
    const steps = this.root.querySelectorAll(".step");
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced || !("IntersectionObserver" in window)) {
      root?.classList.add("on");
      steps.forEach((e) => e.classList.add("on"));
      return;
    }
    const io = this.observe(new IntersectionObserver((ents, obs) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        root.classList.add("on");
        steps.forEach((el) => {
          const i = Number(el.dataset.i) || 0;
          setTimeout(() => el.classList.add("on"), i * 90);
        });
        obs.unobserve(e.target);
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -32px 0px" }));
    if (root) io.observe(root);
  }

  _styles() {
    return `
    :host { display: block; }
    .steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; counter-reset: s; }
    .step {
      position: relative; padding-top: 12px;
      opacity: 0; transform: translateY(18px);
      transition: opacity .65s var(--vds-ease-out), transform .65s var(--vds-ease-out);
    }
    .step.on { opacity: 1; transform: translateY(0); }
    @media (hover: hover) and (pointer: fine) {
      .step::before {
        content: "";
        position: absolute;
        inset: -4px -10px 0;
        border-radius: var(--vds-radius-lg);
        background: transparent;
        box-shadow: inset 0 0 0 1px transparent;
        transition: background var(--vds-motion-normal) var(--vds-ease),
                    box-shadow var(--vds-motion-normal) var(--vds-ease);
        pointer-events: none;
        z-index: 0;
      }
      .step.on {
        transition: opacity .65s var(--vds-ease-out),
                    transform var(--vds-motion-normal) var(--vds-ease-out);
      }
      .num {
        transition: transform .55s var(--vds-ease-out) .08s,
                    box-shadow var(--vds-motion-normal) var(--vds-ease);
      }
      .t { transition: color var(--vds-motion-normal) var(--vds-ease); }
      .step.on:hover {
        transform: translateY(-5px);
      }
      .step.on:hover::before {
        background: color-mix(in srgb, var(--vds-color-accent) 5%, transparent);
        box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--vds-color-accent) 18%, transparent);
      }
      .step.on:hover .num {
        transform: scale(1.06);
        box-shadow:
          0 0 0 4px color-mix(in srgb, var(--vds-color-accent) 22%, transparent),
          var(--vds-shadow-lg);
      }
      .step.on:hover .t { color: var(--vds-color-accent); }
    }
    .step:not(:last-child)::after {
      content: ""; position: absolute; top: 31px; left: 56px; right: -12px; height: 2px;
      transform: scaleX(0); transform-origin: left center;
      background: linear-gradient(
        90deg,
        color-mix(in srgb, var(--vds-color-accent) 90%, transparent) 0%,
        color-mix(in srgb, var(--vds-color-accent) 35%, transparent) 65%,
        transparent 100%
      );
      transition: transform .7s var(--vds-ease-out) .12s;
    }
    .step.on:not(:last-child)::after { transform: scaleX(1); }
    .num {
      width: 50px; height: 50px; border-radius: 50%; display: grid; place-items: center;
      font-weight: 700; font-size: 1.2rem; color: var(--vds-color-on-accent);
      background: linear-gradient(150deg, var(--vds-color-accent), var(--vds-accent-violet));
      box-shadow: var(--vds-shadow-md); position: relative; z-index: 1;
      transform: scale(0.72);
      transition: transform .55s var(--vds-ease-out) .08s;
    }
    .step.on .num {
      transform: scale(1);
      animation: vds-steps-glow .75s var(--vds-ease-out) .08s both;
    }
    @keyframes vds-steps-glow {
      0% { box-shadow: var(--vds-shadow-md); }
      45% {
        box-shadow:
          0 0 0 5px color-mix(in srgb, var(--vds-color-accent) 22%, transparent),
          var(--vds-shadow-md);
        transform: scale(1.07);
      }
      100% { box-shadow: var(--vds-shadow-md); transform: scale(1); }
    }
    .day { margin-top: 16px; font-size: .8rem; font-weight: 600; letter-spacing: .05em; text-transform: uppercase; color: var(--vds-color-accent); }
    .t { margin: 8px 0 6px; font-size: 1.2rem; font-weight: 600; letter-spacing: -0.015em; color: var(--vds-color-text-primary); }
    .x { margin: 0; color: var(--vds-color-text-secondary); line-height: 1.55; }
    @media (max-width: 860px) {
      .steps { grid-template-columns: 1fr; gap: 0; }
      .step { padding: 0 0 32px 64px; }
      .num { position: absolute; left: 0; top: 0; }
      .step:not(:last-child)::after {
        top: 50px; left: 24px; right: auto; bottom: -2px; width: 2px; height: auto;
        transform: scaleY(0); transform-origin: top center;
        background: linear-gradient(
          180deg,
          color-mix(in srgb, var(--vds-color-accent) 90%, transparent) 0%,
          color-mix(in srgb, var(--vds-color-accent) 35%, transparent) 65%,
          transparent 100%
        );
      }
      .step.on:not(:last-child)::after { transform: scaleY(1); }
      .day { margin-top: 4px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .step, .step.on { opacity: 1; transform: none; transition: none; }
      .num { transform: none; transition: none; animation: none !important; }
      .step:not(:last-child)::after, .step.on:not(:last-child)::after { transform: none; transition: none; }
      .step.on:hover::before { background: none; box-shadow: none; }
      .step.on:hover .num { box-shadow: var(--vds-shadow-md); }
      .step.on:hover .t { color: var(--vds-color-text-primary); }
    }
    `;
  }
}

VdsElement.define("vds-steps", VdsSteps);

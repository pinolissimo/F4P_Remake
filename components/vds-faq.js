import { VdsElement, esc } from "./base-component.js";

/**
 * Localized via `content`: faq.content = { items:[{q,a}] }
 * Accessible accordion: one panel open at a time, animated max-height/opacity.
 */
class VdsFaq extends VdsElement {
  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  render() {
    const data = this._content || this.readJson() || {};
    const items = Array.isArray(data.items) ? data.items : [];
    const rows = items.map((it, i) => `
      <div class="item">
        <h3 class="q">
          <button type="button" id="q-${i}" aria-expanded="false" aria-controls="a-${i}">
            <span>${esc(it.q || "")}</span><span class="ic" aria-hidden="true">+</span>
          </button>
        </h3>
        <div class="a" id="a-${i}" role="region" aria-labelledby="q-${i}">
          <div class="a-in"><p>${esc(it.a || "")}</p></div>
        </div>
      </div>
    `).join("");
    this.paint(this._styles(), `<div class="faq">${rows}</div>`);
    this._wire();
  }

  _wire() {
    const btns = Array.from(this.root.querySelectorAll(".q button"));
    btns.forEach((btn) => {
      this.listen(btn, "click", () => {
        const expanded = btn.getAttribute("aria-expanded") === "true";
        btns.forEach((b) => this._set(b, false));
        this._set(btn, !expanded);
      });
    });
  }

  _set(btn, open) {
    btn.setAttribute("aria-expanded", String(open));
    const panel = this.root.getElementById(btn.getAttribute("aria-controls"));
    const item = btn.closest(".item");
    if (item) item.classList.toggle("open", open);
    if (panel) panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
  }

  _styles() {
    return `
    :host { display: block; }
    .faq { max-width: 820px; margin-inline: auto; }
    .item { border-bottom: 1px solid var(--vds-color-border); }
    .item:first-child { border-top: 1px solid var(--vds-color-border); }
    .q { margin: 0; }
    .q button {
      width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding: 22px 4px; background: transparent; border: 0; cursor: pointer; text-align: left;
      font-family: inherit; font-size: clamp(1.02rem, 1.6vw, 1.18rem); font-weight: 600; color: var(--vds-color-text-primary);
    }
    .ic { font-size: 1.5rem; font-weight: 400; color: var(--vds-color-accent); transition: transform var(--vds-motion-normal) var(--vds-ease); flex: none; }
    .item.open .ic { transform: rotate(45deg); }
    .a { max-height: 0; overflow: hidden; transition: max-height var(--vds-motion-normal) var(--vds-ease); }
    .a-in { padding: 0 4px 22px; }
    .a p { margin: 0; color: var(--vds-color-text-secondary); line-height: 1.6; font-size: 1.02rem; }
    @media (prefers-reduced-motion: reduce) { .a, .ic { transition: none; } }
    `;
  }
}

VdsElement.define("vds-faq", VdsFaq);

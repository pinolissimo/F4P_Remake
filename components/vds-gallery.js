import { VdsElement, esc } from "./base-component.js";

/**
 * <vds-gallery>
 *   <script type="application/json">
 *   {"filters":[{"id":"all","label":"Tutti"}],
 *    "items":[{"img":"…","img768":"…","w":1280,"h":853,"title":"…","tag":"…","category":"realestate","alt":"…"}]}
 *   </script>
 * </vds-gallery>
 * Filterable portfolio grid with accessible lightbox.
 */
class VdsGallery extends VdsElement {
  constructor() {
    super();
    this._active = "all";
    this._lastFocus = null;
  }

  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  render() {
    const data = this._content || this.readJson() || {};
    this._filters = Array.isArray(data.filters) ? data.filters : [];
    this._items = Array.isArray(data.items) ? data.items : [];
    this._active = this._filters.some((f) => f.id === this._active) ? this._active : "all";

    const filtersHtml = this._filters.map((f) =>
      `<button class="chip ${f.id === this._active ? "on" : ""}" data-f="${esc(f.id)}" type="button">${esc(f.label)}</button>`
    ).join("");

    const itemsHtml = this._items.map((it, i) => `
      <figure class="item reveal" data-cat="${esc(it.category)}" data-i="${i}" tabindex="0" role="button" aria-label="Apri anteprima: ${esc(it.title)}">
        <img src="${esc(it.img768 || it.img)}" srcset="${esc(it.img768 || it.img)} 768w, ${esc(it.img)} 1280w" sizes="(max-width: 560px) 100vw, (max-width: 860px) 50vw, 33vw"
             width="${esc(it.w || 1280)}" height="${esc(it.h || 853)}" alt="${esc(it.alt || it.title)}" loading="lazy" decoding="async">
        <figcaption>
          <span class="tag">${esc(it.tag || "")}</span>
          <span class="title">${esc(it.title || "")}</span>
        </figcaption>
      </figure>
    `).join("");

    this.paint(this._styles(), `
      <div class="filters" role="group" aria-label="Filtra portfolio">${filtersHtml}</div>
      <div class="grid">${itemsHtml}</div>
      <dialog class="lb" aria-label="Anteprima progetto">
        <button class="lb-close" type="button" aria-label="Close">✕</button>
        <button class="lb-nav prev" type="button" aria-label="Precedente">‹</button>
        <figure class="lb-fig">
          <img alt="">
          <figcaption></figcaption>
        </figure>
        <button class="lb-nav next" type="button" aria-label="Successivo">›</button>
      </dialog>
    `);

    this._wire();
    this._reveal();
  }

  _wire() {
    this.root.querySelectorAll(".chip").forEach((c) =>
      this.listen(c, "click", () => this._filter(c.dataset.f))
    );
    this.root.querySelectorAll(".item").forEach((fig) => {
      this.listen(fig, "click", () => this._open(parseInt(fig.dataset.i, 10)));
      this.listen(fig, "keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); this._open(parseInt(fig.dataset.i, 10)); } });
    });
    const lb = this.root.querySelector(".lb");
    this.listen(this.root.querySelector(".lb-close"), "click", () => this._close());
    this.listen(this.root.querySelector(".prev"), "click", () => this._step(-1));
    this.listen(this.root.querySelector(".next"), "click", () => this._step(1));
    this.listen(lb, "click", (e) => { if (e.target === lb) this._close(); });
    this.listen(lb, "close", () => this._onLbClose());
    this.listen(window, "keydown", (e) => {
      if (!lb.open) return;
      if (e.key === "ArrowLeft") this._step(-1);
      if (e.key === "ArrowRight") this._step(1);
    });
  }

  disconnectedCallback() {
    const lb = this.root?.querySelector?.(".lb");
    if (lb?.open) document.documentElement.style.overflow = "";
    super.disconnectedCallback();
  }

  _filter(id) {
    this._active = id;
    this.root.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c.dataset.f === id));
    this.root.querySelectorAll(".item").forEach((fig) => {
      const show = id === "all" || fig.dataset.cat === id;
      fig.style.display = show ? "" : "none";
    });
  }

  _open(i) {
    this._cur = i;
    this._lastFocus = document.activeElement;
    const lb = this.root.querySelector(".lb");
    this._paintLb();
    if (!lb.open) lb.showModal();
    document.documentElement.style.overflow = "hidden";
    this.root.querySelector(".lb-close").focus();
  }

  _close() {
    const lb = this.root.querySelector(".lb");
    if (lb.open) lb.close();
  }

  _onLbClose() {
    document.documentElement.style.overflow = "";
    if (this._lastFocus?.focus) this._lastFocus.focus();
    this._lastFocus = null;
  }

  _step(d) {
    const n = this._items.length;
    this._cur = (this._cur + d + n) % n;
    this._paintLb();
  }

  _paintLb() {
    const it = this._items[this._cur];
    const img = this.root.querySelector(".lb-fig img");
    const cap = this.root.querySelector(".lb-fig figcaption");
    img.src = it.img768 || it.img;
    img.srcset = `${it.img768 || it.img} 768w, ${it.img} 1280w`;
    img.sizes = "min(100vw, 1280px)";
    img.width = it.w || 1280;
    img.height = it.h || 853;
    img.decoding = "async";
    img.alt = it.alt || it.title || "";
    cap.textContent = `${it.tag ? it.tag + " · " : ""}${it.title || ""}`;
  }

  _reveal() {
    const els = this.root.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("on")); return; }
    const io = this.observe(new IntersectionObserver((ents, obs) => {
      ents.forEach((e, i) => { if (e.isIntersecting) { setTimeout(() => e.target.classList.add("on"), (i % 3) * 70); obs.unobserve(e.target); } });
    }, { threshold: 0.15 }));
    els.forEach((e) => io.observe(e));
  }

  _styles() {
    return `
    :host { display: block; }
    .filters { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-bottom: 36px; }
    .chip {
      font-family: inherit; font-size: .9rem; font-weight: 500; cursor: pointer;
      padding: 9px 18px; border-radius: var(--vds-radius-pill);
      border: 1px solid var(--vds-color-border); background: transparent; color: var(--vds-color-text-secondary);
      transition: all var(--vds-motion-fast) var(--vds-ease);
    }
    .chip:hover { color: var(--vds-color-text-primary); border-color: var(--vds-color-border-strong); }
    .chip.on { background: var(--vds-color-accent-cta); color: var(--vds-color-on-accent); border-color: transparent; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .item {
      margin: 0; position: relative; overflow: hidden; border-radius: var(--vds-radius-lg);
      cursor: pointer; aspect-ratio: 3 / 2; box-shadow: var(--vds-shadow-sm);
      opacity: 0; transform: translateY(22px) scale(.98);
      transition: opacity .6s var(--vds-ease-out), transform .6s var(--vds-ease-out), box-shadow var(--vds-motion-normal);
    }
    .item.on { opacity: 1; transform: none; }
    .item img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .6s var(--vds-ease-out); }
    .item:hover { box-shadow: var(--vds-shadow-lg); }
    .item:hover img { transform: scale(1.06); }
    .item figcaption {
      position: absolute; inset: auto 0 0 0; padding: 38px 18px 16px;
      display: flex; flex-direction: column; gap: 2px; color: #fff;
      background: linear-gradient(0deg, rgba(0,0,0,.78), transparent);
      opacity: 0; transform: translateY(8px); transition: opacity var(--vds-motion-normal) var(--vds-ease), transform var(--vds-motion-normal) var(--vds-ease);
    }
    .item:hover figcaption, .item:focus-visible figcaption { opacity: 1; transform: none; }
    .tag { font-size: .75rem; letter-spacing: .06em; text-transform: uppercase; color: #8fc0ff; }
    .title { font-size: 1.05rem; font-weight: 600; }
    /* Lightbox — native <dialog> top layer (above navbar, no section clip) */
    .lb:not([open]) { display: none; pointer-events: none; }
    .lb {
      position: fixed; inset: 0; width: 100vw; height: 100vh; max-width: none; max-height: none; margin: 0;
      padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
      border: none; background: transparent; color: #fff;
      opacity: 0; transform: scale(0.98);
      transition: opacity var(--vds-motion-normal) var(--vds-ease-out), transform var(--vds-motion-normal) var(--vds-ease-out);
    }
    .lb[open] {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: clamp(8px, 2vw, 16px);
      opacity: 1; transform: none; pointer-events: auto;
    }
    .lb::backdrop {
      background: rgba(0, 0, 0, 0.92);
      backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
    }
    .lb-fig {
      margin: 0; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px;
    }
    .lb-fig img {
      display: block; width: auto; height: auto;
      max-width: min(90vw, 1280px);
      max-height: min(90vh, calc(90vh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 3rem));
      object-fit: contain; border-radius: var(--vds-radius-lg); box-shadow: var(--vds-shadow-lg);
    }
    .lb-fig figcaption {
      position: static; opacity: 1; transform: none; background: none;
      padding: 0 8px; color: #fff; font-size: 1rem; text-align: center; max-width: min(90vw, 720px);
    }
    .lb-close {
      position: fixed; z-index: 1;
      top: max(18px, env(safe-area-inset-top)); right: max(18px, env(safe-area-inset-right));
      width: 44px; height: 44px; border-radius: 50%;
      border: 1px solid rgba(255,255,255,.35); background: rgba(0,0,0,.45); color: #fff;
      font-size: 1.1rem; line-height: 1; cursor: pointer;
      transition: background var(--vds-motion-fast) var(--vds-ease), transform var(--vds-motion-fast) var(--vds-ease);
    }
    .lb-nav {
      flex-shrink: 0; width: 52px; height: 52px; border-radius: 50%;
      border: 1px solid rgba(255,255,255,.35); background: rgba(0,0,0,.45); color: #fff;
      font-size: 1.8rem; cursor: pointer; line-height: 1;
      transition: background var(--vds-motion-fast) var(--vds-ease), transform var(--vds-motion-fast) var(--vds-ease);
    }
    .lb-nav:hover, .lb-close:hover { background: rgba(255,255,255,.22); }
    .lb-close:focus-visible, .lb-nav:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
    @media (max-width: 860px) { .grid { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 560px) {
      .grid { grid-template-columns: 1fr; }
      .lb[open] { grid-template-columns: minmax(0, 1fr); padding-inline: max(12px, env(safe-area-inset-left)); }
      .lb-nav { position: fixed; bottom: max(20px, env(safe-area-inset-bottom)); width: 42px; height: 42px; font-size: 1.4rem; }
      .lb-nav.prev { left: max(16px, env(safe-area-inset-left)); }
      .lb-nav.next { right: max(16px, env(safe-area-inset-right)); }
      .lb-fig img { max-width: min(92vw, 1280px); max-height: min(78vh, calc(100vh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 5rem)); }
    }
    @media (prefers-reduced-motion: reduce) {
      .item, .item img, .item figcaption { transition: none; }
      .item { opacity: 1; transform: none; }
      .lb, .lb::backdrop { transition: none; }
      .lb[open] { opacity: 1; transform: none; }
    }
    `;
  }
}

VdsElement.define("vds-gallery", VdsGallery);

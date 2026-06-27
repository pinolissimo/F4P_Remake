import { VdsElement, esc } from "./base-component.js";

/**
 * <f4p-document-gallery page="outcomes|dissemination|media-kit">
 * Searchable document grid with print and PDF download.
 * Data: data/documents.json
 */
class F4pDocumentGallery extends VdsElement {
  constructor() {
    super();
    this._items = [];
    this._query = "";
    this._category = "all";
    this._loaded = false;
  }

  static get observedAttributes() {
    return ["page"];
  }

  connectedCallback() {
    super.connectedCallback();
    this._load();
  }

  attributeChangedCallback() {
    if (this._mounted && this._loaded) {
      this._filterItems();
      this.scheduleRender();
    }
  }

  get page() {
    return this.getAttribute("page") || "";
  }

  async _load() {
    try {
      const base = document.querySelector('script[src*="f4p-main"]')?.src.replace(/scripts\/f4p-main\.js.*$/, "") || "./";
      const res = await fetch(new URL("data/documents.json", base).href);
      const data = await res.json();
      const page = this.page;
      this._items = (Array.isArray(data.items) ? data.items : []).filter(
        (it) => !page || (Array.isArray(it.pages) && it.pages.includes(page))
      );
      this._loaded = true;
      this.scheduleRender();
    } catch (_) {
      this.paint(this._styles(), `<p class="empty">Documents could not be loaded.</p>`);
    }
  }

  _filterItems() {
    const page = this.page;
    this._items = this._items.filter((it) => !page || (Array.isArray(it.pages) && it.pages.includes(page)));
  }

  _visible() {
    const q = this._query.trim().toLowerCase();
    return this._items.filter((it) => {
      const catOk = this._category === "all" || it.category === this._category;
      if (!catOk) return false;
      if (!q) return true;
      const hay = `${it.title || ""} ${it.category || ""} ${it.alt || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }

  _categories() {
    const cats = [...new Set(this._items.map((it) => it.category).filter(Boolean))];
    return cats;
  }

  render() {
    if (!this._loaded) {
      this.paint(this._styles(), `<p class="empty">Loading documents…</p>`);
      return;
    }

    const cats = this._categories();
    const visible = this._visible();

    const filtersHtml = cats.length > 1
      ? `<div class="filters" role="group" aria-label="Filter documents">
          <button type="button" class="chip ${this._category === "all" ? "on" : ""}" data-cat="all">All</button>
          ${cats.map((c) =>
            `<button type="button" class="chip ${this._category === c ? "on" : ""}" data-cat="${esc(c)}">${esc(c.replace(/-/g, " "))}</button>`
          ).join("")}
        </div>`
      : "";

    const gridHtml = visible.length
      ? visible.map((it) => this._card(it)).join("")
      : `<p class="empty">No documents match your search.</p>`;

    this.paint(this._styles(), `
      <div class="toolbar">
        <label class="search-wrap">
          <span class="sr-only">Search documents</span>
          <input type="search" class="search" placeholder="Search documents…" value="${esc(this._query)}" autocomplete="off">
        </label>
        ${filtersHtml}
      </div>
      <div class="grid" role="list">${gridHtml}</div>
    `);

    this._wire();
  }

  _card(it) {
    const pdf = esc(it.pdf || "#");
    const title = esc(it.title || "Document");
    return `
      <article class="doc" role="listitem" data-id="${esc(it.id)}">
        <figure class="thumb">
          <img src="${esc(it.thumbnail)}" alt="${esc(it.alt || it.title || "")}" width="${esc(it.w || 320)}" height="${esc(it.h || 440)}" loading="lazy" decoding="async">
        </figure>
        <div class="body">
          <h3 class="title">${title}</h3>
          <div class="actions">
            <a class="btn btn--primary" href="${pdf}" download target="_blank" rel="noopener">Download PDF</a>
            <button type="button" class="btn btn--ghost" data-print="${esc(it.id)}">Print</button>
          </div>
        </div>
      </article>
    `;
  }

  _wire() {
    const search = this.root.querySelector(".search");
    if (search) {
      this.listen(search, "input", () => {
        this._query = search.value;
        this.scheduleRender();
      });
    }

    this.root.querySelectorAll(".chip").forEach((btn) => {
      this.listen(btn, "click", () => {
        this._category = btn.dataset.cat || "all";
        this.scheduleRender();
      });
    });

    this.root.querySelectorAll("[data-print]").forEach((btn) => {
      this.listen(btn, "click", () => {
        const id = btn.dataset.print;
        const item = this._items.find((it) => it.id === id);
        if (item) this._printDoc(item);
      });
    });
  }

  _printDoc(item) {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:0;height:0;border:0";
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      return;
    }

    const title = esc(item.title || "Document");
    const img = esc(item.thumbnail || "");
    const pdf = esc(item.pdf || "");

    doc.open();
    doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
      <style>
        body { font-family: system-ui, sans-serif; margin: 24px; color: #111; }
        h1 { font-size: 1.4rem; margin: 0 0 16px; }
        img { max-width: 100%; height: auto; border-radius: 8px; margin-bottom: 12px; }
        p { margin: 0 0 8px; line-height: 1.5; }
        a { color: #1370b7; word-break: break-all; }
        @media print { body { margin: 12mm; } }
      </style></head><body>
        <h1>${title}</h1>
        ${img ? `<img src="${img}" alt="">` : ""}
        <p><strong>PDF:</strong> <a href="${pdf}">${pdf}</a></p>
      </body></html>`);
    doc.close();

    const win = iframe.contentWindow;
    const cleanup = () => { try { iframe.remove(); } catch (_) {} };
    if (!win) { cleanup(); return; }

    const imgs = doc.querySelectorAll("img");
    const done = () => {
      win.focus();
      win.addEventListener("afterprint", cleanup, { once: true });
      win.print();
      setTimeout(cleanup, 60000);
    };

    if (!imgs.length) { done(); return; }
    let pending = imgs.length;
    imgs.forEach((img) => {
      if (img.complete) { if (--pending === 0) done(); return; }
      img.addEventListener("load", () => { if (--pending === 0) done(); }, { once: true });
      img.addEventListener("error", () => { if (--pending === 0) done(); }, { once: true });
    });
  }

  _styles() {
    return `
    :host { display: block; }
    .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    .toolbar { display: flex; flex-wrap: wrap; gap: 12px 16px; align-items: center; margin-bottom: 28px; }
    .search-wrap { flex: 1 1 220px; min-width: 0; }
    .search {
      width: 100%; padding: 10px 14px; border-radius: var(--vds-radius-pill, 999px);
      border: 1px solid var(--vds-color-border, rgba(0,0,0,.12));
      background: var(--vds-color-surface, #fff); font: inherit;
    }
    .search:focus-visible { outline: 2px solid var(--f4p-blue, #1370b7); outline-offset: 2px; }
    .filters { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip {
      font: inherit; font-size: .875rem; font-weight: 600; cursor: pointer;
      padding: 8px 14px; border-radius: var(--vds-radius-pill, 999px);
      border: 1px solid var(--vds-color-border, rgba(0,0,0,.12)); background: transparent;
      color: var(--vds-color-text-secondary, #555); transition: all var(--vds-motion-fast, .15s);
    }
    .chip.on, .chip:hover { background: var(--f4p-blue, #1370b7); color: #fff; border-color: transparent; }
    .grid {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(16px, 3vw, 24px);
    }
    .doc {
      display: flex; flex-direction: column; border-radius: var(--vds-radius-lg, 16px);
      overflow: hidden; background: var(--vds-color-surface, #fff);
      border: 1px solid var(--vds-color-border, rgba(0,0,0,.08));
      box-shadow: var(--vds-shadow-sm, 0 2px 8px rgba(0,0,0,.06));
    }
    .thumb { margin: 0; aspect-ratio: 3/4; overflow: hidden; background: #eef4f8; }
    .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .body { padding: 16px; display: flex; flex-direction: column; gap: 12px; flex: 1; }
    .title { margin: 0; font-size: 1rem; line-height: 1.35; color: var(--f4p-blue, #1370b7); }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center;
      padding: 8px 14px; border-radius: 8px; font-size: .875rem; font-weight: 700;
      text-decoration: none; cursor: pointer; border: none; font-family: inherit;
    }
    .btn--primary { background: var(--f4p-blue, #1370b7); color: #fff; }
    .btn--primary:hover { background: #0f5f9e; }
    .btn--ghost { background: transparent; color: var(--f4p-blue, #1370b7); border: 1px solid var(--f4p-blue, #1370b7); }
    .btn--ghost:hover { background: rgba(19,112,183,.08); }
    .empty { text-align: center; color: var(--vds-color-text-secondary, #666); padding: 32px 0; }
    @media (max-width: 860px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 560px) { .grid { grid-template-columns: 1fr; } }
    `;
  }
}

VdsElement.define("f4p-document-gallery", F4pDocumentGallery);

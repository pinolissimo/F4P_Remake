import { VdsElement, esc } from "./base-component.js";

/**
 * Localized via `content`: testimonials.content = { items:[{quote,author,role,photo,alt,initials}] }
 * Horizontal carousel with autoplay, dots, GPU translateX.
 */
class VdsTestimonials extends VdsElement {
  constructor() {
    super();
    this._index = 0;
    this._visible = 3;
    this._timer = 0;
    this._paused = false;
    this._reduceMotion = false;
    this._touching = false;
    this._wired = false;
    this._centerOffset = 0;
    this._cardStep = 0;
  }

  disconnectedCallback() {
    this._stopAutoplay();
    this._wired = false;
    super.disconnectedCallback();
  }

  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  _avatar(t) {
    const slug = t.photo || "";
    const initials = esc(t.initials || (t.author || "?").slice(0, 2));
    if (!slug) {
      return `<span class="av av--fallback" aria-hidden="true">${initials}</span>`;
    }
    const base = `assets/images/${slug}`;
    return `<img class="av" src="${esc(base)}-128.webp"
      srcset="${esc(base)}-128.webp 128w, ${esc(base)}-256.webp 256w"
      sizes="44px" width="128" height="128" alt="${esc(t.alt || t.author || "")}"
      data-initials="${initials}" loading="lazy" decoding="async">`;
  }

  _wireAvatars() {
    this.root.querySelectorAll("img.av").forEach((img) => {
      if (img.dataset.wired) return;
      img.dataset.wired = "1";
      this.listen(img, "error", () => {
        const span = document.createElement("span");
        span.className = "av av--fallback";
        span.setAttribute("aria-hidden", "true");
        span.textContent = img.dataset.initials || "?";
        img.replaceWith(span);
      }, { once: true });
    });
  }

  render() {
    const data = this._content || this.readJson() || {};
    const items = Array.isArray(data.items) ? data.items : [];
    this._items = items;
    this._index = Math.min(this._index, Math.max(0, items.length - 1));

    const cards = items.map((t, i) => `
      <figure class="t" data-i="${i}" aria-hidden="${i >= this._visible ? "true" : "false"}">
        <div class="stars" aria-hidden="true">★★★★★</div>
        <blockquote>${esc(t.quote || "")}</blockquote>
        <figcaption>
          ${this._avatar(t)}
          <span class="meta"><span class="au">${esc(t.author || "")}</span><span class="ro">${esc(t.role || "")}</span></span>
        </figcaption>
      </figure>
    `).join("");

    const dots = items.map((_, i) => {
      const on = i === this._index;
      return `<button type="button" role="tab" class="dot${on ? " on" : ""}" data-i="${i}" aria-label="Testimonial ${i + 1}" aria-selected="${on ? "true" : "false"}" tabindex="${on ? "0" : "-1"}"></button>`;
    }).join("");

    this.paint(this._styles(), `
      <div class="slider" role="region" aria-roledescription="carousel" aria-label="Testimonials">
        <div class="viewport" tabindex="0">
          <div class="track">${cards}</div>
        </div>
        <div class="dots" role="tablist" aria-label="Testimonial slides">${dots}</div>
        <p class="live" aria-live="polite" aria-atomic="true"></p>
      </div>
    `);

    this._wireStatic();
    this._wireAvatars();
    this._wireDots();
    requestAnimationFrame(() => {
      if (!this._mounted) return;
      this._measure();
      this._go(this._index, false);
      this._startAutoplay();
    });
  }

  _visibleCount() {
    const w = this.clientWidth || window.innerWidth;
    if (w <= 620) return 1;
    if (w < 960) return 2;
    return 3;
  }

  _maxIndex() {
    return Math.max(0, (this._items?.length || 0) - this._visible);
  }

  _measure() {
    this._visible = this._visibleCount();
    const cards = this.root.querySelectorAll(".t");
    if (!cards.length) return;
    const gap = 20;
    const vp = this.root.querySelector(".viewport");
    const w = vp.clientWidth;
    let cardW;
    if (this._visible === 1) {
      const pad = 16;
      cardW = Math.max(0, w - pad * 2);
      this._centerOffset = pad;
    } else {
      cardW = (w - gap * (this._visible - 1)) / this._visible;
      this._centerOffset = 0;
    }
    cards.forEach((c) => { c.style.flexBasis = `${cardW}px`; c.style.width = `${cardW}px`; });
    this._cardStep = cardW + gap;
    this._index = Math.min(this._index, this._maxIndex());
  }

  _go(i, animate = true) {
    const max = this._maxIndex();
    this._index = Math.max(0, Math.min(i, max));
    const track = this.root.querySelector(".track");
    if (!track) return;
    track.style.transition = animate && !this._reduceMotion ? "transform .55s var(--vds-ease-out, cubic-bezier(.22,1,.36,1))" : "none";
    track.style.transform = `translateX(${(this._centerOffset || 0) - this._index * this._cardStep}px)`;

    this.root.querySelectorAll(".dot").forEach((d, n) => {
      const on = n === this._index;
      d.classList.toggle("on", on);
      d.setAttribute("aria-selected", on ? "true" : "false");
      d.setAttribute("tabindex", on ? "0" : "-1");
    });

    this.root.querySelectorAll(".t").forEach((c, n) => {
      const vis = n >= this._index && n < this._index + this._visible;
      c.setAttribute("aria-hidden", vis ? "false" : "true");
    });

    const item = this._items[this._index];
    const live = this.root.querySelector(".live");
    if (live && item) live.textContent = `${item.author || ""}, ${item.role || ""}`;
  }

  _next() { this._go(this._index + 1); }
  _prev() { this._go(this._index - 1); }

  _startAutoplay() {
    this._stopAutoplay();
    if (this._reduceMotion || this._paused || this._touching || (this._items?.length || 0) <= this._visible) return;
    // autoplay: advance one slide every 5s
    this._timer = window.setInterval(() => {
      const max = this._maxIndex();
      this._go(this._index >= max ? 0 : this._index + 1);
    }, 5000);
  }

  _stopAutoplay() {
    if (this._timer) { clearInterval(this._timer); this._timer = 0; }
  }

  _pause() { this._paused = true; this._stopAutoplay(); }
  _resume() {
    this._paused = false;
    if (!this._touching) this._startAutoplay();
  }

  _wireDots() {
    this.root.querySelectorAll(".dot").forEach((d) =>
      this.listen(d, "click", () => this._go(parseInt(d.dataset.i, 10)))
    );
  }

  _wireStatic() {
    if (this._wired) return;
    this._wired = true;
    this.onCleanup(() => this._stopAutoplay());

    this._reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const slider = this.root.querySelector(".slider");
    const vp = this.root.querySelector(".viewport");
    if (!slider || !vp) return;

    this.listen(slider, "mouseenter", () => this._pause());
    this.listen(slider, "mouseleave", () => this._resume());
    this.listen(slider, "focusin", () => this._pause());
    this.listen(slider, "focusout", (e) => { if (!slider.contains(e.relatedTarget)) this._resume(); });

    this.listen(vp, "touchstart", () => { this._touching = true; this._pause(); }, { passive: true });
    this.listen(vp, "touchend", () => { this._touching = false; this._resume(); }, { passive: true });

    this.listen(vp, "keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); this._next(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); this._prev(); }
    });

    const onResize = () => {
      this._measure();
      this._go(this._index, false);
      this._startAutoplay();
    };
    this.listen(window, "resize", onResize);
  }

  _styles() {
    return `
    :host { display: block; }
    .slider { position: relative; }
    .viewport { overflow: hidden; outline: none; border-radius: var(--vds-radius-xl); }
    .viewport:focus-visible { box-shadow: 0 0 0 2px var(--vds-color-accent); }
    .track {
      display: flex; gap: 20px; will-change: transform;
      transform: translateX(0);
    }
    .t {
      margin: 0; flex: 0 0 auto; box-sizing: border-box;
      padding: clamp(24px, 3vw, 32px); border-radius: var(--vds-radius-xl);
      border: 1px solid var(--vds-color-border); background: var(--vds-color-surface);
      box-shadow: var(--vds-shadow-sm);
      display: flex; flex-direction: column; gap: 16px;
      transition: box-shadow var(--vds-motion-normal);
    }
    .t:hover { box-shadow: var(--vds-shadow-lg); }
    .stars { color: #ffb400; letter-spacing: 2px; font-size: .95rem; }
    blockquote { margin: 0; font-size: 1.05rem; line-height: 1.6; color: var(--vds-color-text-primary); flex: 1; }
    figcaption { display: flex; align-items: center; gap: 12px; }
    .av { width: 44px; height: 44px; border-radius: 50%; flex-shrink: 0; }
    img.av { object-fit: cover; display: block; }
    .av--fallback { display: grid; place-items: center; font-weight: 700; font-size: .85rem; color: #fff; background: linear-gradient(150deg, var(--vds-color-accent), var(--vds-accent-violet)); }
    .meta { display: flex; flex-direction: column; }
    .au { font-weight: 600; }
    .ro { font-size: .85rem; color: var(--vds-color-text-secondary); }
    .dots { display: flex; justify-content: center; gap: 4px; margin-top: 24px; }
    .dot {
      width: 24px; height: 24px; padding: 0; border: none; border-radius: 50%;
      background: transparent; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center;
    }
    .dot::before {
      content: ""; width: 8px; height: 8px; border-radius: 50%;
      background: var(--vds-color-border);
      transition: transform .2s, background .2s;
    }
    .dot.on::before { background: var(--vds-color-accent); transform: scale(1.25); }
    .dot:focus-visible { outline: 2px solid var(--vds-color-accent); outline-offset: 2px; }
    .live { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
    @media (max-width: 620px) {
      .viewport { overflow: hidden; }
      .track { gap: 20px; }
      .t { flex: 0 0 auto; min-width: 0; max-width: 100%; }
    }
    @media (prefers-reduced-motion: reduce) {
      .track { transition: none !important; }
      .dot { transition: none; }
    }
    `;
  }
}

VdsElement.define("vds-testimonials", VdsTestimonials);

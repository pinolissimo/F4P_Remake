/**
 * F4P LinkedIn reading modal — accessible overlay with focus trap.
 */
class F4pLinkedinModal extends HTMLElement {
  static _scrollLockCount = 0;
  static _savedScrollY = 0;
  static _savedHtmlOverflow = "";
  static _savedBodyOverflow = "";
  static _savedBodyPosition = "";
  static _savedBodyTop = "";
  static _savedBodyWidth = "";

  constructor() {
    super();
    this._post = null;
    this._lastFocused = null;
    this._scrollLocked = false;
    this._handleKeydown = this._handleKeydown.bind(this);
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._handleKeydown);
    this._unlockBodyScroll();
  }

  _lockBodyScroll() {
    if (this._scrollLocked) return;
    if (F4pLinkedinModal._scrollLockCount === 0) {
      const html = document.documentElement;
      const body = document.body;
      F4pLinkedinModal._savedScrollY = window.scrollY || html.scrollTop || 0;
      F4pLinkedinModal._savedHtmlOverflow = html.style.overflow;
      F4pLinkedinModal._savedBodyOverflow = body.style.overflow;
      F4pLinkedinModal._savedBodyPosition = body.style.position;
      F4pLinkedinModal._savedBodyTop = body.style.top;
      F4pLinkedinModal._savedBodyWidth = body.style.width;
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      body.style.position = "fixed";
      body.style.top = `-${F4pLinkedinModal._savedScrollY}px`;
      body.style.width = "100%";
    }
    this._scrollLocked = true;
    F4pLinkedinModal._scrollLockCount += 1;
  }

  _unlockBodyScroll() {
    if (!this._scrollLocked) return;
    this._scrollLocked = false;
    if (F4pLinkedinModal._scrollLockCount <= 0) return;
    F4pLinkedinModal._scrollLockCount -= 1;
    if (F4pLinkedinModal._scrollLockCount > 0) return;
    const html = document.documentElement;
    const body = document.body;
    const scrollY = F4pLinkedinModal._savedScrollY;
    html.style.overflow = F4pLinkedinModal._savedHtmlOverflow;
    body.style.overflow = F4pLinkedinModal._savedBodyOverflow;
    body.style.position = F4pLinkedinModal._savedBodyPosition;
    body.style.top = F4pLinkedinModal._savedBodyTop;
    body.style.width = F4pLinkedinModal._savedBodyWidth;
    window.scrollTo(0, scrollY);
  }

  open(post) {
    this._post = post || null;
    this._lastFocused = document.activeElement;
    this.render();
    document.addEventListener("keydown", this._handleKeydown);
    this._lockBodyScroll();
    this.hidden = false;
    requestAnimationFrame(() => {
      const first = this._getFocusable()[0];
      if (first) first.focus();
    });
  }

  close() {
    const overlay = this.shadowRoot?.querySelector(".overlay");
    const finalize = () => {
      document.removeEventListener("keydown", this._handleKeydown);
      this._unlockBodyScroll();
      this._post = null;
      this.hidden = true;
      if (this._lastFocused?.focus) this._lastFocused.focus();
    };
    if (overlay) {
      overlay.classList.add("closing");
      setTimeout(finalize, 220);
    } else {
      finalize();
    }
  }

  _handleKeydown(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      this.close();
      return;
    }
    if (e.key === "Tab") this._trapFocus(e);
  }

  _trapFocus(e) {
    const nodes = this._getFocusable();
    if (!nodes.length) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    const active = this.shadowRoot.activeElement;
    if (e.shiftKey) {
      if (active === first) {
        e.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  _getFocusable() {
    if (!this.shadowRoot) return [];
    const sel = 'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';
    return Array.from(this.shadowRoot.querySelectorAll(sel))
      .filter((el) => !el.hasAttribute("hidden") && el.offsetParent !== null);
  }

  _asset(path) {
    const clean = String(path || "").replace(/^\/+/, "");
    return new URL(clean, document.baseURI).href;
  }

  _formatDate(iso) {
    if (!iso) return "";
    try {
      return new Intl.DateTimeFormat(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      }).format(new Date(iso));
    } catch (_) {
      return iso;
    }
  }

  _escape(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  _contentHtml(text) {
    return this._escape(text)
      .split(/\n{2,}/)
      .map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  render() {
    if (!this.shadowRoot) return;

    const post = this._post;
    const title = post?.title || "";
    const author = post?.author || "FUTURE4PRIMA";
    const date = this._formatDate(post?.publishedAt);
    const content = this._contentHtml(post?.content || post?.excerpt || "");
    const linkedinUrl = post?.url || "https://www.linkedin.com/company/future4prima";
    const image = post?.image ? this._asset(post.image) : "";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          --vds-curve: var(--vds-ease, cubic-bezier(0.4, 0, 0.2, 1));
          --vds-speed: var(--vds-motion-fast, 200ms);
          position: fixed;
          inset: 0;
          z-index: 4000;
          display: ${post ? "block" : "none"};
        }
        :host([hidden]) { display: none !important; }

        .overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(12px, 3vw, 24px);
          background: color-mix(in srgb, var(--vds-color-bg, #f5f5f7) 70%, rgba(0, 0, 0, 0.55));
          opacity: 1;
          animation: fadeIn var(--vds-speed) var(--vds-curve) forwards;
        }
        .overlay.closing {
          opacity: 0;
          transition: opacity var(--vds-speed) var(--vds-curve);
        }

        .dialog {
          position: relative;
          display: flex;
          flex-direction: column;
          width: min(720px, 100%);
          max-height: min(88dvh, 820px);
          background: var(--vds-color-surface, #fff);
          color: var(--vds-color-text-primary, #1d1d1f);
          border: 1px solid var(--vds-color-border, rgba(0, 0, 0, 0.08));
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
          overflow: hidden;
          transform: translateY(0) scale(1);
          animation: slideUp var(--vds-speed) var(--vds-curve) forwards;
        }
        .overlay.closing .dialog {
          transform: translateY(8px) scale(0.98);
          opacity: 0;
          transition: transform var(--vds-speed) var(--vds-curve), opacity var(--vds-speed) var(--vds-curve);
        }

        .toolbar {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          flex-shrink: 0;
          padding: 12px 16px;
          border-bottom: 1px solid var(--vds-color-border, rgba(0, 0, 0, 0.08));
          background: var(--vds-color-surface, #fff);
        }

        .close-btn {
          width: 44px;
          height: 44px;
          border: 1px solid var(--vds-color-border, rgba(0, 0, 0, 0.08));
          border-radius: 999px;
          background: var(--vds-color-surface-glass, rgba(255, 255, 255, 0.72));
          color: var(--vds-color-text-primary, #1d1d1f);
          font-size: 1.5rem;
          line-height: 1;
          cursor: pointer;
          transition: transform var(--vds-speed) var(--vds-curve);
        }
        .close-btn:hover { transform: scale(1.04); }
        .close-btn:focus-visible {
          outline: 3px solid var(--vds-color-accent, #1370b7);
          outline-offset: 3px;
        }

        .body {
          flex: 1 1 auto;
          min-height: 0;
          overflow-y: auto;
          overscroll-behavior: contain;
          padding: clamp(20px, 4vw, 32px);
        }

        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin: 0 0 12px;
          padding: 4px 10px;
          border-radius: 6px;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #0a66c2;
          background: rgba(10, 102, 194, 0.12);
        }

        .meta {
          margin: 0 0 8px;
          font-size: 0.9rem;
          color: var(--vds-color-text-secondary, #6e6e73);
        }

        h2 {
          margin: 0 0 20px;
          font-size: clamp(1.35rem, 3vw, 1.75rem);
          line-height: 1.2;
          font-weight: 800;
          color: var(--vds-color-text-primary, #1d1d1f);
        }

        .hero {
          width: 100%;
          max-height: 280px;
          object-fit: cover;
          border-radius: 16px;
          margin: 0 0 20px;
          display: ${image ? "block" : "none"};
        }

        .content {
          font-size: 1rem;
          line-height: 1.75;
          color: var(--vds-color-text-primary, #1d1d1f);
        }
        .content p { margin: 0 0 1em; }

        .footer {
          margin-top: 24px;
          padding-top: 20px;
          border-top: 1px solid var(--vds-color-border, rgba(0, 0, 0, 0.08));
        }

        .linkedin-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border-radius: 999px;
          background: #0a66c2;
          color: #fff;
          font-size: 0.92rem;
          font-weight: 700;
          text-decoration: none;
          transition: transform var(--vds-speed) var(--vds-curve), opacity var(--vds-speed) var(--vds-curve);
        }
        .linkedin-link:hover {
          transform: translateY(-1px);
          opacity: 0.92;
        }
        .linkedin-link:focus-visible {
          outline: 3px solid var(--vds-color-accent, #1370b7);
          outline-offset: 3px;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(12px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          .overlay, .dialog, .close-btn, .linkedin-link {
            animation: none !important;
            transition: none !important;
          }
        }
      </style>
      <div class="overlay" part="overlay">
        <div
          class="dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="f4p-li-modal-title"
        >
          <div class="toolbar">
            <button type="button" class="close-btn" aria-label="Close modal">&times;</button>
          </div>
          <div class="body">
            <span class="badge">LinkedIn · ${this._escape(author)}</span>
            ${date ? `<p class="meta">${this._escape(date)}</p>` : ""}
            <h2 id="f4p-li-modal-title">${this._escape(title)}</h2>
            ${image ? `<img class="hero" src="${image}" alt="" width="640" height="360" loading="lazy" decoding="async">` : ""}
            <div class="content">${content}</div>
            <div class="footer">
              <a class="linkedin-link" href="${this._escape(linkedinUrl)}" target="_blank" rel="noopener noreferrer">
                View on LinkedIn
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 000 .14V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z"></path></svg>
              </a>
            </div>
          </div>
        </div>
      </div>`;

    if (!post) return;

    const overlay = this.shadowRoot.querySelector(".overlay");
    const dialog = this.shadowRoot.querySelector(".dialog");
    const closeBtn = this.shadowRoot.querySelector(".close-btn");

    closeBtn?.addEventListener("click", () => this.close());
    overlay?.addEventListener("click", (e) => {
      if (e.target === overlay) this.close();
    });
    dialog?.addEventListener("click", (e) => e.stopPropagation());
  }
}

if (!customElements.get("f4p-linkedin-modal")) {
  customElements.define("f4p-linkedin-modal", F4pLinkedinModal);
}

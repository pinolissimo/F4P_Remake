import { VdsElement, esc } from "./base-component.js";
import { brandMark, iconSvg, contactListHtml, socialBarHtml } from "./vds-icons.js";

/**
 * <vds-navbar brand="VDS" lang="it"></vds-navbar>
 * Localized content is pushed in via the `content` property.
 * Full-screen mobile drawer slides from right; focus trap + scroll lock.
 */
const LANGS = [
  { id: "en", label: "English", short: "EN" },
  { id: "es", label: "Español", short: "ES" },
  { id: "it", label: "Italiano", short: "IT" },
];

class VdsNavbar extends VdsElement {
  constructor() {
    super();
    this._open = false;
    this._scrolled = false;
    this._langOpen = false;
    this._content = { links: [], cta: null };
    this._lang = "en";
    this._focusTrap = this._onFocusTrap.bind(this);
    this._closeCleanup = null;
  }

  set content(v) { this._content = v || { links: [], cta: null }; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }
  set lang(v) { this._lang = v; if (this._mounted) this.scheduleRender(); }
  get lang() { return this._lang; }

  connectedCallback() {
    this._lang = this.attr("lang", this._lang);
    super.connectedCallback();
    const onScroll = () => {
      const s = window.scrollY > 16;
      if (s !== this._scrolled) {
        this._scrolled = s;
        const bar = this.root.querySelector(".bar");
        if (bar) bar.classList.toggle("is-scrolled", s);
      }
    };
    this.listen(window, "scroll", onScroll, { passive: true });
  }

  _cancelCloseAnimation() {
    if (!this._closeCleanup) return;
    const panel = this.root.querySelector(".drawer-panel");
    if (panel) panel.removeEventListener("transitionend", this._closeCleanup);
    this._closeCleanup = null;
  }

  _setBurgerState(btn, open) {
    if (!btn) return;
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute(
      "aria-label",
      open ? (this._content.closeMenu || "Close menu") : (this._content.openMenu || "Open menu")
    );
    btn.classList.toggle("is-active", open);
    btn.classList.add("will-animate");
    btn.addEventListener(
      "transitionend",
      () => btn.classList.remove("will-animate"),
      { once: true }
    );
  }

  toggleMenu(force) {
    const next = typeof force === "boolean" ? force : !this._open;
    if (next === this._open) return;

    const drawer = this.root.querySelector(".drawer");
    const panel = this.root.querySelector(".drawer-panel");
    const btn = this.root.querySelector(".burger");
    const closeBtn = this.root.querySelector(".drawer-close");

    if (next) {
      this._cancelCloseAnimation();
      this._open = true;

      if (drawer) {
        drawer.classList.remove("is-closing");
        drawer.classList.add("is-open");
        drawer.setAttribute("aria-hidden", "false");
      }
      this._setBurgerState(btn, true);

      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      requestAnimationFrame(() => {
        const target = closeBtn || panel;
        if (target && typeof target.focus === "function") target.focus();
      });
      return;
    }

    this._open = false;

    if (drawer) {
      drawer.classList.remove("is-open");
      drawer.classList.add("is-closing");
    }
    this._setBurgerState(btn, false);

    let closeTimer = null;
    const finishClose = () => {
      if (this._open || !drawer?.classList.contains("is-closing")) return;
      this._cancelCloseAnimation();
      if (closeTimer) clearTimeout(closeTimer);
      if (btn) btn.classList.remove("will-animate");
      if (drawer) {
        drawer.classList.remove("is-closing");
        drawer.setAttribute("aria-hidden", "true");
      }
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (btn && typeof btn.focus === "function") btn.focus();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!panel || reduced) {
      finishClose();
      return;
    }

    this._closeCleanup = (e) => {
      if (e.target !== panel || e.propertyName !== "transform") return;
      finishClose();
    };
    panel.addEventListener("transitionend", this._closeCleanup);
    closeTimer = setTimeout(finishClose, 500);
  }

  _onFocusTrap(e) {
    if (!this._open) return;
    if (e.key !== "Tab") return;
    const panel = this.root.querySelector(".drawer-panel");
    if (!panel) return;
    const focusable = panel.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = this.root.activeElement || document.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  toggleLang(force) {
    this._langOpen = typeof force === "boolean" ? force : !this._langOpen;
    const menu = this.root.querySelector(".lang-menu");
    const btn = this.root.querySelector(".lang-btn");
    if (menu) menu.classList.toggle("is-open", this._langOpen);
    if (btn) btn.setAttribute("aria-expanded", String(this._langOpen));
  }

  render() {
    const brand = this.attr("brand", "VDS");
    const c = this._content || {};
    const links = Array.isArray(c.links) ? c.links : [];
    const cta = c.cta;
    const contact = c.contact || {};
    const openLabel = c.openMenu || "Open menu";
    const closeLabel = c.closeMenu || "Close menu";
    const menuLabel = c.menuLabel || "Navigation menu";

    const linksHtml = links.map(
      (l) => `<a class="navlink" href="${esc(l.href)}">${esc(l.label)}</a>`
    ).join("");
    const drawerLinksHtml = links.map(
      (l) => `<a class="drawer-link" href="${esc(l.href)}">${esc(l.label)}</a>`
    ).join("");
    const ctaHtml = cta ? `<a class="cta" href="${esc(cta.href)}">${esc(cta.label)}</a>` : "";
    const drawerCtaHtml = cta ? `<a class="drawer-link drawer-cta" href="${esc(cta.href)}">${esc(cta.label)}</a>` : "";

    const contactBlock = contact.title ? `
      <section class="drawer-contact">
        <h2 class="drawer-contact-title">${esc(contact.title)}</h2>
        ${contact.description ? `<p class="drawer-contact-desc">${esc(contact.description)}</p>` : ""}
        ${contactListHtml(c.contactData, contact)}
        ${socialBarHtml(c.socialLinks, c.social, "drawer-social")}
      </section>
    ` : "";

    const current = LANGS.find((l) => l.id === this._lang) || LANGS[0];
    const langItems = LANGS.map((l) => `
      <li role="none">
        <button role="menuitemradio" aria-checked="${l.id === this._lang}" data-lang="${l.id}" class="lang-item ${l.id === this._lang ? "on" : ""}" type="button">
          <span>${esc(l.label)}</span><span class="short">${esc(l.short)}</span>
        </button>
      </li>`).join("");

    this.paint(this._styles(), `
      <a class="skip" href="#main">Skip to content</a>
      <div class="bar">
        <div class="inner">
          <a class="brand" href="#top">
            ${brandMark("vdsMarkNav", 26)}<span class="bt">${esc(brand)}</span><span class="brand-sub">Engine&nbsp;5</span>
          </a>
          <nav class="links" aria-label="Primary">${linksHtml}</nav>
          <div class="actions">
            <div class="lang">
              <button class="lang-btn" type="button" aria-haspopup="true" aria-expanded="false">
                <span class="sr">Language</span><span class="globe" aria-hidden="true">${iconSvg("globe")}</span><span class="cur">${esc(current.short)}</span><span class="car" aria-hidden="true">▾</span>
              </button>
              <ul class="lang-menu" role="menu" aria-label="Select language">${langItems}</ul>
            </div>
            <button class="icon-btn theme" type="button" aria-label="Toggle theme">
              <span class="sun" aria-hidden="true">☀</span><span class="moon" aria-hidden="true">☾</span>
            </button>
            ${ctaHtml}
            <button class="burger" type="button" aria-label="${esc(openLabel)}" aria-expanded="false" aria-controls="nav-drawer">
              <span class="burger-lines" aria-hidden="true"><span></span><span></span><span></span></span>
            </button>
          </div>
        </div>
      </div>
      <div class="drawer" aria-hidden="true">
        <div class="drawer-scrim" tabindex="-1" aria-hidden="true"></div>
        <div class="drawer-panel" id="nav-drawer" role="dialog" aria-modal="true" aria-label="${esc(menuLabel)}">
          <div class="drawer-head">
            <button class="drawer-close" type="button" aria-label="${esc(closeLabel)}">
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <div class="drawer-body">
            <nav class="drawer-nav" aria-label="Mobile">${drawerLinksHtml}${drawerCtaHtml}</nav>
            ${contactBlock}
          </div>
        </div>
      </div>
    `);
    this._wire();
  }

  _wire() {
    const burger = this.root.querySelector(".burger");
    const closeBtn = this.root.querySelector(".drawer-close");
    const scrim = this.root.querySelector(".drawer-scrim");
    const theme = this.root.querySelector(".theme");
    const langBtn = this.root.querySelector(".lang-btn");

    this.listen(burger, "click", () => this.toggleMenu());
    if (closeBtn) this.listen(closeBtn, "click", () => this.toggleMenu(false));
    if (scrim) this.listen(scrim, "click", () => this.toggleMenu(false));
    this.listen(theme, "click", () => this.emit("vds:toggle-theme"));
    this.listen(langBtn, "click", (e) => { e.stopPropagation(); this.toggleLang(); });
    this.root.querySelectorAll(".lang-item").forEach((b) =>
      this.listen(b, "click", () => { this.emit("vds:lang", { lang: b.dataset.lang }); this.toggleLang(false); })
    );
    this.root.querySelectorAll(".drawer-panel a").forEach((a) =>
      this.listen(a, "click", () => this.toggleMenu(false))
    );
    this.listen(document, "click", () => this.toggleLang(false));
    this.listen(this.root, "click", (e) => e.stopPropagation());
    this.listen(document, "keydown", this._focusTrap);
    this.listen(window, "keydown", (e) => {
      if (e.key === "Escape") { this.toggleMenu(false); this.toggleLang(false); }
    });
  }

  _styles() {
    return `
    :host { --h: 68px; display: block; width: 100%; max-width: 100%; }
    *, *::before, *::after { box-sizing: border-box; }
    .skip { position:absolute; left:-9999px; }
    .skip:focus { left:16px; top:10px; z-index:5; background:var(--vds-color-accent-cta); color:#fff; padding:10px 14px; border-radius:10px; }
    .bar {
      position: fixed; top: 0; left: 0; right: 0; max-width: 100vw; z-index: var(--vds-z-nav);
      height: var(--h); margin: 0; padding: 0; box-sizing: border-box;
      overflow: visible;
      border-bottom: 1px solid var(--vds-color-border);
      background: var(--vds-color-surface-glass);
      backdrop-filter: blur(var(--vds-blur-glass)) saturate(160%); -webkit-backdrop-filter: blur(var(--vds-blur-glass)) saturate(160%);
      box-shadow: var(--vds-shadow-sm);
      transition: background var(--vds-motion-normal) var(--vds-ease), box-shadow var(--vds-motion-normal) var(--vds-ease);
    }
    .inner {
      width: 100%; max-width: var(--vds-max-width-wide); height: 100%; min-width: 0;
      margin-inline: auto; padding-inline: clamp(16px, 4vw, 40px);
      display: flex; align-items: center; gap: 14px;
    }
    .bar.is-scrolled { background: var(--vds-color-surface-glass-strong); box-shadow: var(--vds-shadow-md); }
    .brand { display:flex; align-items:center; gap:9px; font-weight:800; font-size:1.15rem; letter-spacing:-0.02em; color:var(--vds-color-text-primary); text-decoration:none; flex-shrink:0; min-width:0; max-width:100%; }
    .brand .mark { display:block; flex-shrink:0; border-radius:7px; box-shadow:0 2px 8px rgba(10,132,255,.28); }
    .brand .bt { line-height:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .brand-sub { font-weight:500; font-size:.8rem; color:var(--vds-color-text-secondary); letter-spacing:0; }
    .links { display:flex; gap:4px; margin-left:8px; flex:1; }
    .navlink { font-size:.925rem; color:var(--vds-color-text-primary); text-decoration:none; padding:8px 12px; border-radius:var(--vds-radius-pill); transition: color var(--vds-motion-fast) var(--vds-ease), background var(--vds-motion-fast) var(--vds-ease); }
    .navlink:hover { color:var(--vds-color-text-primary); background:var(--vds-color-accent-soft); }
    .actions { display:flex; align-items:center; gap:8px; margin-left:auto; flex:0 0 auto; flex-shrink:0; }
    .icon-btn { width:38px; height:38px; border-radius:50%; border:1px solid var(--vds-color-border); background:transparent; color:var(--vds-color-text-primary); cursor:pointer; font-size:1rem; display:grid; place-items:center; transition: background var(--vds-motion-fast) var(--vds-ease); }
    .icon-btn:hover { background: var(--vds-color-accent-soft); }
    .theme .moon { display:none; }
    :host-context(:root[data-theme="dark"]) .theme .sun { display:none; }
    :host-context(:root[data-theme="dark"]) .theme .moon { display:inline; }
    .lang { position: relative; }
    .sr { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0 0 0 0); clip-path:inset(50%); white-space:nowrap; border:0; }
    .lang-btn { display:flex; align-items:center; gap:6px; height:38px; padding:0 12px; border-radius:var(--vds-radius-pill); border:1px solid var(--vds-color-border); background:transparent; color:var(--vds-color-text-primary); cursor:pointer; font-family:inherit; font-size:.85rem; font-weight:600; transition: background var(--vds-motion-fast) var(--vds-ease); }
    .lang-btn:hover { background: var(--vds-color-accent-soft); }
    .globe { display:inline-flex; }
    .globe svg { width:15px; height:15px; display:block; }
    .car { font-size:.65rem; color: var(--vds-color-text-tertiary); }
    .lang-menu {
      position:absolute; top: calc(100% + 10px); right: 0; min-width: 180px; margin:0; padding:6px; list-style:none;
      border:1px solid var(--vds-color-border); border-radius: var(--vds-radius-md);
      background: var(--vds-color-surface-glass-strong); backdrop-filter: blur(var(--vds-blur-glass)); -webkit-backdrop-filter: blur(var(--vds-blur-glass));
      box-shadow: var(--vds-shadow-lg);
      opacity:0; visibility:hidden; transform: translateY(-6px); transition: opacity var(--vds-motion-fast) var(--vds-ease), transform var(--vds-motion-fast) var(--vds-ease), visibility var(--vds-motion-fast);
    }
    .lang-menu.is-open { opacity:1; visibility:visible; transform:none; }
    .lang-item { width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 12px; border:0; border-radius: var(--vds-radius-sm); background:transparent; color:var(--vds-color-text-primary); cursor:pointer; font-family:inherit; font-size:.92rem; text-align:left; }
    .lang-item:hover { background: var(--vds-color-accent-soft); }
    .lang-item.on { color: var(--vds-color-accent); font-weight:600; }
    .lang-item .short { font-size:.75rem; color: var(--vds-color-text-secondary); }
    .cta { display:inline-flex; align-items:center; height:38px; padding:0 18px; border-radius:var(--vds-radius-pill); background:var(--vds-color-accent-cta); color:var(--vds-color-on-accent); font-weight:600; font-size:.9rem; text-decoration:none; white-space:nowrap; transition: background var(--vds-motion-fast) var(--vds-ease), transform var(--vds-motion-fast) var(--vds-ease); }
    .cta:hover { background:var(--vds-color-accent-cta-hover); transform:translateY(-1px); }
    .burger {
      display:none; width:40px; height:40px; border:1px solid var(--vds-color-border); border-radius:50%;
      background:transparent; cursor:pointer; align-items:center; justify-content:center; flex-shrink:0;
      transition: background var(--vds-motion-fast) var(--vds-ease), border-color var(--vds-motion-fast) var(--vds-ease);
    }
    .burger:hover { background: var(--vds-color-accent-soft); }
    .burger-lines { display:flex; flex-direction:column; gap:4px; align-items:center; justify-content:center; width:18px; }
    .burger-lines span {
      display:block; width:16px; height:1.6px; background:var(--vds-color-text-primary); border-radius:2px;
      transition: transform var(--vds-motion-normal) var(--vds-ease-out), opacity var(--vds-motion-normal) var(--vds-ease-out);
    }
    .burger.will-animate .burger-lines span { will-change: transform, opacity; }
    .burger.is-active .burger-lines span:nth-child(1) { transform: translateY(5.6px) rotate(45deg); }
    .burger.is-active .burger-lines span:nth-child(2) { opacity: 0; }
    .burger.is-active .burger-lines span:nth-child(3) { transform: translateY(-5.6px) rotate(-45deg); }
    /* full-screen drawer — slides right to left */
    .drawer {
      --drawer-open-duration: var(--vds-motion-normal);
      --drawer-close-duration: 420ms;
      --drawer-close-ease: var(--vds-ease);
      position: fixed; inset: 0; z-index: calc(var(--vds-z-nav) + 1);
      pointer-events: none; visibility: hidden;
      overflow: hidden;
    }
    .drawer.is-open { pointer-events: auto; visibility: visible; }
    .drawer.is-closing { pointer-events: none; visibility: visible; }
    .drawer-scrim {
      position: absolute; inset: 0;
      background: rgba(0, 0, 0, 0.48);
      opacity: 0;
      transition: opacity var(--drawer-open-duration) var(--vds-ease-out);
    }
    .drawer.is-open .drawer-scrim { opacity: 1; }
    .drawer.is-closing .drawer-scrim {
      opacity: 0;
      transition: opacity var(--drawer-close-duration) var(--drawer-close-ease);
    }
    @keyframes drawer-mesh-rotate {
      to { transform: rotate(360deg) scale(1.12); }
    }
    .drawer-panel {
      position: absolute; top: 0; right: 0; bottom: 0; width: 100%;
      display: flex; flex-direction: column;
      isolation: isolate;
      background: color-mix(in srgb, var(--vds-color-surface) 92%, #0a1224);
      border-left: 1px solid var(--vds-color-border);
      box-shadow: var(--vds-shadow-lg);
      transform: translateX(100%);
      opacity: 0;
      transition: transform var(--drawer-open-duration) var(--vds-ease-out), opacity var(--drawer-open-duration) var(--vds-ease-out);
      overflow: hidden;
    }
    .drawer.is-closing .drawer-panel {
      transform: translateX(100%);
      opacity: 0;
      transition: transform var(--drawer-close-duration) var(--drawer-close-ease), opacity var(--drawer-close-duration) var(--drawer-close-ease);
    }
    .drawer-panel::before {
      content: "";
      position: absolute;
      inset: -55%;
      z-index: 0;
      pointer-events: none;
      transform-origin: 50% 50%;
      background:
        radial-gradient(ellipse 55% 45% at 18% 28%, color-mix(in srgb, var(--vds-color-accent) 74%, transparent), transparent 58%),
        radial-gradient(ellipse 50% 42% at 82% 72%, color-mix(in srgb, var(--vds-accent-violet) 70%, transparent), transparent 55%),
        radial-gradient(ellipse 48% 55% at 58% 12%, color-mix(in srgb, var(--vds-accent-cyan) 64%, transparent), transparent 52%),
        conic-gradient(
          from 0deg at 50% 50%,
          color-mix(in srgb, var(--vds-color-accent) 50%, #0c1630) 0deg,
          color-mix(in srgb, var(--vds-accent-violet) 54%, #14102e) 110deg,
          color-mix(in srgb, var(--vds-accent-cyan) 48%, #0a1e32) 220deg,
          color-mix(in srgb, var(--vds-color-accent) 50%, #0c1630) 360deg
        );
      opacity: 0;
      transform: rotate(0deg) scale(1);
      transition: opacity var(--drawer-open-duration) var(--vds-ease-out);
      will-change: auto;
    }
    .drawer.is-closing .drawer-panel::before {
      opacity: 0;
      animation: none;
      will-change: opacity;
      transition: opacity var(--drawer-close-duration) var(--drawer-close-ease);
    }
    .drawer-panel::after {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      background: color-mix(in srgb, var(--vds-color-surface) 72%, transparent);
      backdrop-filter: blur(28px) saturate(180%);
      -webkit-backdrop-filter: blur(28px) saturate(180%);
      opacity: 0;
      transition: opacity var(--drawer-open-duration) var(--vds-ease-out);
    }
    .drawer.is-closing .drawer-panel::after {
      opacity: 0;
      transition: opacity var(--drawer-close-duration) var(--drawer-close-ease);
    }
    :host-context(:root[data-theme="dark"]) .drawer-panel::after {
      background: color-mix(in srgb, var(--vds-color-surface) 44%, rgba(6, 10, 22, 0.82));
    }
    .drawer.is-open .drawer-panel { transform: translateX(0); opacity: 1; }
    .drawer.is-open .drawer-panel::before {
      opacity: 1;
      animation: drawer-mesh-rotate 22s linear infinite;
      will-change: transform, opacity;
    }
    .drawer.is-open .drawer-panel::after { opacity: 1; }
    .drawer-head {
      position: relative;
      z-index: 2;
      display: flex; justify-content: flex-end; align-items: center;
      height: var(--h); padding: 0 clamp(16px, 4vw, 28px);
      flex-shrink: 0;
    }
    .drawer-close {
      width: 40px; height: 40px; border-radius: 50%;
      border: 1px solid var(--vds-color-border); background: transparent;
      color: var(--vds-color-text-primary); font-size: 1.6rem; line-height: 1;
      cursor: pointer; display: grid; place-items: center;
      transition: background var(--vds-motion-fast) var(--vds-ease);
    }
    .drawer-close:hover { background: var(--vds-color-accent-soft); }
    .drawer-body {
      position: relative;
      z-index: 2;
      flex: 1; min-height: 0;
      padding: 8px clamp(24px, 6vw, 48px) clamp(40px, 8vw, 64px);
      display: flex; flex-direction: column; gap: clamp(32px, 6vw, 48px);
      max-width: 520px; margin-inline: auto; width: 100%;
      overflow-y: auto; -webkit-overflow-scrolling: touch;
      overscroll-behavior: contain;
    }
    .drawer-nav { display: flex; flex-direction: column; gap: 4px; }
    .drawer-link {
      font-size: clamp(1.35rem, 4.5vw, 1.75rem); font-weight: 600; letter-spacing: -0.02em;
      color: var(--vds-color-text-primary); text-decoration: none;
      padding: 14px 0; border-bottom: 1px solid var(--vds-color-border);
      transition: color var(--vds-motion-fast) var(--vds-ease), transform var(--vds-motion-fast) var(--vds-ease);
    }
    .drawer-link:hover { color: var(--vds-color-accent); transform: translateX(4px); }
    .drawer-cta {
      margin-top: 12px; padding: 16px 24px; border-radius: var(--vds-radius-pill);
      background: var(--vds-color-accent-cta); color: var(--vds-color-on-accent);
      text-align: center; border: 0; font-size: 1.05rem;
    }
    .drawer-cta:hover { background: var(--vds-color-accent-cta-hover); color: var(--vds-color-on-accent); transform: none; }
    .drawer-contact { padding-top: 8px; text-align: center; }
    .drawer-contact-title {
      margin: 0 0 10px; font-size: .8rem; letter-spacing: .08em; text-transform: uppercase;
      color: var(--vds-color-text-secondary); font-weight: 600;
    }
    .drawer-contact-desc {
      margin: 0 0 16px; font-size: .95rem; line-height: 1.55; color: var(--vds-color-text-secondary);
    }
    .contact-list { list-style: none; margin: 0 0 20px; padding: 0; display: grid; gap: 10px; }
    .contact-link { color: var(--vds-color-text-primary); text-decoration: none; font-size: 1rem; transition: color var(--vds-motion-fast) var(--vds-ease); }
    .contact-link:hover { color: var(--vds-color-accent); }
    .drawer-social, .social, .social--center { display: flex; flex-wrap: wrap; gap: 12px; }
    .social--center { justify-content: center; }
    .social-btn {
      width: 44px; height: 44px; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid var(--vds-color-border);
      background: var(--vds-color-surface-2);
      color: var(--vds-color-text-primary);
      text-decoration: none;
      transition: transform var(--vds-motion-fast) var(--vds-ease), background var(--vds-motion-fast) var(--vds-ease), border-color var(--vds-motion-fast) var(--vds-ease);
    }
    .social-btn:hover { background: var(--vds-color-accent-soft); border-color: var(--vds-color-accent); transform: translateY(-2px); }
    .social-ic { display: inline-flex; width: 20px; height: 20px; }
    .social-ic-img { width: 100%; height: 100%; display: block; object-fit: contain; }
    :host-context(:root[data-theme="dark"]) .social-ic--mono .social-ic-img { filter: invert(1) brightness(1.15); }
    @media (max-width: 900px) {
      .inner {
        gap: 8px;
        padding-inline: max(12px, env(safe-area-inset-left, 0px)) max(14px, env(safe-area-inset-right, 0px));
      }
      .links { display:none; flex:0 0 0; width:0; min-width:0; margin:0; padding:0; overflow:hidden; }
      .brand { flex:1 1 auto; min-width:0; }
      .brand-sub { display:none; }
      .brand .bt { font-size:1.05rem; }
      .actions { gap: 6px; }
      .actions > .cta { display:none; }
      .lang-btn { padding: 0 10px; gap: 4px; font-size:.82rem; }
      .lang-btn .car { display:none; }
      .burger { display:inline-flex; flex-shrink:0; }
    }
    @media (min-width: 901px) {
      .burger { display:none !important; }
    }
    @media (prefers-reduced-motion: reduce) {
      .drawer-scrim, .drawer-panel, .drawer-panel::before, .drawer-panel::after,
      .burger-lines span, .drawer-link, .social-btn,
      .bar, .navlink, .cta, .lang-menu, .icon-btn, .lang-btn, .drawer-close {
        transition: none !important;
      }
      .drawer-panel::before { animation: none !important; will-change: auto; transform: none; }
      .drawer.is-open .drawer-panel::before { opacity: 1; }
      .drawer.is-open .drawer-panel::after { opacity: 1; }
      .burger.will-animate .burger-lines span { will-change: auto; }
      .drawer-panel { transform: none; opacity: 1; }
      .drawer:not(.is-open):not(.is-closing) .drawer-panel { opacity: 0; }
      .drawer:not(.is-open):not(.is-closing) .drawer-panel::before,
      .drawer:not(.is-open):not(.is-closing) .drawer-panel::after { opacity: 0; }
      .drawer-link:hover, .social-btn:hover, .cta:hover { transform: none; }
    }
    `;
  }
}

VdsElement.define("vds-navbar", VdsNavbar);

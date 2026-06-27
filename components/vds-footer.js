import { VdsElement, esc } from "./base-component.js";
import { brandMarkMono, contactListHtml, socialBarHtml, postsEditorBtnHtml } from "./vds-icons.js";

/**
 * Localized via `content`:
 *   footer.content = { brand, tagline, columns, legal, contact, social, contactData, socialLinks }
 */
class VdsFooter extends VdsElement {
  set content(v) { this._content = v; if (this._mounted) this.scheduleRender(); }
  get content() { return this._content; }

  render() {
    const d = this._content || this.readJson() || {};
    const cols = Array.isArray(d.columns) ? d.columns : [];
    const colsHtml = cols.map((c, i) => `
      <div class="col reveal" data-i="${i + 1}">
        <h3 class="ftxt">${esc(c.title || "")}</h3>
        <ul>${(c.links || []).map((l) => {
          const legal = l.legal ? ` data-legal="${esc(l.legal)}"` : "";
          const cookieManage = l.cookieManage ? ` data-cookie-manage` : "";
          const href = (l.legal || l.cookieManage) ? "#" : esc(l.href);
          return `<li><a class="flink" href="${href}"${legal}${cookieManage}>${esc(l.label)}</a></li>`;
        }).join("")}</ul>
      </div>
    `).join("");

    const contact = d.contact || {};
    const contactSection = contact.title ? `
      <div class="col col-contact reveal" data-i="${cols.length + 1}">
        <h3 class="ftxt">${esc(contact.title)}</h3>
        ${contact.description ? `<p class="contact-desc ftxt">${esc(contact.description)}</p>` : ""}
        ${contactListHtml(d.contactData, contact)}
      </div>
    ` : "";

    const hasSocial = Array.isArray(d.socialLinks) && d.socialLinks.length > 0;
    const socialReveal = cols.length + (contact.title ? 1 : 0) + 1;
    const socialSection = hasSocial ? `
      <div class="social-wrap reveal" data-i="${socialReveal}">
        ${socialBarHtml(d.socialLinks, d.social, "social", postsEditorBtnHtml(d.social && d.social.editor))}
      </div>
    ` : "";

    const legalReveal = cols.length + (contact.title ? 1 : 0) + (hasSocial ? 1 : 0) + 1;

    this.paint(this._styles(), `
      <footer class="ft">
        <div class="inner">
          <div class="brandcol reveal" data-i="0">
            <a class="brand" href="#top">
              <span class="mark-wrap" aria-hidden="true">${brandMarkMono(28)}</span>
              <span class="bt ftxt">${esc(d.brand || "VDS")}<span class="brand-sub">Engine&nbsp;5</span></span>
            </a>
            <p class="tag ftxt">${esc(d.tagline || "")}</p>
          </div>
          <div class="cols">${colsHtml}${contactSection}</div>
        </div>
        ${socialSection}
        <div class="legal reveal" data-i="${legalReveal}"><span class="ftxt">${esc(d.legal || "")}</span></div>
      </footer>
    `);
    this._reveal();
    this._wireLegal();
    this._wireCookieManage();
  }

  _wireLegal() {
    this.root.querySelectorAll("[data-legal]").forEach((a) => {
      this.listen(a, "click", (e) => {
        e.preventDefault();
        const panel = a.getAttribute("data-legal");
        if (panel) this.emit("vds:open-legal", { panel });
      });
    });
  }

  _wireCookieManage() {
    this.root.querySelectorAll("[data-cookie-manage]").forEach((a) => {
      this.listen(a, "click", (e) => {
        e.preventDefault();
        this.emit("vds:manage-cookies", {});
      });
    });
  }

  _reveal() {
    const els = this.root.querySelectorAll(".reveal");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("on"));
      return;
    }
    const io = this.observe(new IntersectionObserver((ents, obs) => {
      ents.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = Number(e.target.dataset.i) || 0;
        setTimeout(() => e.target.classList.add("on"), i * 80);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }));
    els.forEach((el) => io.observe(el));
  }

  _styles() {
    return `
    :host { display: block; overflow-x: clip; }
    .ft { border-top: 1px solid var(--vds-color-border); background: var(--vds-color-surface); overflow-x: clip; }
    .inner {
      max-width: var(--vds-max-width-wide); margin-inline: auto; min-width: 0;
      padding: clamp(var(--vds-space-2xl), 7vw, 80px) clamp(20px, 5vw, var(--vds-space-xl)) var(--vds-space-xl);
      display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 2.4fr);
      gap: var(--vds-space-2xl);
    }
    .reveal { opacity: 0; transform: translateY(20px); transition: opacity 0.65s var(--vds-ease-out), transform 0.65s var(--vds-ease-out); will-change: transform, opacity; }
    .reveal.on { opacity: 1; transform: none; will-change: auto; }
    .ftxt { transition: transform 0.45s var(--vds-ease-out), opacity 0.45s var(--vds-ease-out); }
    .reveal.on .ftxt { opacity: 1; }
    .brand { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.3rem; letter-spacing: -0.02em; color: var(--vds-color-text-primary); text-decoration: none; }
    .mark-wrap { position: relative; display: inline-flex; flex-shrink: 0; border-radius: 28%; overflow: hidden; }
    .mark-wrap::before {
      content: "";
      position: absolute;
      inset: -6px;
      border-radius: inherit;
      background: radial-gradient(circle at 50% 50%, var(--vds-color-accent-soft) 0%, transparent 68%);
      opacity: 0;
      transform: scale(0.85);
      transition: opacity var(--vds-motion-normal) var(--vds-ease), transform var(--vds-motion-normal) var(--vds-ease);
      pointer-events: none;
    }
    .mark-wrap::after {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.42) 50%, transparent 62%);
      transform: translateX(-130%);
      opacity: 0;
      transition: transform 0.55s var(--vds-ease-out), opacity 0.25s var(--vds-ease);
      pointer-events: none;
    }
    .brand:hover .mark-wrap::before { opacity: 1; transform: scale(1.05); }
    .brand:hover .mark-wrap::after { transform: translateX(130%); opacity: 1; }
    .brand .mark { display: block; position: relative; z-index: 1; color: var(--vds-color-text-primary); transition: transform var(--vds-motion-normal) var(--vds-ease); }
    .brand:hover .mark { transform: scale(1.05); }
    .brand .bt { display: inline-flex; align-items: baseline; gap: 6px; }
    .brand-sub { font-weight: 500; font-size: .72em; letter-spacing: 0; }
    .tag { margin: var(--vds-space-sm) 0 0; color: var(--vds-color-text-secondary); line-height: 1.55; max-width: 32ch; }
    .cols {
      display: grid; min-width: 0;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--vds-space-lg);
    }
    .cols > .col { min-width: 0; }
    .col-contact { grid-column: 4; min-width: 0; }
    .social-wrap {
      display: flex; justify-content: center;
      max-width: var(--vds-max-width-wide); width: 100%; margin-inline: auto;
      padding: 0 clamp(20px, 5vw, var(--vds-space-xl)) var(--vds-space-lg);
    }
    .social-wrap .social--center { flex-wrap: nowrap; margin-inline: auto; }
    .col h3 { margin: 0 0 var(--vds-space-sm); font-size: .8rem; letter-spacing: .06em; text-transform: uppercase; color: var(--vds-color-text-secondary); }
    .col ul { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--vds-space-xs); }
    .col a.flink { display: inline-block; max-width: 100%; color: var(--vds-color-text-secondary); text-decoration: none; font-size: .95rem; transition: color var(--vds-motion-fast) var(--vds-ease), transform var(--vds-motion-fast) var(--vds-ease), opacity var(--vds-motion-fast) var(--vds-ease); }
    .col a.flink:hover { color: var(--vds-color-accent); transform: translateX(4px); opacity: 1; }
    .col-contact .contact-desc { margin: 0 0 var(--vds-space-sm); font-size: .9rem; line-height: 1.5; color: var(--vds-color-text-secondary); }
    .contact-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--vds-space-xs); }
    .contact-link {
      display: inline-block; max-width: 100%;
      color: var(--vds-color-text-primary); text-decoration: none; font-size: .92rem;
      overflow-wrap: anywhere; word-break: break-word;
      transition: color var(--vds-motion-fast) var(--vds-ease);
    }
    .contact-link:hover { color: var(--vds-color-accent); }
    .social, .social--center { display: flex; flex-wrap: wrap; gap: var(--vds-space-sm); margin: 0; max-width: 100%; }
    .social--center { justify-content: center; }
    .social-btn {
      width: 40px; height: 40px; border-radius: 50%;
      display: inline-flex; align-items: center; justify-content: center;
      border: 1px solid var(--vds-color-border);
      background: var(--vds-color-surface-2);
      color: var(--vds-color-text-primary);
      text-decoration: none;
      transition: transform var(--vds-motion-fast) var(--vds-ease), background var(--vds-motion-fast) var(--vds-ease), border-color var(--vds-motion-fast) var(--vds-ease);
    }
    .social-btn:hover { background: var(--vds-color-accent-soft); border-color: var(--vds-color-accent); transform: translateY(-2px); }
    .social-ic { display: inline-flex; width: 18px; height: 18px; }
    .social-ic svg { width: 100%; height: 100%; display: block; }
    .social-ic-img { width: 100%; height: 100%; display: block; object-fit: contain; }
    :host-context(:root[data-theme="dark"]) .social-ic--mono .social-ic-img { filter: invert(1) brightness(1.15); }
    .legal {
      max-width: var(--vds-max-width-wide); margin-inline: auto; min-width: 0;
      padding: var(--vds-space-lg) clamp(20px, 5vw, var(--vds-space-xl));
      color: var(--vds-color-text-secondary); font-size: .85rem;
      text-align: center;
      overflow-wrap: anywhere; word-break: break-word;
    }
    @media (max-width: 980px) {
      .inner { grid-template-columns: minmax(0, 1fr); gap: var(--vds-space-xl); }
      .brandcol { text-align: center; }
      .cols {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--vds-space-lg) var(--vds-space-md);
      }
      .cols > .col,
      .col-contact { grid-column: auto; }
      .col-contact { grid-column: 1 / -1; }
    }
    @media (max-width: 620px) {
      .inner {
        padding-block: var(--vds-space-xl) var(--vds-space-lg);
        padding-inline: clamp(var(--vds-space-md), 5vw, var(--vds-space-xl));
      }
      .brandcol { min-width: 0; }
      .tag { max-width: none; }
      .cols {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--vds-space-md) var(--vds-space-sm);
      }
      .legal { padding-block: var(--vds-space-md); text-align: center; }
    }
    @media (max-width: 280px) {
      .cols { grid-template-columns: minmax(0, 1fr); }
    }
    @media (prefers-reduced-motion: reduce) {
      .reveal { opacity: 1; transform: none; transition: none; }
      .mark-wrap::before, .mark-wrap::after { display: none; }
      .brand:hover .mark { transform: none; }
      .col a.flink:hover, .social-btn:hover { transform: none; }
    }
    `;
  }
}

VdsElement.define("vds-footer", VdsFooter);

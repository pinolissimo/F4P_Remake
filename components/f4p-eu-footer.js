import { VdsElement, esc } from "./base-component.js";

/** Official brand marks (Simple Icons paths) — white via currentColor inside outline circles. */
const SOCIAL = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61557090936041",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9.101 23.691v-9.808H6.037v-4.108h3.064v-3.127c0-3.066 1.874-4.737 4.608-4.737 1.307 0 2.431.097 2.758.14v3.187l-1.895.001c-1.489 0-1.777.707-1.777 1.743v2.279h3.545l-.464 4.108h-3.081v9.808H9.101z"/></svg>`,
  },
  {
    label: "X (Twitter)",
    href: "https://twitter.com/FUTURE4PRIMA",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>`,
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@FUTURE4PRIMA",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/future4prima/",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a-2.064 2.064 0 1 1 0-4.128 2.064 2.064 0 0 1 0 4.128zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>`,
  },
];

class F4pEuFooter extends VdsElement {
  _prefix() {
    const p = window.location.pathname.replace(/\\/g, "/");
    return p.includes("/posts/") ? "../" : "";
  }

  render() {
    const prefix = this._prefix();
    const socialHtml = SOCIAL.map((s) =>
      `<a class="social-link" href="${esc(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.label)}">${s.icon}</a>`
    ).join("");

    this.root.innerHTML = `
      <style>
        :host { display: block; }
        .eu-footer {
          background: var(--f4p-blue, #1370b7);
          color: #fff;
          font-family: var(--vds-font-sans, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
          font-size: 0.95rem;
          line-height: 1.55;
        }
        .inner {
          max-width: var(--vds-max-width-wide, 1200px);
          margin: 0 auto;
          padding: clamp(36px, 5vw, 52px) clamp(20px, 5vw, 40px) clamp(28px, 4vw, 40px);
        }
        .top-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 32px 48px;
          align-items: start;
          margin-bottom: clamp(28px, 4vw, 40px);
        }
        .contacts p { margin: 0 0 4px; }
        .contacts .label { font-weight: 700; }
        .contacts a {
          color: #fff;
          text-decoration: none;
        }
        .contacts a:hover { text-decoration: underline; }
        .top-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 20px;
        }
        .privacy-link {
          color: #fff;
          text-decoration: none;
          font-weight: 600;
        }
        .privacy-link:hover { text-decoration: underline; }
        .socials {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          justify-content: flex-end;
        }
        .social-link {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          border: 2px solid #fff;
          border-radius: 50%;
          color: #fff;
          text-decoration: none;
          transition: background .2s, transform .2s;
        }
        .social-link svg { width: 17px; height: 17px; display: block; }
        .social-link:hover {
          background: rgba(255,255,255,.12);
          transform: translateY(-2px);
        }
        .bottom-row {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 32px 48px;
          align-items: end;
          padding-top: clamp(24px, 3vw, 32px);
          border-top: 1px solid rgba(255,255,255,.2);
        }
        .eu-funding {
          display: flex;
          flex-direction: column;
          gap: 12px;
          align-items: flex-start;
        }
        .eu-logo { flex-shrink: 0; display: block; max-width: 100%; height: auto; }
        .disclaimer {
          margin: 0;
          font-size: 0.72rem;
          line-height: 1.5;
          opacity: .92;
          max-width: 62em;
        }
        .back-top {
          display: grid;
          place-items: center;
          width: 52px;
          height: 52px;
          padding: 0;
          border: none;
          border-radius: 50%;
          background: #fff;
          color: var(--f4p-orange, #ffb12c);
          cursor: pointer;
          flex-shrink: 0;
          transition: transform .2s, box-shadow .2s;
        }
        .back-top svg { width: 22px; height: 22px; display: block; }
        .back-top:hover { transform: translateY(-3px); box-shadow: 0 4px 12px rgba(0,0,0,.2); }
        .back-top:focus { outline: none; }
        .back-top:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
        @media (max-width: 768px) {
          .top-row, .bottom-row { grid-template-columns: 1fr; }
          .top-right { align-items: flex-start; }
          .socials { justify-content: flex-start; }
          .bottom-row { align-items: start; }
          .back-top { justify-self: end; }
        }
      </style>
      <footer class="eu-footer">
        <div class="inner">
          <div class="top-row">
            <div class="contacts">
              <p><span class="label">Coordinating Entity :</span> PRIMA FOUNDATION</p>
              <p><span class="label">Project Coordinator :</span> Antonella Autino</p>
              <p>Carrer Jordi Girona 29, 2nd floor 2A</p>
              <p>08034 – Barcelona</p>
              <p>Phone +34 930 19 08 23</p>
              <p><a href="mailto:info@future4prima.eu">info@future4prima.eu</a></p>
            </div>
            <div class="top-right">
              <a class="privacy-link" href="${prefix}privacy-policy.html">Privacy Policy</a>
              <div class="socials">${socialHtml}</div>
            </div>
          </div>
          <div class="bottom-row">
            <div class="eu-funding">
              <img class="eu-logo" src="${prefix}assets/imported/by-eu-white.webp" width="430" height="96" alt="Funded by the European Union">
              <p class="disclaimer">Funded by the European Union through its Horizon Europe Program, Grant No. 101131632 (FUTURE4PRIMA). Views and opinions expressed are however those of the author(s) only and do not necessarily reflect those of the European Union or the European Research Executive Agency – European Commission. Neither the European Union nor the granting authority can be held responsible for them</p>
            </div>
            <button class="back-top" type="button" aria-label="Back to top">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4l-8 8h5v8h6v-8h5z"/></svg>
            </button>
          </div>
        </div>
      </footer>
    `;

    this.root.querySelector(".back-top")?.addEventListener("click", () => {
      const top = document.getElementById("top");
      if (top) top.scrollIntoView({ behavior: "auto" });
      else window.scrollTo({ top: 0, behavior: "auto" });
    });
  }
}

customElements.define("f4p-eu-footer", F4pEuFooter);

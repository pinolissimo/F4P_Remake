/**
 * VDS Engine 5 Demo — inline icon set.
 * Trusted, internal monochrome SVGs (stroke = currentColor) used to replace
 * platform emoji so the UI looks identical and studio-grade polished on every OS.
 * Markup is a hard-coded constant (no user input), safe to inject as innerHTML.
 */
const A =
  'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ' +
  'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';

const ICONS = {
  speed: `<svg ${A}><polygon points="13 2 4 14 10 14 9 22 20 10 13 10 13 2"/></svg>`,
  design: `<svg ${A}><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>`,
  control: `<svg ${A}><path d="M12 3l7 3v5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>`,
  components: `<svg ${A}><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/></svg>`,
  selfhost: `<svg ${A}><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M6 7.5h2"/><path d="M6 16.5h2"/></svg>`,
  darkmode: `<svg ${A}><path d="M20 14.5A8 8 0 1 1 9.5 4 6.2 6.2 0 0 0 20 14.5z"/></svg>`,
  a11y: `<svg ${A}><circle cx="12" cy="4.4" r="1.5"/><path d="M4 8h16"/><path d="M12 8v6"/><path d="M12 14l-3.6 6"/><path d="M12 14l3.6 6"/></svg>`,
  seo: `<svg ${A}><path d="M4 5v14h16"/><path d="M7 15l3.5-3.5 3 3L18 9"/><path d="M18 12V9h-3"/></svg>`,
  globe: `<svg ${A}><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 2.6 15.4 0 18"/><path d="M12 3c-2.6 2.6-2.6 15.4 0 18"/></svg>`,
  arrowUp: `<svg ${A}><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>`,
  settings: `<svg ${A}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`,
};

/** Local official brand SVGs — no runtime hotlinking. */
const SOCIAL_ICON_FILES = {
  linkedin: "assets/brand/social/linkedin.svg",
  github: "assets/brand/social/github.svg",
  whatsapp: "assets/brand/social/whatsapp.svg",
  website: "assets/brand/social/website.svg",
};

function attrEsc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

/** Local brand icon `<img>` for circular social buttons. */
export function socialIconImg(name) {
  const key = name && SOCIAL_ICON_FILES[name] ? name : null;
  if (!key) return "";
  const src = SOCIAL_ICON_FILES[key];
  return `<img class="social-ic-img" src="${attrEsc(src)}" alt="" width="18" height="18" decoding="async" loading="lazy">`;
}

/** Circular social buttons — trusted URLs + localized aria-labels. */
export function socialBarHtml(socialItems, labels, className = "social", appendHtml = "") {
  if (!Array.isArray(socialItems) || socialItems.length === 0) return "";
  const items = socialItems.map((s) => {
    const label = labels && labels[s.id] ? labels[s.id] : s.id;
    const iconKey = s.icon || s.id;
    const monoClass = iconKey === "github" ? " social-ic--mono" : "";
    const icon = socialIconImg(iconKey);
    return `<a class="social-btn" role="listitem" href="${attrEsc(s.href)}" target="_blank" rel="noopener noreferrer" aria-label="${attrEsc(label)}"><span class="social-ic${monoClass}" aria-hidden="true">${icon}</span></a>`;
  }).join("");
  return `<div class="${className} social--center" role="list">${items}${appendHtml}</div>`;
}

const POSTS_EDITOR_HREF = "editor/posts/login.html";

/** Footer-only posts editor login — stroke gear icon, same button chrome as socials. */
export function postsEditorBtnHtml(label) {
  const icon = iconSvg("settings") || "";
  return `<a class="social-btn" role="listitem" href="${POSTS_EDITOR_HREF}" target="_blank" rel="noopener noreferrer" aria-label="${attrEsc(label || "Posts editor")}"><span class="social-ic" aria-hidden="true">${icon}</span></a>`;
}

/** Contact list — mailto, tel, WhatsApp Web, website. */
export function contactListHtml(contact, labels) {
  if (!contact) return "";
  const wa = labels && labels.whatsappLabel ? labels.whatsappLabel : "WhatsApp";
  return `<ul class="contact-list">
    <li><a class="contact-link" href="mailto:${attrEsc(contact.email)}">${attrEsc(contact.email)}</a></li>
    <li><a class="contact-link" href="tel:${attrEsc(contact.phoneTel)}">${attrEsc(contact.phoneDisplay)}</a></li>
    <li><a class="contact-link" href="${attrEsc(contact.whatsappHref)}" target="_blank" rel="noopener noreferrer">${attrEsc(wa)}</a></li>
    <li><a class="contact-link" href="${attrEsc(contact.websiteHref)}" target="_blank" rel="noopener noreferrer">${attrEsc(contact.websiteDisplay)}</a></li>
  </ul>`;
}

/** Return inline SVG markup for a known icon key, or null if unknown. */
export function iconSvg(name) {
  return Object.prototype.hasOwnProperty.call(ICONS, name) ? ICONS[name] : null;
}

/** Colored brand mark — matches assets/brand/vds-logo-mark.svg */
export function brandMark(id = "vdsMark", size = 24) {
  return `<svg class="mark mark--color" width="${size}" height="${size}" viewBox="0 0 512 512" aria-hidden="true" focusable="false">` +
    `<defs>` +
    `<linearGradient id="${id}Bg" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#0A84FF"/><stop offset="0.55" stop-color="#0071E3"/><stop offset="1" stop-color="#5E5CE6"/></linearGradient>` +
    `<linearGradient id="${id}Gl" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/></linearGradient>` +
    `</defs>` +
    `<rect width="512" height="512" rx="116" fill="url(#${id}Bg)"/>` +
    `<rect width="512" height="512" rx="116" fill="url(#${id}Gl)"/>` +
    `<path d="M124 156L230 360L336 156" fill="none" stroke="#fff" stroke-opacity="0.2" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M156 156L262 360L368 156" fill="none" stroke="#fff" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</svg>`;
}

/** Theme-aware mono mark — matches assets/brand/vds-logo-mark-mono.svg (currentColor) */
export function brandMarkMono(size = 24) {
  return `<svg class="mark mark--mono" width="${size}" height="${size}" viewBox="0 0 512 512" aria-hidden="true" focusable="false">` +
    `<rect x="8" y="8" width="496" height="496" rx="112" fill="none" stroke="currentColor" stroke-width="16" opacity="0.16"/>` +
    `<path d="M124 156L230 360L336 156" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-width="52" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M156 156L262 360L368 156" fill="none" stroke="currentColor" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/>` +
    `</svg>`;
}

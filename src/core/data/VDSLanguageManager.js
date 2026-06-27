/**
 * VDS Engine 5 — Language Manager
 * Client-side i18n state; respects localStorage vds-lang.
 */

export class VDSLanguageManager {
  static SUPPORTED_LANGUAGES = Object.freeze(["en", "es", "it"]);
  static DEFAULT_LANGUAGE = "en";

  static init() {
    document.documentElement.setAttribute("lang", this.getLanguage());
  }

  static getLanguage() {
    let lang = null;
    try { lang = localStorage.getItem("vds-lang"); } catch (_) {}
    if (lang && this.SUPPORTED_LANGUAGES.includes(lang)) return lang;

    const browserLang = (navigator.language || "en").slice(0, 2).toLowerCase();
    lang = this.SUPPORTED_LANGUAGES.includes(browserLang)
      ? browserLang
      : this.DEFAULT_LANGUAGE;

    try { localStorage.setItem("vds-lang", lang); } catch (_) {}
    return lang;
  }

  static setLanguage(lang) {
    if (!this.SUPPORTED_LANGUAGES.includes(lang)) return;
    try { localStorage.setItem("vds-lang", lang); } catch (_) {}
    document.documentElement.setAttribute("lang", lang);
    window.dispatchEvent(new CustomEvent("vds-lang-changed", { detail: { language: lang } }));
  }
}

export default VDSLanguageManager;

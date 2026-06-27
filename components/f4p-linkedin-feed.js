/**
 * F4P LinkedIn feed — Elfsight embed with silent JSON slider fallback on timeout.
 *
 * Elfsight console noise (harmless, not fixable here):
 * linkedinFeed.js may log "Media type article is unrecognized" once per LinkedIn post
 * whose media type is "article" (shared articles/newsletters). Same widget + app ID as
 * https://future4prima.eu/ — origin is static.elfsight.com, not VDS code.
 * Feed still renders; suppressing would require patching third-party JS or dropping Elfsight.
 * Optional mitigation in Elfsight dashboard: exclude article-type posts via feed filters.
 */
import "./f4p-linkedin-modal.js";

const ELFSIGHT_APP_ID = "ed9eae31-8d75-4b84-af1b-8513a1c44cf3";
const ELFSIGHT_SCRIPT = "https://static.elfsight.com/platform/platform.js";
const READ_MORE_LABEL = "Read more";

function asset(path) {
  const clean = String(path || "").replace(/^\/+/, "");
  return new URL(clean, document.baseURI).href;
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatCardDate(iso) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso));
  } catch (_) {
    return iso;
  }
}

function loadElfsightScript() {
  if (window.__f4pElfsightLoaded) return Promise.resolve();
  const existing = document.querySelector(`script[src="${ELFSIGHT_SCRIPT}"]`);
  if (existing) {
    window.__f4pElfsightLoaded = true;
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = ELFSIGHT_SCRIPT;
    s.async = true;
    s.onload = () => {
      window.__f4pElfsightLoaded = true;
      resolve();
    };
    s.onerror = () => reject(new Error("Elfsight script failed"));
    document.head.appendChild(s);
  });
}

class F4pLinkedinFeed extends HTMLElement {
  constructor() {
    super();
    this._built = false;
    this._mode = null;
    this._posts = [];
    this._autoplayId = null;
    this._scrollAnim = null;
    this._paused = false;
    this._cachedStep = 0;
    this._layoutObs = null;
    this._visibleObs = null;
    this._elfsightObs = null;
    this._elfsightTimer = null;
    this._onResize = this._onResize.bind(this);
    this._pauseAutoplay = () => { this._paused = true; };
    this._resumeAutoplay = () => {
      this._paused = false;
      if (!this._autoplayId) this._startAutoplayInterval();
    };
  }

  connectedCallback() {
    if (this._built) return;
    this._built = true;

    this.innerHTML = `
      <section class="f4p-section f4p-section--alt f4p-linkedin-section">
        <div class="vds-container vds-container--wide">
          <header class="f4p-section-head">
            <h2>@FUTURE4PRIMA on LinkedIn</h2>
          </header>
          <div class="f4p-linkedin-feed" id="li-feed-root">
            <div class="f4p-linkedin-feed__elfsight-mount" id="li-elfsight"></div>
            <div class="f4p-linkedin-feed__json-mount" id="li-json" hidden></div>
          </div>
        </div>
      </section>
      <f4p-linkedin-modal hidden></f4p-linkedin-modal>`;

    this._bootstrap();
    window.addEventListener("resize", this._onResize);
  }

  disconnectedCallback() {
    this._teardownJsonSlider();
    this._clearElfsightWatch();
    window.removeEventListener("resize", this._onResize);
  }

  async _bootstrap() {
    const ok = await this._tryElfsight();
    if (!ok) await this._initJsonFallback();
  }

  async _tryElfsight() {
    const mount = this.querySelector("#li-elfsight");
    const jsonMount = this.querySelector("#li-json");
    if (!mount) return false;

    this._hideJsonMount();
    mount.hidden = false;
    mount.innerHTML = `<div class="elfsight-app-${ELFSIGHT_APP_ID}" data-elfsight-app-lazy></div>`;

    try {
      await loadElfsightScript();
    } catch (err) {
      console.warn("[f4p-linkedin-feed] Elfsight script:", err?.message || err);
      mount.hidden = true;
      mount.innerHTML = "";
      return false;
    }

    const rendered = await this._waitForElfsightRender(mount);
    if (!rendered) {
      console.warn("[f4p-linkedin-feed] Elfsight embed timeout — using JSON fallback");
      mount.hidden = true;
      mount.innerHTML = "";
      return false;
    }

    this._mode = "elfsight";
    if (jsonMount) jsonMount.hidden = true;
    return true;
  }

  _waitForElfsightRender(mount) {
    this._clearElfsightWatch();
    const widget = mount.querySelector(`[class*="elfsight-app-"]`);
    if (!widget) return Promise.resolve(false);

    const hasContent = () => {
      if (widget.querySelector("iframe, a[href*='linkedin'], [class*='eapps']")) return true;
      return widget.children.length > 0 && widget.textContent.trim().length > 20;
    };

    if (hasContent()) return Promise.resolve(true);

    return new Promise((resolve) => {
      this._elfsightObs = new MutationObserver(() => {
        if (hasContent()) {
          this._clearElfsightWatch();
          resolve(true);
        }
      });
      this._elfsightObs.observe(widget, { childList: true, subtree: true, characterData: true });
      this._elfsightTimer = setTimeout(() => {
        this._clearElfsightWatch();
        resolve(hasContent());
      }, 12000);
    });
  }

  _clearElfsightWatch() {
    this._elfsightObs?.disconnect();
    this._elfsightObs = null;
    if (this._elfsightTimer) {
      clearTimeout(this._elfsightTimer);
      this._elfsightTimer = null;
    }
  }

  _hideJsonMount() {
    this._teardownJsonSlider();
    const jsonMount = this.querySelector("#li-json");
    if (jsonMount) {
      jsonMount.hidden = true;
      jsonMount.innerHTML = "";
    }
  }

  async _initJsonFallback() {
    if (this._mode === "json") return;
    const mount = this.querySelector("#li-json");
    const elfMount = this.querySelector("#li-elfsight");
    if (!mount) return;

    if (elfMount) elfMount.hidden = true;
    mount.hidden = false;
    this._mode = "json";

    mount.innerHTML = `
      <div class="f4p-linkedin-feed__viewport">
        <button type="button" class="f4p-linkedin-feed__nav f4p-linkedin-feed__nav--prev" data-li-prev aria-label="Previous LinkedIn posts">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <div class="f4p-linkedin-feed__track-wrap" id="li-track-wrap">
          <div class="f4p-linkedin-feed__track" id="li-track" role="list"></div>
        </div>
        <button type="button" class="f4p-linkedin-feed__nav f4p-linkedin-feed__nav--next" data-li-next aria-label="Next LinkedIn posts">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>`;

    this._bindNav();
    this._bindVisibility();
    await this._loadPosts();
  }

  _teardownJsonSlider() {
    this._stopAutoplay();
    this._stopScrollAnim();
    this._layoutObs?.disconnect();
    this._layoutObs = null;
    this._visibleObs?.disconnect();
    this._visibleObs = null;
  }

  _resolveBase() {
    const script = document.querySelector('script[src*="f4p-main"]');
    if (script?.src) {
      return script.src.replace(/scripts\/f4p-main\.js.*$/, "");
    }
    try {
      return new URL("./", document.baseURI).href;
    } catch (_) {
      return "./";
    }
  }

  _onResize() {
    this._cachedStep = 0;
    this._normalizeScroll();
  }

  async _loadPosts() {
    const track = this.querySelector("#li-track");
    if (!track) return;

    try {
      const res = await fetch(new URL("data/linkedin-posts.json", this._resolveBase()).href);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      this._posts = Array.isArray(data?.posts) ? data.posts : [];
    } catch (err) {
      console.warn("[f4p-linkedin-feed] posts unavailable:", err?.message || err);
      this._posts = [];
    }

    if (!this._posts.length) {
      track.innerHTML = `<p class="f4p-linkedin-feed__empty">LinkedIn posts unavailable.</p>`;
      return;
    }

    const t = READ_MORE_LABEL;
    const copies = this._posts.length > 1 ? 3 : 1;
    let html = "";
    for (let c = 0; c < copies; c += 1) {
      html += this._posts.map((post) => this._cardHtml(post, t, c)).join("");
    }
    track.innerHTML = html;
    this._wireCards();
    this._bindTrackPause();
    this._initSliderAfterLayout();
  }

  _cardHtml(post, readMoreLabel, copyIndex = 0) {
    const title = escapeHtml(post.title);
    const excerpt = escapeHtml(post.excerpt);
    const date = escapeHtml(formatCardDate(post.publishedAt));
    const img = post.image ? asset(post.image) : asset("assets/images/newposter.webp");
    const fallback = asset("assets/images/newposter.webp");

    return `
      <article class="f4p-li-card" role="listitem" data-id="${escapeHtml(post.id)}" data-copy="${copyIndex}">
        <div class="f4p-li-card__media">
          <img src="${img}" alt="" width="640" height="360" loading="lazy" decoding="async" onerror="this.src='${fallback}'">
        </div>
        <div class="f4p-li-card__body">
          <span class="f4p-li-card__badge">LinkedIn</span>
          ${date ? `<time class="f4p-li-card__date" datetime="${escapeHtml(post.publishedAt)}">${date}</time>` : ""}
          <h3 class="f4p-li-card__title">${title}</h3>
          <p class="f4p-li-card__excerpt">${excerpt}</p>
          <div class="f4p-li-card__footer">
            <button type="button" class="f4p-li-card__read-more" data-read-more aria-label="${readMoreLabel}: ${title}">
              ${readMoreLabel}
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
          </div>
        </div>
      </article>`;
  }

  _wireCards() {
    const modal = this.querySelector("f4p-linkedin-modal");
    this.querySelectorAll("[data-read-more]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.closest(".f4p-li-card")?.dataset?.id;
        const post = this._posts.find((p) => p.id === id);
        if (post && modal) modal.open(post);
      });
    });
  }

  _bindNav() {
    this.querySelector("[data-li-prev]")?.addEventListener("click", () => this._advanceBy(-1));
    this.querySelector("[data-li-next]")?.addEventListener("click", () => this._advanceBy(1));
  }

  _bindVisibility() {
    if (!("IntersectionObserver" in window)) return;
    this._visibleObs = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) this._resumeAutoplay();
      else this._pauseAutoplay();
    }, { threshold: 0.15 });
    this._visibleObs.observe(this);
  }

  _getWrap() {
    return this.querySelector("#li-track-wrap");
  }

  _getStep() {
    if (this._cachedStep > 0) return this._cachedStep;
    const card = this.querySelector(".f4p-li-card");
    const track = this.querySelector("#li-track");
    if (!card || !track) return 0;
    const gap = parseFloat(getComputedStyle(track).gap) || 20;
    const step = card.offsetWidth + gap;
    if (step > 0) this._cachedStep = step;
    return step;
  }

  _normalizeScroll() {
    const wrap = this._getWrap();
    if (!wrap || this._posts.length <= 1) return;
    const step = this._getStep();
    const block = step * this._posts.length;
    if (!block) return;
    while (wrap.scrollLeft < block * 0.5) wrap.scrollLeft += block;
    while (wrap.scrollLeft > block * 1.5) wrap.scrollLeft -= block;
  }

  _animateTo(target, duration = 360) {
    const wrap = this._getWrap();
    if (!wrap || this._scrollAnim) return;
    const start = wrap.scrollLeft;
    const startTime = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      wrap.scrollLeft = start + (target - start) * eased;
      this._normalizeScroll();
      if (t < 1) {
        this._scrollAnim = requestAnimationFrame(tick);
      } else {
        this._scrollAnim = null;
        this._normalizeScroll();
      }
    };
    this._scrollAnim = requestAnimationFrame(tick);
  }

  _advanceBy(direction = 1) {
    const wrap = this._getWrap();
    const step = this._getStep();
    if (!wrap || !step) return;
    this._stopScrollAnim();
    this._animateTo(wrap.scrollLeft + direction * step);
  }

  _advance() {
    this._advanceBy(1);
  }

  _stopScrollAnim() {
    if (this._scrollAnim) {
      cancelAnimationFrame(this._scrollAnim);
      this._scrollAnim = null;
    }
  }

  _bindTrackPause() {
    const wrap = this._getWrap();
    if (!wrap || wrap.dataset.pauseBound === "true") return;
    wrap.dataset.pauseBound = "true";
    wrap.addEventListener("mouseenter", this._pauseAutoplay);
    wrap.addEventListener("mouseleave", this._resumeAutoplay);
    wrap.addEventListener("focusin", this._pauseAutoplay);
    wrap.addEventListener("focusout", this._resumeAutoplay);
  }

  _initSliderAfterLayout() {
    if (this._posts.length <= 1) return;
    const wrap = this._getWrap();
    if (!wrap) return;

    const tryInit = () => {
      this._cachedStep = 0;
      const step = this._getStep();
      if (!step) return false;
      wrap.scrollLeft = step * this._posts.length;
      if (!this._autoplayId && !this._paused) this._startAutoplayInterval();
      return true;
    };

    if (tryInit()) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (tryInit()) return;
        this._layoutObs?.disconnect();
        this._layoutObs = new ResizeObserver(() => {
          if (tryInit()) {
            this._layoutObs?.disconnect();
            this._layoutObs = null;
          }
        });
        this._layoutObs.observe(wrap);
      });
    });
  }

  _startAutoplayInterval() {
    this._stopAutoplayInterval();
    if (this._posts.length <= 1 || this._paused) return;
    this._autoplayId = setInterval(() => {
      if (!this._paused) this._advance();
    }, 5000);
  }

  _stopAutoplay() {
    this._stopAutoplayInterval();
  }

  _stopAutoplayInterval() {
    if (this._autoplayId) {
      clearInterval(this._autoplayId);
      this._autoplayId = null;
    }
  }
}

if (!customElements.get("f4p-linkedin-feed")) {
  customElements.define("f4p-linkedin-feed", F4pLinkedinFeed);
}

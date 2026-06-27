import { VDSElement } from "../../../core/editorial/VDSElement.js";
import { getPosts, sortPostsByRecency, SLIDER_POST_LIMIT } from "../../../core/data/VDSDataService.js";
import { VDSLanguageManager } from "../../../core/data/VDSLanguageManager.js";
import "../vds-post-card/vds-post-card.js";

let _postModalReady;
function ensurePostModal() {
    if (!_postModalReady) {
        _postModalReady = import("../vds-post-modal/vds-post-modal.js");
    }
    return _postModalReady;
}

const DICT = {
    en: {
        galleryBtnText: "Gallery",
        galleryBtnLabel: "Gallery - Open posts gallery"
    },
    es: {
        galleryBtnText: "Galería",
        galleryBtnLabel: "Galería - Abrir galería de posts"
    },
    it: {
        galleryBtnText: "Galleria",
        galleryBtnLabel: "Galleria - Apri la galleria dei post"
    }
};

export class VdsPostsSlider extends VDSElement {
    constructor() {
        super();

        this._posts = [];
        this._sliderPosts = [];
        this._isDown = false;
        this._didDrag = false;
        this._isHovering = false;
        this._autoplayInterval = null;
        this._animFrame = null;

        this._pointerId = null;
        this._pointerType = 'mouse';
        this._startX = 0;
        this._startY = 0;
        this._scrollLeft = 0;
        this._pointerDownPostData = null;
        this._suppressNextCardClick = false;

        this._touchActive = false;
        this._touchAxisLock = null;
        this._touchStartX = 0;
        this._touchStartY = 0;
        this._touchScrollLeft = 0;
        this._touchLastX = 0;
        this._touchLastTime = 0;
        this._touchVelocityX = 0;
        this._touchTotalDeltaX = 0;

        this._boundWindowPointerUp = this._handlePointerEnd.bind(this);
        this._boundWindowPointerCancel = this._handlePointerEnd.bind(this);
        this._boundWindowResize = this._handleResize.bind(this);
        this._externalPosts = false;
        this._cachedCardStep = 0;
    }

    static get observedAttributes() {
        return ['title', 'eyebrow', 'autoplay', 'autoplay-ms', 'autoplay-step', 'hide-header', 'variant', 'visible'];
    }

    set posts(value) {
        this._externalPosts = true;
        this._posts = sortPostsByRecency(Array.isArray(value) ? value : []);
        this.render();
    }

    async _getPosts(force = false) {
        if (this._externalPosts && !force) return this._posts;
        return getPosts(force);
    }

    connectedCallback() {
        super.connectedCallback();
        this._langChangedHandler = () => this.render(true);
        this._visibilityHandler = () => {
            if (this._externalPosts || document.visibilityState !== 'visible') return;
            this.render(true);
        };
        this._pageshowHandler = (event) => {
            if (this._externalPosts || !event.persisted) return;
            this.render(true);
        };
        window.addEventListener('vds-lang-changed', this._langChangedHandler);
        window.addEventListener('visibilitychange', this._visibilityHandler);
        window.addEventListener('pageshow', this._pageshowHandler);
    }

    disconnectedCallback() {
        this._stopAutoplay();
        this._stopScrollAnimation();

        window.removeEventListener('pointerup', this._boundWindowPointerUp);
        window.removeEventListener('pointercancel', this._boundWindowPointerCancel);
        window.removeEventListener('resize', this._boundWindowResize);
        window.removeEventListener('vds-lang-changed', this._langChangedHandler);
        window.removeEventListener('visibilitychange', this._visibilityHandler);
        window.removeEventListener('pageshow', this._pageshowHandler);

        if (super.disconnectedCallback) super.disconnectedCallback();
    }

    async render(forceFetch = false) {
        this._cachedCardStep = 0;
        if (!this._externalPosts) {
            const fetched = await this._getPosts(forceFetch);
            if (!this._externalPosts) {
                this._posts = fetched;
            }
        }
        this._posts = sortPostsByRecency(this._posts);
        this._sliderPosts = this._posts.slice(0, SLIDER_POST_LIMIT);

        const title = this.getAttribute('title') || 'News';
        const eyebrow = this.getAttribute('eyebrow') || 'Insight & Vision';
        const hideHeader = this.hasAttribute('hide-header');
        const lang = VDSLanguageManager.getLanguage();
        const t = DICT[lang] || DICT.en;

        this.applyStyle(`
            :host {
                --vds-curve: var(--vds-ease, var(--vds-curve, cubic-bezier(0.4, 0, 0.2, 1)));
                --vds-speed-fast: var(--vds-speed-fast, var(--vds-motion-fast, 200ms));
                --vds-text-soft: var(--vds-text-soft, var(--vds-color-text-secondary, #6e6e73));
                --vds-text-strong: var(--vds-text-strong, var(--vds-color-text-primary, #1d1d1f));
                --vds-glass-bg: var(--vds-glass-bg, var(--vds-color-surface-glass, rgba(255, 255, 255, 0.72)));
                --vds-glass-border: var(--vds-glass-border, var(--vds-color-border, rgba(0, 0, 0, 0.08)));
                --vds-focus-ring: var(--vds-focus-ring, var(--vds-color-accent, #0071e3));
                --vds-icon-bg: var(--vds-icon-bg, #0f172a);
                --vds-icon-fg: var(--vds-icon-fg, #ffffff);
                --slide-gap: var(--f4p-slide-gap, 20px);
                --slides-visible: var(--f4p-slides-visible, 1);
                display: block;
                width: 100%;
                padding: 0;
                overflow: hidden;
                content-visibility: auto;
                contain-intrinsic-size: auto 420px;
            }

            @media (min-width: 768px) {
                :host {
                    --slide-gap: 24px;
                    --slides-visible: 2;
                }
            }

            @media (min-width: 1024px) {
                :host { --slides-visible: 3; }
            }

            @media (min-width: 1280px) {
                :host { --slides-visible: 4; }
            }

            .container {
                width: ${hideHeader ? '100%' : '90%'};
                max-width: ${hideHeader ? 'none' : '1200px'};
                margin: 0 auto;
                position: relative;
            }

            .slider-header {
                display: ${hideHeader ? 'none' : 'flex'} !important;
                flex-direction: row !important;
                justify-content: space-between !important;
                align-items: flex-end !important;
                width: 100%;
                box-sizing: border-box;
                padding: 0 0 clamp(6px, 1.2vw, 10px) 0;
                gap: 20px;
            }

            .branding {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
            }

            .eyebrow {
                color: var(--vds-text-soft);
                font-size: 11px;
                font-weight: 800;
                text-transform: uppercase;
                letter-spacing: 2px;
                margin-bottom: 4px;
                display: block;
            }

            .title {
                font-size: clamp(2.4rem, 6vw, 3.5rem);
                font-weight: 800;
                margin: 0;
                line-height: 0.9;
                letter-spacing: -2px;
                color: var(--vds-text-strong);
                text-wrap: balance;
            }

            .btn-gallery {
                display: inline-flex !important;
                align-items: center !important;
                gap: 12px;
                padding: 8px 8px 8px 18px;
                background: var(--vds-glass-bg);
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
                border: 1px solid var(--vds-glass-border);
                border-radius: 999px;
                color: var(--vds-text-strong);
                cursor: pointer;
                transition:
                    transform var(--vds-speed-fast) var(--vds-curve),
                    box-shadow var(--vds-speed-fast) var(--vds-curve),
                    border-color var(--vds-speed-fast) var(--vds-curve),
                    background-color var(--vds-speed-fast) var(--vds-curve);
                height: fit-content;
                margin-bottom: 0;
                box-shadow: 0 6px 18px rgba(0, 0, 0, 0.06);
            }

            .btn-gallery:hover {
                transform: translateY(-2px);
                box-shadow: 0 10px 24px rgba(0, 0, 0, 0.10);
            }

            .btn-gallery:focus-visible {
                outline: 3px solid var(--vds-focus-ring);
                outline-offset: 3px;
            }

            .icon-box {
                width: 32px;
                height: 32px;
                background: var(--vds-icon-bg);
                color: var(--vds-icon-fg);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }

            .track-container {
                width: 100%;
                container-type: inline-size;
                overflow: hidden;
                display: block;
                padding: 4px 0 0 0;
                cursor: grab;
                user-select: none;
                -webkit-user-select: none;
                -webkit-user-drag: none;
                overscroll-behavior-x: contain;
                overscroll-behavior-y: auto;
                touch-action: pan-y pinch-zoom;
            }

            .track-container.dragging {
                cursor: grabbing;
            }

            .track-container.dragging,
            .track-container.dragging * {
                user-select: none !important;
                -webkit-user-select: none !important;
                -webkit-user-drag: none !important;
            }

            .track {
                display: flex;
                gap: var(--slide-gap);
                padding: 0;
                align-items: stretch;
                width: max-content;
            }

            vds-post-card {
                flex: 0 0 auto !important;
                width: calc((100cqw - (var(--slides-visible) - 1) * var(--slide-gap)) / var(--slides-visible)) !important;
                height: auto;
                align-self: stretch;
                display: block;
                background: transparent;
                border: 0;
                border-radius: 0;
                box-shadow: none;
                overflow: visible;
                cursor: pointer;
            }

            @media (max-width: 767px) {
                .slider-header {
                    padding-bottom: 8px;
                    align-items: center !important;
                }
                .container { width: 90%; }
                .btn-text { display: none; }
            }
        `);

        this.shadowRoot.innerHTML = `
            <div class="container">
                <header class="slider-header">
                    <div class="branding">
                        <span class="eyebrow">${eyebrow}</span>
                        <h2 class="title">${title}</h2>
                    </div>
                    <button class="btn-gallery" id="open-gallery" type="button" aria-label="${t.galleryBtnLabel}">
                        <span class="btn-text">${t.galleryBtnText}</span>
                        <div class="icon-box" aria-hidden="true">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                                <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                                <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                                <rect x="14" y="14" width="7" height="7" rx="1"></rect>
                                <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                            </svg>
                        </div>
                    </button>
                </header>
                <div class="track-container vds-gpu" id="main-track-container">
                    <div class="track" id="main-track"></div>
                </div>
            </div>
        `;

        this.populate(this._sliderPosts);
        this._initLogic();
        this._setInitialLoopPosition();
        this._startAutoplay();
    }

    populate(posts) {
        const track = this.shadowRoot.getElementById('main-track');
        if (!track || !posts.length) return;

        track.innerHTML = '';

        const categoryLabel = (post) => {
            if (post.category) return post.category;
            if (post.categoryId === 'external') return 'Events External';
            if (post.categoryId === 'events') return 'Events';
            return 'News';
        };

        const copies = posts.length > 1 ? 3 : 1;

        for (let copy = 0; copy < copies; copy++) {
            posts.forEach((postData, index) => {
                const card = document.createElement('vds-post-card');
                card.data = { ...postData, category: categoryLabel(postData) };
                card.setAttribute('data-idx', index);
                card.setAttribute('data-copy', copy);
                card.setAttribute('draggable', 'false');
                card.setAttribute('tabindex', '0');

                card.addEventListener('click', (e) => {
                    if (this._suppressNextCardClick) {
                        this._suppressNextCardClick = false;
                        return;
                    }
                    if (this._didDrag) return;
                    e.stopPropagation();
                    this._openModal(postData);
                });

                card.addEventListener('keydown', (e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    this._openModal(postData);
                });

                track.appendChild(card);
            });
        }
    }

    _initLogic() {
        const container = this.shadowRoot.getElementById('main-track-container');
        const track = this.shadowRoot.getElementById('main-track');
        const galleryBtn = this.shadowRoot.getElementById('open-gallery');

        if (!container || !track || !galleryBtn) return;

        galleryBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this._openGalleryModal();
        });

        container.addEventListener('pointerdown', (e) => {
            if (e.pointerType !== 'mouse' || e.button !== 0) return;

            this._stopAutoplay();
            this._stopScrollAnimation();

            this._isDown = true;
            this._didDrag = false;
            this._pointerId = e.pointerId;
            this._pointerType = 'mouse';
            this._startX = e.clientX;
            this._startY = e.clientY;
            this._scrollLeft = container.scrollLeft;
            this._pointerDownPostData = this._getPostDataFromEvent(e);

            container.classList.add('dragging');

            try {
                container.setPointerCapture?.(e.pointerId);
            } catch (_) {}
        }, { passive: true });

        container.addEventListener('pointermove', (e) => {
            if (!this._isDown) return;
            if (this._pointerType !== 'mouse') return;
            if (this._pointerId !== null && e.pointerId !== this._pointerId) return;

            const deltaX = e.clientX - this._startX;
            const deltaY = e.clientY - this._startY;

            if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
                this._didDrag = true;
            }

            e.preventDefault();
            container.scrollLeft = this._scrollLeft - (deltaX * 1.6);
            this._normalizeLoopScroll(container);
        }, { passive: false });

        container.addEventListener('touchstart', (e) => {
            if (!e.touches || e.touches.length !== 1) return;

            const touch = e.touches[0];

            this._stopAutoplay();
            this._stopScrollAnimation();

            this._touchActive = true;
            this._touchAxisLock = null;
            this._didDrag = false;

            this._touchStartX = touch.clientX;
            this._touchStartY = touch.clientY;
            this._touchScrollLeft = container.scrollLeft;
            this._touchLastX = touch.clientX;
            this._touchLastTime = performance.now();
            this._touchVelocityX = 0;
            this._touchTotalDeltaX = 0;
        }, { passive: true });

        container.addEventListener('touchmove', (e) => {
            if (!this._touchActive) return;
            if (!e.touches || e.touches.length !== 1) return;

            const touch = e.touches[0];
            const deltaX = touch.clientX - this._touchStartX;
            const deltaY = touch.clientY - this._touchStartY;
            const absX = Math.abs(deltaX);
            const absY = Math.abs(deltaY);

            if (!this._touchAxisLock) {
                if (absX < 6 && absY < 6) return;
                this._touchAxisLock = absX >= absY ? 'x' : 'y';
            }

            if (this._touchAxisLock !== 'x') return;

            e.preventDefault();

            this._didDrag = true;
            this._touchTotalDeltaX = deltaX;
            container.scrollLeft = this._touchScrollLeft - deltaX;
            this._normalizeLoopScroll(container);

            const now = performance.now();
            const dt = Math.max(1, now - this._touchLastTime);
            this._touchVelocityX = (touch.clientX - this._touchLastX) / dt;
            this._touchLastX = touch.clientX;
            this._touchLastTime = now;
        }, { passive: false });

        container.addEventListener('touchend', () => {
            this._handleTouchEnd();
        }, { passive: true });

        container.addEventListener('touchcancel', () => {
            this._handleTouchEnd();
        }, { passive: true });

        container.addEventListener('mouseenter', () => {
            this._isHovering = true;
            this._stopAutoplay();
        });

        container.addEventListener('mouseleave', () => {
            this._isHovering = false;
            if (!this._isDown && !this._touchActive) this._startAutoplay();
        });

        container.addEventListener('wheel', (e) => {
            const hasScrollableTrack = track.scrollWidth > container.clientWidth;
            if (!hasScrollableTrack) return;

            const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            e.preventDefault();
            e.stopPropagation();

            container.scrollLeft += delta;
            this._normalizeLoopScroll(container);
        }, { passive: false });

        container.addEventListener('click', (e) => {
            if (this._didDrag) {
                e.preventDefault();
                e.stopPropagation();
                this._didDrag = false;
            }
        }, true);

        container.addEventListener('dragstart', (e) => e.preventDefault());

        window.removeEventListener('pointerup', this._boundWindowPointerUp);
        window.removeEventListener('pointercancel', this._boundWindowPointerCancel);
        window.removeEventListener('resize', this._boundWindowResize);

        window.addEventListener('pointerup', this._boundWindowPointerUp);
        window.addEventListener('pointercancel', this._boundWindowPointerCancel);
        window.addEventListener('resize', this._boundWindowResize);
    }

    _handlePointerEnd(e) {
        const container = this.shadowRoot?.getElementById('main-track-container');
        if (!container || !this._isDown) return;
        if (e?.pointerId != null && this._pointerId != null && e.pointerId !== this._pointerId) return;

        const postToOpen = !this._didDrag ? this._pointerDownPostData : null;

        try {
            if (this._pointerId != null && container.hasPointerCapture?.(this._pointerId)) {
                container.releasePointerCapture(this._pointerId);
            }
        } catch (_) {}

        this._isDown = false;
        this._pointerId = null;
        this._pointerType = 'mouse';
        this._pointerDownPostData = null;
        container.classList.remove('dragging');

        this._snapToNearestCard(container);

        if (postToOpen) {
            this._suppressNextCardClick = true;
            this._openModal(postToOpen);

            setTimeout(() => {
                this._suppressNextCardClick = false;
            }, 220);
        }

        if (!this._isHovering) {
            setTimeout(() => this._startAutoplay(), 260);
        }

        setTimeout(() => {
            this._didDrag = false;
        }, 180);
    }


    _getPostDataFromEvent(event) {
        const path = event?.composedPath?.() || [];
        let card = path.find((node) => node?.tagName?.toLowerCase?.() === 'vds-post-card');

        if (!card) {
            let node = event?.target;
            while (node) {
                if (node?.tagName?.toLowerCase?.() === 'vds-post-card') {
                    card = node;
                    break;
                }
                const root = node.getRootNode?.();
                node = root?.host || node.parentElement;
            }
        }

        if (!card) return null;

        const idx = Number.parseInt(card.getAttribute('data-idx') || '-1', 10);
        if (Number.isInteger(idx) && idx >= 0 && idx < this._sliderPosts.length) {
            return this._sliderPosts[idx];
        }

        return card.data || null;
    }

    _handleTouchEnd() {
        const container = this.shadowRoot?.getElementById('main-track-container');
        if (!container || !this._touchActive) return;

        const step = this._getCardStep();
        const absDelta = Math.abs(this._touchTotalDeltaX);
        const absVelocity = Math.abs(this._touchVelocityX);
        const strongSwipe = absDelta > Math.max(26, step * 0.12) || absVelocity > 0.35;

        if (this._touchAxisLock === 'x') {
            if (strongSwipe) {
                const direction = this._touchTotalDeltaX < 0 ? 1 : -1;
                this._snapToDirectionalCard(container, direction);
            } else {
                this._snapToNearestCard(container);
            }
        }

        this._touchActive = false;
        this._touchAxisLock = null;
        this._touchVelocityX = 0;
        this._touchTotalDeltaX = 0;

        if (!this._isHovering) {
            setTimeout(() => this._startAutoplay(), 260);
        }

        setTimeout(() => {
            this._didDrag = false;
        }, 180);
    }

    _getAutoplayEnabled() {
        const value = this.getAttribute('autoplay');
        if (value === 'false' || value === '0' || value === 'off') return false;
        return true;
    }

    _getAutoplayDelay() {
        const value = parseInt(this.getAttribute('autoplay-ms') || '3000', 10);
        return Number.isFinite(value) ? Math.max(800, value) : 3000;
    }

    _getAutoplayStepCount() {
        const value = parseInt(this.getAttribute('autoplay-step') || '1', 10);
        return Number.isFinite(value) ? Math.max(1, value) : 1;
    }

    _getSlidesVisible() {
        const attr = parseInt(this.getAttribute('visible') || '0', 10);
        if (Number.isFinite(attr) && attr > 0) {
            const w = window.innerWidth || 1280;
            if (w >= 1280) return Math.min(attr, 4);
            if (w >= 1024) return Math.min(attr, 3);
            if (w >= 768) return Math.min(attr, 2);
            return 1;
        }
        const w = window.innerWidth || 1280;
        if (w >= 1280) return 4;
        if (w >= 1024) return 3;
        if (w >= 768) return 2;
        return 1;
    }

    _getGap() {
        return window.innerWidth >= 768 ? 24 : 20;
    }

    _estimateCardStep() {
        const container = this.shadowRoot?.getElementById('main-track-container');
        const visible = this._getSlidesVisible();
        const gap = this._getGap();
        if (container && container.clientWidth > 0) {
            const cardW = (container.clientWidth - (visible - 1) * gap) / visible;
            return cardW + gap;
        }
        const vw = window.innerWidth || 1280;
        const containerW = vw <= 768 ? vw * 0.9 : vw;
        const cardW = (containerW - (visible - 1) * gap) / visible;
        return cardW + gap;
    }

    _cacheCardStep() {
        const track = this.shadowRoot?.getElementById('main-track');
        const firstCard = track?.querySelector('vds-post-card');
        if (!firstCard) return;
        const step = firstCard.offsetWidth + this._getGap();
        if (step > 0) this._cachedCardStep = step;
    }

    _getCardStep() {
        if (this._cachedCardStep > 0) return this._cachedCardStep;
        return this._estimateCardStep();
    }

    _getLoopBlockWidth() {
        if (!this._sliderPosts?.length) return 0;
        return this._getCardStep() * this._sliderPosts.length;
    }

    _setInitialLoopPosition() {
        requestAnimationFrame(() => {
            this._cacheCardStep();
            const blockWidth = this._getLoopBlockWidth();
            const container = this.shadowRoot?.getElementById('main-track-container');
            if (!container) return;

            if (this._sliderPosts.length > 1) {
                container.scrollLeft = blockWidth;
            } else {
                container.scrollLeft = 0;
            }
        });
    }

    _normalizeLoopScroll(container) {
        if (!container || this._sliderPosts.length <= 1) return;

        const blockWidth = this._getLoopBlockWidth();
        if (!blockWidth) return;

        while (container.scrollLeft < blockWidth * 0.5) {
            container.scrollLeft += blockWidth;
        }

        while (container.scrollLeft > blockWidth * 1.5) {
            container.scrollLeft -= blockWidth;
        }
    }

    _getLocalScrollLeft(container) {
        const blockWidth = this._getLoopBlockWidth();
        if (!blockWidth) return 0;

        let local = container.scrollLeft - blockWidth;
        while (local < 0) local += blockWidth;
        while (local >= blockWidth) local -= blockWidth;
        return local;
    }

    _snapToNearestCard(container) {
        if (!container || this._sliderPosts.length <= 1) return;

        const step = this._getCardStep();
        const blockWidth = this._getLoopBlockWidth();
        const local = this._getLocalScrollLeft(container);
        const targetLocal = Math.round(local / step) * step;
        const target = blockWidth + targetLocal;

        this._animateTo(container, target, 220);
    }

    _snapToDirectionalCard(container, direction) {
        if (!container || this._sliderPosts.length <= 1) return;

        const step = this._getCardStep();
        const blockWidth = this._getLoopBlockWidth();
        const local = this._getLocalScrollLeft(container);
        const currentIndex = local / step;

        let targetIndex;
        if (direction > 0) {
            targetIndex = Math.floor(currentIndex) + 1;
        } else {
            targetIndex = Math.ceil(currentIndex) - 1;
        }

        const maxIndex = this._sliderPosts.length - 1;
        while (targetIndex < 0) targetIndex += this._sliderPosts.length;
        while (targetIndex > maxIndex) targetIndex -= this._sliderPosts.length;

        const target = blockWidth + (targetIndex * step);
        this._animateTo(container, target, 220);
    }

    _advanceByCards(count = 1) {
        const container = this.shadowRoot?.getElementById('main-track-container');
        if (!container || this._sliderPosts.length <= 1) return;
        if (this._isDown || this._touchActive || this._isHovering || this._animFrame) return;

        const step = this._getCardStep();
        const blockWidth = this._getLoopBlockWidth();
        const local = this._getLocalScrollLeft(container);
        const currentIndex = Math.round(local / step);
        let nextIndex = currentIndex + Math.max(1, count);

        while (nextIndex >= this._sliderPosts.length) nextIndex -= this._sliderPosts.length;

        const target = blockWidth + (nextIndex * step);
        this._animateTo(container, target, 360);
    }

    _animateTo(container, target, duration = 260) {
        this._stopScrollAnimation();

        const startLeft = container.scrollLeft;
        const startTime = performance.now();

        const easeInOutCubic = (t) => (
            t < 0.5
                ? 4 * t * t * t
                : 1 - Math.pow(-2 * t + 2, 3) / 2
        );

        const tick = (now) => {
            const progress = Math.min(1, (now - startTime) / duration);
            const eased = easeInOutCubic(progress);

            container.scrollLeft = startLeft + ((target - startLeft) * eased);
            this._normalizeLoopScroll(container);

            if (progress < 1) {
                this._animFrame = requestAnimationFrame(tick);
            } else {
                this._animFrame = null;
                this._normalizeLoopScroll(container);
            }
        };

        this._animFrame = requestAnimationFrame(tick);
    }

    _stopScrollAnimation() {
        if (this._animFrame) {
            cancelAnimationFrame(this._animFrame);
            this._animFrame = null;
        }
    }

    _handleResize() {
        this._cachedCardStep = 0;
        const container = this.shadowRoot?.getElementById('main-track-container');
        if (!container) return;
        this._normalizeLoopScroll(container);
    }

    _startAutoplay() {
        this._stopAutoplay();

        if (!this._getAutoplayEnabled()) return;
        if (this._sliderPosts.length <= 1) return;

        const delay = this._getAutoplayDelay();
        const stepCount = this._getAutoplayStepCount();

        this._autoplayInterval = setInterval(() => {
            this._advanceByCards(stepCount);
        }, delay);
    }

    _stopAutoplay() {
        if (this._autoplayInterval) {
            clearInterval(this._autoplayInterval);
            this._autoplayInterval = null;
        }
    }

    async _mountModal(payload) {
        try {
            await ensurePostModal();
            await customElements.whenDefined('vds-post-modal');
            document.querySelector('vds-post-modal')?.remove();

            const modal = document.createElement('vds-post-modal');
            document.body.appendChild(modal);

            requestAnimationFrame(() => {
                if (typeof modal.open === 'function') modal.open(payload);
            });
        } catch (err) {
            console.error('[vds-posts-slider] Failed to open post modal:', err);
        }
    }

    _openModal(data) {
        if (!data) return;
        this._mountModal({ ...data, viewType: 'post' });
    }

    async _openGalleryModal() {
        if (!this._externalPosts) {
            this._posts = await getPosts(true);
        }
        this._posts = sortPostsByRecency(this._posts);
        this._sliderPosts = this._posts.slice(0, SLIDER_POST_LIMIT);
        if (!this._posts?.length) return;
        this._mountModal({ posts: this._posts, viewType: 'gallery' });
    }
}

if (!customElements.get('vds-posts-slider')) {
    customElements.define('vds-posts-slider', VdsPostsSlider);
}
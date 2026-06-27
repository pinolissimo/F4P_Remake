import { VDSElement } from "../../../core/editorial/VDSElement.js";
import { VDSLanguageManager } from "../../../core/data/VDSLanguageManager.js";
import { getPosts, getPostById, getCategories } from "../../../core/data/VDSDataService.js";
import { injectPostPdfButton } from "../../../core/services/post-pdf-enhancer.js";
import { injectBulkPdfZipButton, buildBulkZipFileName } from "../../../core/services/post-pdf-bulk-export.js";

const DICT = {
    en: {
        archive: "Archive",
        archivePost: "Post Archive",
        galleryIntro: "Select an article to view the complete details.",
        searchLabel: "Search posts in the archive",
        searchPlaceholder: "Search posts...",
        allCategories: "All categories",
        categoryFilterLabel: "Filter by category",
        noPosts: "No posts found.",
        closeModal: "Close modal",
        pdfTitle: "Download post as PDF",
        bulkPdfLabel: "Download PDF ZIP",
        bulkPdfTitle: "Download all published news as PDF ZIP",
        bulkPdfGenerating: "Generating...",
        bulkPdfPackaging: "Creating ZIP…",
        bulkPdfComplete: "Download started",
        printLabel: "Print",
        printTitle: "Print article",
        openArticle: "Open article"
    },
    es: {
        archive: "Archivo",
        archivePost: "Archivo de Posts",
        galleryIntro: "Selecciona un contenido para abrir el detalle completo.",
        searchLabel: "Buscar posts en el archivo",
        searchPlaceholder: "Buscar posts...",
        allCategories: "Todas las categorías",
        categoryFilterLabel: "Filtrar por categoría",
        noPosts: "No se encontraron posts.",
        closeModal: "Cerrar modal",
        pdfTitle: "Descargar post en PDF",
        bulkPdfLabel: "Descargar ZIP PDF",
        bulkPdfTitle: "Descargar todas las noticias publicadas en ZIP PDF",
        bulkPdfGenerating: "Generando...",
        bulkPdfPackaging: "Creando ZIP…",
        bulkPdfComplete: "Download avviato",
        printLabel: "Imprimir",
        printTitle: "Imprimir artículo",
        openArticle: "Abrir el contenido"
    },
    it: {
        archive: "Archivio",
        archivePost: "Archivio Post",
        galleryIntro: "Seleziona un contenuto per aprire il dettaglio completo.",
        searchLabel: "Cerca un post nell'archivio",
        searchPlaceholder: "Cerca un post",
        allCategories: "Tutte le categorie",
        categoryFilterLabel: "Filtra per categoria",
        noPosts: "Nessun post trovato.",
        closeModal: "Chiudi modale",
        pdfTitle: "Scarica il post in PDF",
        bulkPdfLabel: "Scarica ZIP PDF",
        bulkPdfTitle: "Scarica tutte le news pubblicate in ZIP PDF",
        bulkPdfGenerating: "Generazione...",
        bulkPdfPackaging: "Creazione ZIP…",
        bulkPdfComplete: "Download avviato",
        printLabel: "Stampa",
        printTitle: "Stampa articolo",
        openArticle: "Apri il contenuto"
    }
};

export class VdsPostModal extends VDSElement {
    static _scrollLockCount = 0;
    static _savedScrollY = 0;
    static _savedHtmlOverflow = '';
    static _savedBodyOverflow = '';
    static _savedBodyPosition = '';
    static _savedBodyTop = '';
    static _savedBodyWidth = '';

    constructor() {
        super();
        this._currentData = null;
        this._lastFocusedElement = null;
        this._galleryState = null;
        this._handleKeydown = this._handleKeydown.bind(this);
        this._scrollLocked = false;
    }

    _lockBodyScroll() {
        if (this._scrollLocked) return;

        if (VdsPostModal._scrollLockCount === 0) {
            const html = document.documentElement;
            const body = document.body;

            VdsPostModal._savedScrollY = window.scrollY || html.scrollTop || 0;
            VdsPostModal._savedHtmlOverflow = html.style.overflow;
            VdsPostModal._savedBodyOverflow = body.style.overflow;
            VdsPostModal._savedBodyPosition = body.style.position;
            VdsPostModal._savedBodyTop = body.style.top;
            VdsPostModal._savedBodyWidth = body.style.width;

            html.style.overflow = 'hidden';
            body.style.overflow = 'hidden';
            body.style.position = 'fixed';
            body.style.top = `-${VdsPostModal._savedScrollY}px`;
            body.style.width = '100%';
        }

        this._scrollLocked = true;
        VdsPostModal._scrollLockCount += 1;
    }

    _unlockBodyScroll() {
        if (!this._scrollLocked) return;

        this._scrollLocked = false;
        if (VdsPostModal._scrollLockCount <= 0) return;

        VdsPostModal._scrollLockCount -= 1;
        if (VdsPostModal._scrollLockCount > 0) return;

        const html = document.documentElement;
        const body = document.body;
        const scrollY = VdsPostModal._savedScrollY;

        html.style.overflow = VdsPostModal._savedHtmlOverflow;
        body.style.overflow = VdsPostModal._savedBodyOverflow;
        body.style.position = VdsPostModal._savedBodyPosition;
        body.style.top = VdsPostModal._savedBodyTop;
        body.style.width = VdsPostModal._savedBodyWidth;

        window.scrollTo(0, scrollY);
    }

    connectedCallback() {
        super.connectedCallback();
        this._langChangedHandler = async () => {
            if (!this._currentData) return;
            const isGallery = this._currentData.viewType === 'gallery';
            try {
                if (isGallery) {
                    const [posts, categories] = await Promise.all([getPosts(), getCategories()]);
                    this._currentData.posts = posts;
                    this._currentData.categories = categories;
                    if (this._galleryState) {
                        this._galleryState.posts = posts;
                        this._galleryState.categories = categories;
                    }
                } else {
                    const postId = this._currentData.id;
                    if (postId) {
                        const updatedPost = await getPostById(postId);
                        if (updatedPost) {
                            this._currentData = {
                                ...updatedPost,
                                viewType: 'post',
                                _fromGallery: this._currentData._fromGallery
                            };
                        }
                    }
                }
                this.render();
            } catch (err) {
                console.error('Error updating modal language:', err);
            }
        };
        window.addEventListener('vds-lang-changed', this._langChangedHandler);
    }

    disconnectedCallback() {
        window.removeEventListener('vds-lang-changed', this._langChangedHandler);
        document.removeEventListener('keydown', this._handleKeydown);
        this._unlockBodyScroll();
        if (super.disconnectedCallback) super.disconnectedCallback();
    }

    open(data) {
        this._lastFocusedElement = document.activeElement;
        this._currentData = data;

        if (data?.viewType === 'gallery') {
            this._galleryState = {
                ...data,
                query: data?.query || '',
                categoryId: data?.categoryId || ''
            };
            this._loadGalleryCategories();
        } else {
            this._galleryState = null;
        }

        this.render();
        document.addEventListener('keydown', this._handleKeydown);
        this._lockBodyScroll();

        requestAnimationFrame(() => {
            const firstFocusable = this._getFocusableElements()[0];
            if (firstFocusable) firstFocusable.focus();
        });
    }

    close() {
        const overlay = this.shadowRoot?.querySelector('.modal-overlay');

        const finalizeClose = () => {
            document.removeEventListener('keydown', this._handleKeydown);
            this._unlockBodyScroll();

            if (this._lastFocusedElement && typeof this._lastFocusedElement.focus === 'function') {
                this._lastFocusedElement.focus();
            }

            this.remove();
        };

        if (overlay) {
            overlay.classList.add('closing');
            setTimeout(finalizeClose, 220);
        } else {
            finalizeClose();
        }
    }

    _handleKeydown(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            this._handleCloseAction();
            return;
        }

        if (e.key === 'Tab') {
            this._trapFocus(e);
        }
    }

    _handleCloseAction() {
        const isPostInsideGallery =
            this._currentData?.viewType === 'post' &&
            !!this._galleryState;

        if (isPostInsideGallery) {
            this._currentData = { ...this._galleryState };
            this.render();

            requestAnimationFrame(() => {
                const firstFocusable = this._getFocusableElements()[0];
                if (firstFocusable) firstFocusable.focus();
            });

            return;
        }

        this.close();
    }

    _openPostFromGallery(post) {
        this._currentData = {
            ...post,
            viewType: 'post',
            _fromGallery: true
        };

        this.render();

        requestAnimationFrame(() => {
            const firstFocusable = this._getFocusableElements()[0];
            if (firstFocusable) firstFocusable.focus();
        });
    }

    _trapFocus(e) {
        const focusable = this._getFocusableElements();
        if (!focusable.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = this.shadowRoot.activeElement || document.activeElement;

        if (e.shiftKey) {
            if (active === first || !this.shadowRoot.contains(active)) {
                e.preventDefault();
                last.focus();
            }
        } else {
            if (active === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }

    _getFocusableElements() {
        if (!this.shadowRoot) return [];

        const selectors = [
            'button:not([disabled])',
            'a[href]',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])'
        ];

        return Array.from(this.shadowRoot.querySelectorAll(selectors.join(',')))
            .filter((el) => !el.hasAttribute('hidden') && el.offsetParent !== null);
    }

    _asset(path) {
        const clean = String(path || '').replace(/^\/+/, '');
        return new URL(clean, document.baseURI).href;
    }

    _resolveImage(data) {
        if (data?.image) {
            return data.image.startsWith('http') ? data.image : this._asset(data.image);
        }

        if (data?.id) {
            return this._asset(`assets/images/posts/${data.id}.webp`);
        }

        return this._asset('assets/images/newposter.webp');
    }

    _getPostForPdf() {
        const data = this._currentData;
        if (!data || data.viewType === 'gallery') return null;

        return {
            ...data,
            image: this._resolveImage(data),
            content: this._stripFeaturedImageFromContent(data.content || data.excerpt || '', data)
        };
    }

    _createPrintIconSvg() {
        return `
            <svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 9V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v5"></path>
                <rect x="6" y="13" width="12" height="8" rx="1"></rect>
                <path d="M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                <path d="M6 9h12"></path>
            </svg>
        `.trim();
    }

    _absolutizeContentUrls(html) {
        if (!html || typeof html !== 'string') return '';

        const parser = new DOMParser();
        const doc = parser.parseFromString(`<div class="vds-content-root">${html}</div>`, 'text/html');
        const root = doc.querySelector('.vds-content-root');
        if (!root) return html;

        root.querySelectorAll('[src]').forEach((el) => {
            const src = el.getAttribute('src') || '';
            if (src && !/^(?:https?:|data:|blob:)/i.test(src)) {
                el.setAttribute('src', this._asset(src));
            }
        });

        root.querySelectorAll('a[href]').forEach((el) => {
            const href = el.getAttribute('href') || '';
            if (href && !/^(?:https?:|mailto:|tel:|#)/i.test(href)) {
                el.setAttribute('href', this._asset(href));
            }
        });

        return root.innerHTML;
    }

    _buildPrintDocumentHtml() {
        const post = this._getPostForPdf();
        if (!post) return '';

        const title = post.title || 'Article';
        const category = post.category || 'VDS';
        const image = post.image || this._resolveImage(post);
        const content = this._absolutizeContentUrls(
            this._normalizeContentHtml(
                this._stripFeaturedImageFromContent(post.content || post.excerpt || '', post)
            )
        );

        return `<!DOCTYPE html>
<html lang="${VDSLanguageManager.getLanguage() || 'en'}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <style>
        *, *::before, *::after { box-sizing: border-box; }
        body {
            margin: 0;
            padding: 24px 32px 40px;
            background: #ffffff;
            color: #1d1d1f;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            font-size: 12pt;
            line-height: 1.6;
        }
        .vds-print-article { max-width: 780px; margin: 0 auto; }
        .vds-print-category {
            display: block;
            margin: 0 0 10px;
            font-size: 9pt;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.08em;
            color: #6e6e73;
        }
        .vds-print-title {
            margin: 0 0 22px;
            font-size: 24pt;
            line-height: 1.15;
            font-weight: 800;
            color: #000000;
        }
        .vds-print-hero {
            display: block;
            width: 100%;
            max-height: 420px;
            object-fit: cover;
            margin: 0 0 24px;
        }
        .vds-print-content {
            font-size: 11pt;
            line-height: 1.75;
            color: #1d1d1f;
        }
        .vds-print-content h2,
        .vds-print-content h3,
        .vds-print-content h4 { color: #000000; margin: 1.4em 0 0.6em; }
        .vds-print-content p { margin: 0 0 1em; }
        .vds-print-content img,
        .vds-print-content video,
        .vds-print-content iframe { max-width: 100%; height: auto; }
        .vds-print-content a { color: #000000; text-decoration: underline; }
        .vds-print-content ul,
        .vds-print-content ol { padding-left: 1.35em; }
        @media print {
            body { padding: 0; }
            .vds-print-hero { page-break-inside: avoid; }
            .vds-print-content img { page-break-inside: avoid; }
        }
    </style>
</head>
<body>
    <article class="vds-print-article">
        <img class="vds-print-hero" src="${image}" alt="">
        <span class="vds-print-category">${category}</span>
        <h1 class="vds-print-title">${title}</h1>
        <div class="vds-print-content">${content}</div>
    </article>
</body>
</html>`;
    }

    _waitForPrintImages(doc, callback) {
        const images = Array.from(doc?.images || []);
        if (!images.length) {
            callback();
            return;
        }

        let pending = images.length;
        const done = () => {
            pending -= 1;
            if (pending <= 0) callback();
        };

        images.forEach((img) => {
            if (img.complete) {
                done();
            } else {
                img.addEventListener('load', done, { once: true });
                img.addEventListener('error', done, { once: true });
            }
        });

        setTimeout(callback, 4000);
    }

    _printPost() {
        if (!this.shadowRoot || this._currentData?.viewType === 'gallery') return;

        const html = this._buildPrintDocumentHtml();
        if (!html) return;

        const iframe = document.createElement('iframe');
        iframe.setAttribute('aria-hidden', 'true');
        iframe.setAttribute('tabindex', '-1');
        iframe.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden;';
        document.body.appendChild(iframe);

        const printWindow = iframe.contentWindow;
        const doc = printWindow?.document;
        if (!doc) {
            iframe.remove();
            return;
        }

        doc.open();
        doc.write(html);
        doc.close();

        const cleanup = () => {
            iframe.remove();
        };

        const triggerPrint = () => {
            if (!printWindow) {
                cleanup();
                return;
            }

            printWindow.focus();
            printWindow.addEventListener('afterprint', cleanup, { once: true });
            printWindow.print();
            setTimeout(cleanup, 60000);
        };

        this._waitForPrintImages(doc, triggerPrint);
    }

    _injectPostPrintButton(toolbarActions, t) {
        if (!toolbarActions) return;

        let button = toolbarActions.querySelector('.post-print-download');
        if (!button) {
            button = document.createElement('button');
            button.type = 'button';
            button.className = 'post-print-download';
            button.innerHTML = `${this._createPrintIconSvg()}<span>${t.printLabel}</span>`;

            const pdfButton = toolbarActions.querySelector('.post-pdf-download');
            if (pdfButton) {
                pdfButton.insertAdjacentElement('afterend', button);
            } else {
                toolbarActions.appendChild(button);
            }
        }

        button.setAttribute('aria-label', t.printTitle);
        button.setAttribute('title', t.printTitle);
        button.querySelector('span')?.replaceChildren(document.createTextNode(t.printLabel));

        if (button.dataset.printBound === 'true') return;

        button.dataset.printBound = 'true';
        button.addEventListener('click', () => this._printPost());
    }

    _imageBasename(url) {
        if (!url) return '';
        return String(url).split('?')[0].split('#')[0].split('/').pop().toLowerCase();
    }

    _collectFeaturedImageRefs(data) {
        const refs = new Set();
        const candidates = [];

        if (data?.image) candidates.push(data.image);
        if (data?.imageWebp) candidates.push(data.imageWebp);
        if (data?.id) candidates.push(`assets/images/posts/${data.id}.webp`);

        for (const candidate of candidates) {
            if (!candidate) continue;

            refs.add(String(candidate).replace(/^\/+/, '').split('?')[0].toLowerCase());

            const base = this._imageBasename(candidate);
            if (base) refs.add(base);

            try {
                const abs = /^https?:/i.test(candidate) ? candidate : this._asset(candidate);
                const pathname = new URL(abs, document.baseURI).pathname.replace(/^\//, '').toLowerCase();
                refs.add(pathname);
                const leaf = pathname.split('/').pop();
                if (leaf) refs.add(leaf);
            } catch (_) {}
        }

        return refs;
    }

    _srcMatchesFeatured(src, refs) {
        if (!src || !refs.size) return false;

        const normalized = String(src).replace(/^\/+/, '').split('?')[0].toLowerCase();
        if (refs.has(normalized)) return true;

        const base = this._imageBasename(src);
        if (base && refs.has(base)) return true;

        try {
            const abs = /^(?:https?:|data:|blob:)/i.test(src) ? src : this._asset(src);
            const pathname = new URL(abs, document.baseURI).pathname.replace(/^\//, '').toLowerCase();
            if (refs.has(pathname)) return true;
            const leaf = pathname.split('/').pop();
            if (leaf && refs.has(leaf)) return true;
        } catch (_) {}

        return false;
    }

    _pruneEmptyWrappers(node) {
        const removable = new Set(['DIV', 'SPAN', 'FIGURE', 'P']);
        let current = node;

        while (current?.parentElement) {
            const parent = current.parentElement;
            if (parent.classList?.contains('vds-content-root')) break;
            if (!removable.has(parent.tagName)) break;

            const text = (parent.textContent || '').replace(/\s+/g, '');
            const media = parent.querySelector('img, video, iframe, svg, table');
            if (!text && !media && parent.children.length === 0) {
                const next = parent;
                current = parent;
                next.remove();
                continue;
            }
            break;
        }
    }

    _stripFeaturedImageFromContent(html, data) {
        if (!html || typeof html !== 'string') return '';

        const refs = this._collectFeaturedImageRefs(data);
        if (!refs.size) return html;

        const parser = new DOMParser();
        const doc = parser.parseFromString(`<div class="vds-content-root">${html}</div>`, 'text/html');
        const root = doc.querySelector('.vds-content-root');
        if (!root) return html;

        Array.from(root.querySelectorAll('img')).forEach((img) => {
            const src = img.getAttribute('src') || '';
            if (!this._srcMatchesFeatured(src, refs)) return;

            const parent = img.parentElement;
            img.remove();
            if (parent) this._pruneEmptyWrappers(parent);
        });

        let changed = true;
        while (changed) {
            changed = false;
            root.querySelectorAll('div, span, figure, p').forEach((el) => {
                if (el === root) return;

                const text = (el.textContent || '').replace(/\s+/g, '');
                if (!text && !el.querySelector('img, video, iframe, svg, table')) {
                    el.remove();
                    changed = true;
                }
            });
        }

        return root.innerHTML;
    }

    _preparePostContent(data) {
        const raw = data?.content || data?.excerpt || '';
        const stripped = this._stripFeaturedImageFromContent(raw, data);
        return this._normalizeContentHtml(stripped);
    }

    _normalizeContentHtml(html) {
        if (!html || typeof html !== 'string') return '';

        const parser = new DOMParser();
        const doc = parser.parseFromString(`<div class="vds-content-root">${html}</div>`, 'text/html');
        const root = doc.querySelector('.vds-content-root');

        if (!root) return html;

        const nodes = root.querySelectorAll('*');

        nodes.forEach((el) => {
            if (el.hasAttribute('style')) {
                const style = el.getAttribute('style') || '';

                const cleaned = style
                    .replace(/(?:^|;)\s*color\s*:\s*[^;]+/gi, '')
                    .replace(/(?:^|;)\s*background(?:-color)?\s*:\s*[^;]+/gi, '')
                    .replace(/(?:^|;)\s*fill\s*:\s*[^;]+/gi, '')
                    .replace(/(?:^|;)\s*stroke\s*:\s*[^;]+/gi, '')
                    .replace(/;;+/g, ';')
                    .replace(/^\s*;\s*|\s*;\s*$/g, '')
                    .trim();

                if (cleaned) {
                    el.setAttribute('style', cleaned);
                } else {
                    el.removeAttribute('style');
                }
            }

            el.removeAttribute('color');
            el.removeAttribute('bgcolor');

            if (el.tagName === 'FONT') {
                el.removeAttribute('color');
            }
        });

        return root.innerHTML;
    }

    _loadGalleryCategories() {
        if (!this._galleryState) return;
        if (Array.isArray(this._galleryState.categories) && this._galleryState.categories.length) return;

        getCategories()
            .then((categories) => {
                if (!this._galleryState || this._currentData?.viewType !== 'gallery') return;
                this._galleryState.categories = categories;
                this._currentData.categories = categories;
                this.render();
            })
            .catch((err) => {
                console.error('Error loading gallery categories:', err);
            });
    }

    _getGalleryCategories() {
        const categories = this._galleryState?.categories || this._currentData?.categories;
        return Array.isArray(categories) ? categories : [];
    }

    _buildCategoryOptions(categories, selectedId, allLabel) {
        const uncat = categories.find((cat) => cat.id === 'uncategorized');
        const sorted = categories
            .filter((cat) => cat.id !== 'uncategorized')
            .sort((a, b) => String(a.label || a.id).localeCompare(String(b.label || b.id)));
        const items = uncat ? [uncat, ...sorted] : sorted;

        return [
            `<option value=""${!selectedId ? ' selected' : ''}>${allLabel}</option>`,
            ...items.map((cat) => {
                const selected = String(cat.id) === String(selectedId) ? ' selected' : '';
                return `<option value="${cat.id}"${selected}>${cat.label || cat.id}</option>`;
            })
        ].join('');
    }

    _renderPostView() {
        const image = this._resolveImage(this._currentData);
        const category = this._currentData.category || 'VDS';
        const title = this._currentData.title || 'Contenuto';
        const content = this._preparePostContent(this._currentData);

        return `
            <article class="post-view">
                <img
                    src="${image}"
                    class="hero-img"
                    alt="${title}"
                    loading="eager"
                    decoding="async"
                >

                <div class="meta-block">
                    <span class="category">${category}</span>
                    <h1 id="vds-modal-title" class="post-title">${title}</h1>
                </div>

                <div class="post-content">
                    ${content}
                </div>
            </article>
        `;
    }


    _getFilteredGalleryPosts() {
        const posts = Array.isArray(this._currentData?.posts) ? this._currentData.posts : [];
        const query = String(this._galleryState?.query || this._currentData?.query || '').trim().toLowerCase();
        const categoryId = this._galleryState?.categoryId || this._currentData?.categoryId || '';

        return posts.filter((post) => {
            if (categoryId && String(post.categoryId || 'uncategorized') !== String(categoryId)) {
                return false;
            }

            if (!query) return true;

            const haystack = [post.title, post.excerpt, post.category, post.content]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();
            return haystack.includes(query);
        });
    }

    _renderGalleryView() {
        const posts = this._getFilteredGalleryPosts();
        const query = this._galleryState?.query || this._currentData?.query || '';
        const categoryId = this._galleryState?.categoryId || this._currentData?.categoryId || '';
        const categories = this._getGalleryCategories();
        const lang = VDSLanguageManager.getLanguage();
        const t = DICT[lang] || DICT.en;

        return `
            <section class="gallery-view" aria-labelledby="modal-gallery-title">
                <div class="meta-block gallery-header">
                    <span class="category">${t.archive}</span>
                    <h1 id="modal-gallery-title" class="post-title">${t.archivePost}</h1>
                    <p class="gallery-intro">
                        ${t.galleryIntro}
                    </p>
                    <div class="gallery-toolbar">
                        <label class="gallery-search" aria-label="${t.searchLabel}">
                            <span class="gallery-search-icon" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
                            </span>
                            <input id="gallery-search-input" type="search" placeholder="${t.searchPlaceholder}" value="${query}" autocomplete="off" spellcheck="false">
                        </label>
                        <select id="gallery-category-filter" class="gallery-category-select" aria-label="${t.categoryFilterLabel}">
                            ${this._buildCategoryOptions(categories, categoryId, t.allCategories)}
                        </select>
                        <div id="gallery-bulk-pdf-slot" class="gallery-bulk-pdf-slot"></div>
                    </div>
                    <div
                        id="gallery-bulk-pdf-progress"
                        class="bulk-pdf-progress"
                        hidden
                        aria-live="polite"
                        role="progressbar"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow="0"
                    >
                        <p class="bulk-pdf-progress-status"></p>
                        <div class="bulk-pdf-progress-row">
                            <span class="bulk-pdf-progress-count">0/0</span>
                            <div class="bulk-pdf-progress-track">
                                <div class="bulk-pdf-progress-fill"></div>
                            </div>
                            <span class="bulk-pdf-progress-percent">0%</span>
                        </div>
                    </div>
                </div>

                <div class="gallery-grid">
                    ${posts.map((post) => `
                        <button
                            class="g-card"
                            type="button"
                            data-post-id="${post.id ?? ''}"
                            aria-label="${t.openArticle} ${post.title}"
                        >
                            <img
                                src="${this._resolveImage(post)}"
                                alt="${post.title}"
                                loading="lazy"
                                decoding="async"
                            >

                            <div class="g-card-body">
                                <span class="g-category">${post.category || 'VDS'}</span>
                                <h2 class="g-title">${post.title}</h2>
                                <p class="g-excerpt">${post.excerpt || ''}</p>
                            </div>
                        </button>
                    `).join('')}
                </div>
                ${posts.length ? '' : `<p class="gallery-empty">${t.noPosts}</p>`}
            </section>
        `;
    }

    _setupBackToTop() {
        /* no-op: back-to-top not required in demo modal */
    }

    render() {
        if (!this._currentData) return;

        const lang = VDSLanguageManager.getLanguage();
        const t = DICT[lang] || DICT.en;

        const isGallery = this._currentData.viewType === 'gallery';
        const contentHtml = isGallery ? this._renderGalleryView() : this._renderPostView();

        this.applyStyle(`
            :host {
                --vds-curve: var(--vds-ease, var(--vds-curve, cubic-bezier(0.4, 0, 0.2, 1)));
                --vds-speed-fast: var(--vds-speed-fast, var(--vds-motion-fast, 200ms));
                --vds-bg: var(--vds-bg, var(--vds-color-bg, #f5f5f7));
                --vds-surface: var(--vds-surface, var(--vds-color-surface, #ffffff));
                --vds-card-bg: var(--vds-color-surface, #ffffff);
                --vds-text: var(--vds-text, var(--vds-color-text-primary, #1d1d1f));
                --vds-text-dim: var(--vds-text-dim, var(--vds-color-text-tertiary, #86868b));
                --vds-text-soft: var(--vds-text-soft, var(--vds-color-text-secondary, #6e6e73));
                --vds-text-strong: var(--vds-text-strong, var(--vds-color-text-primary, #1d1d1f));
                --vds-accent: var(--vds-accent, var(--vds-color-accent, #0071e3));
                --vds-border: var(--vds-border, var(--vds-color-border, rgba(0, 0, 0, 0.08)));
                --vds-glass-bg: var(--vds-glass-bg, var(--vds-color-surface-glass, rgba(255, 255, 255, 0.72)));
                --vds-glass-border: var(--vds-glass-border, var(--vds-color-border, rgba(0, 0, 0, 0.08)));
                --vds-focus-ring: var(--vds-focus-ring, var(--vds-color-accent, #0071e3));
                --vds-navbar-offset: 0px;
                position: fixed;
                inset: 0;
                width: 100%;
                height: 100dvh;
                height: 100vh;
                z-index: 10060;
                display: block;
            }

            .modal-overlay {
                position: absolute;
                inset: 0;
                display: flex;
                justify-content: center;
                align-items: stretch;
                overflow: hidden;
                background: color-mix(in srgb, var(--vds-bg) 75%, rgba(0, 0, 0, 0.50));
                backdrop-filter: blur(16px) saturate(150%);
                -webkit-backdrop-filter: blur(16px) saturate(150%);
                opacity: 1;
                animation: modalFadeIn 220ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
            }

            .modal-overlay.closing {
                opacity: 0;
                transition: opacity 220ms cubic-bezier(0.4, 0, 0.2, 1);
            }

            .modal-shell {
                position: relative;
                width: 100%;
                height: 100%;
                max-height: 100%;
                margin: 0;
                display: flex;
                flex-direction: column;
                min-height: 0;
                background: var(--vds-color-surface, #ffffff);
                color: var(--vds-text);
                border: none;
                border-radius: 0;
                overflow: hidden;
                box-shadow: none;
                box-sizing: border-box;
            }

            :host-context(:root[data-theme="dark"]) .modal-shell {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .modal-shell {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .modal-toolbar {
                position: sticky;
                top: 0;
                z-index: 6;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
                min-height: 64px;
                padding: 12px 18px;
                background: var(--vds-color-surface, #ffffff);
                border-bottom: 1px solid var(--vds-border);
            }

            :host-context(:root[data-theme="dark"]) .modal-toolbar {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .modal-toolbar {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .toolbar-actions {
                display: flex;
                align-items: center;
                gap: 10px;
                flex: 1 1 auto;
                min-width: 0;
            }

            .toolbar-actions:empty {
                display: block;
            }

            .post-pdf-download,
            .post-print-download {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                min-width: 44px;
                min-height: 44px;
                padding: 0 14px;
                border-radius: 999px;
                border: 1px solid color-mix(in srgb, var(--vds-glass-border) 90%, rgba(255,255,255,0.16));
                background:
                    linear-gradient(180deg, rgba(255,255,255,0.18), rgba(255,255,255,0.08)),
                    var(--vds-glass-bg);
                color: var(--vds-text-strong);
                box-shadow:
                    0 8px 20px rgba(0, 0, 0, 0.08),
                    inset 0 1px 0 rgba(255, 255, 255, 0.10);
                cursor: pointer;
                -webkit-backdrop-filter: blur(16px) saturate(150%);
                backdrop-filter: blur(16px) saturate(150%);
                transition:
                    transform var(--vds-speed-fast) var(--vds-curve),
                    box-shadow var(--vds-speed-fast) var(--vds-curve),
                    border-color var(--vds-speed-fast) var(--vds-curve),
                    background-color var(--vds-speed-fast) var(--vds-curve);
                -webkit-tap-highlight-color: transparent;
            }

            .post-pdf-download:hover,
            .post-print-download:hover {
                transform: translateY(-1px);
                box-shadow:
                    0 12px 24px rgba(0, 0, 0, 0.11),
                    inset 0 1px 0 rgba(255, 255, 255, 0.12);
                border-color: color-mix(in srgb, var(--vds-accent) 26%, var(--vds-glass-border));
            }

            .post-pdf-download:active,
            .post-print-download:active {
                transform: translateY(0);
            }

            .post-pdf-download:focus-visible,
            .post-print-download:focus-visible {
                outline: 3px solid var(--vds-focus-ring);
                outline-offset: 3px;
            }

            .post-pdf-download svg,
            .post-print-download svg {
                width: 17px;
                height: 17px;
                flex: 0 0 auto;
                opacity: 0.95;
            }

            .post-pdf-download span,
            .post-print-download span {
                display: inline-block;
                font-size: 0.88rem;
                font-weight: 700;
                line-height: 1;
                letter-spacing: 0.01em;
                white-space: nowrap;
            }

            .close-btn {
                width: 44px;
                height: 44px;
                border-radius: 999px;
                border: 1px solid var(--vds-glass-border);
                background: var(--vds-glass-bg);
                color: var(--vds-text-strong);
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                line-height: 1;
                transition:
                    transform var(--vds-speed-fast) var(--vds-curve),
                    box-shadow var(--vds-speed-fast) var(--vds-curve),
                    background-color var(--vds-speed-fast) var(--vds-curve),
                    border-color var(--vds-speed-fast) var(--vds-curve);
            }

            .close-btn:hover {
                transform: scale(1.04);
                box-shadow: 0 8px 18px rgba(0, 0, 0, 0.10);
            }

            .close-btn:focus-visible {
                outline: 3px solid var(--vds-focus-ring);
                outline-offset: 3px;
            }

            .modal-container {
                position: relative;
                flex: 1 1 auto;
                min-height: 0;
                max-height: 100%;
                overflow-y: auto;
                overscroll-behavior: contain;
                -webkit-overflow-scrolling: touch;
                padding: 28px clamp(20px, 4vw, 52px) 40px;
                box-sizing: border-box;
                background: var(--vds-color-surface, #ffffff);
            }

            :host-context(:root[data-theme="dark"]) .modal-container {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .modal-container {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .post-view {
                width: 100%;
                max-width: 980px;
                margin: 0 auto;
            }

            .gallery-view {
                width: 100%;
                max-width: 1280px;
                margin: 0 auto;
            }

            .hero-img {
                width: 100%;
                max-height: min(56dvh, 680px);
                object-fit: cover;
                display: block;
                border-radius: 24px;
                margin: 0 0 28px 0;
                background: color-mix(in srgb, var(--vds-card-bg) 88%, #d9d9d9);
                border: 1px solid color-mix(in srgb, var(--vds-border) 80%, transparent);
                box-shadow: 0 14px 36px rgba(0, 0, 0, 0.10);
            }

            .meta-block {
                margin-bottom: 18px;
            }

            .gallery-header {
                margin-bottom: 26px;
            }

            .category,
            .g-category {
                display: inline-block;
                margin: 0 0 12px 0;
                font-size: 0.8rem;
                font-weight: 800;
                text-transform: uppercase;
                letter-spacing: 0.08em;
                color: var(--vds-text-soft);
            }

            .post-title,
            .g-title {
                margin: 0;
                color: var(--vds-text-strong);
                text-wrap: balance;
            }

            .post-title {
                font-size: clamp(2rem, 4vw, 3.4rem);
                line-height: 1.05;
                letter-spacing: -0.03em;
                font-weight: 800;
            }

            .gallery-intro {
                margin: 12px 0 0 0;
                max-width: 72ch;
                font-size: 1rem;
                line-height: 1.6;
                color: var(--vds-text-soft);
                text-align: justify;
                text-justify: inter-word;
                hyphens: auto;
            }

            .gallery-toolbar {
                margin-top: 18px;
                display: flex;
                align-items: stretch;
                gap: 12px;
                flex-wrap: wrap;
            }

            .gallery-toolbar .gallery-search {
                margin-top: 0;
                flex: 1 1 220px;
            }

            .gallery-category-select {
                flex: 0 1 220px;
                min-width: 180px;
                min-height: 56px;
                padding: 0 16px;
                border-radius: 18px;
                border: 1px solid var(--vds-border);
                background: var(--vds-color-surface, #ffffff);
                color: var(--vds-text-strong);
                font: inherit;
                font-size: 0.95rem;
                font-weight: 600;
                outline: none;
                cursor: pointer;
                box-shadow: 0 10px 28px rgba(0, 0, 0, 0.06);
                transition: border-color var(--vds-speed-fast) var(--vds-curve), box-shadow var(--vds-speed-fast) var(--vds-curve);
            }

            :host-context(:root[data-theme="dark"]) .gallery-category-select {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .gallery-category-select {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .gallery-category-select:focus {
                border-color: color-mix(in srgb, var(--vds-accent) 34%, var(--vds-border));
                box-shadow: 0 0 0 3px color-mix(in srgb, var(--vds-accent) 18%, transparent), 0 10px 28px rgba(0, 0, 0, 0.06);
            }

            .gallery-bulk-pdf-slot {
                flex: 0 0 auto;
                display: flex;
                align-items: stretch;
            }

            .post-pdf-bulk-download {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                min-height: 56px;
                padding: 0 18px;
                border-radius: 18px;
                border: 1px solid var(--vds-border);
                background: var(--vds-color-surface, #ffffff);
                color: var(--vds-text-strong);
                font: inherit;
                font-size: 0.95rem;
                font-weight: 600;
                cursor: pointer;
                box-shadow: 0 10px 28px rgba(0, 0, 0, 0.06);
                transition:
                    transform var(--vds-speed-fast) var(--vds-curve),
                    border-color var(--vds-speed-fast) var(--vds-curve),
                    box-shadow var(--vds-speed-fast) var(--vds-curve),
                    opacity var(--vds-speed-fast) var(--vds-curve);
                -webkit-tap-highlight-color: transparent;
            }

            :host-context(:root[data-theme="dark"]) .post-pdf-bulk-download {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .post-pdf-bulk-download {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .post-pdf-bulk-download:hover {
                transform: translateY(-1px);
                border-color: color-mix(in srgb, var(--vds-accent) 34%, var(--vds-border));
            }

            .post-pdf-bulk-download:focus-visible {
                outline: 2px solid var(--vds-focus-ring);
                outline-offset: 2px;
            }

            .post-pdf-bulk-download[disabled] {
                opacity: 0.72;
                cursor: progress;
                transform: none;
            }

            .post-pdf-bulk-download svg {
                flex: 0 0 auto;
            }

            .post-pdf-bulk-download span {
                line-height: 1;
            }

            .bulk-pdf-progress {
                margin-top: 14px;
                padding: 12px 14px 13px;
                border-radius: 14px;
                border: 1px solid var(--vds-border);
                background: color-mix(in srgb, var(--vds-glass-bg) 88%, transparent);
                -webkit-backdrop-filter: blur(14px) saturate(140%);
                backdrop-filter: blur(14px) saturate(140%);
                box-shadow: 0 8px 22px rgba(0, 0, 0, 0.06);
            }

            .bulk-pdf-progress-status {
                margin: 0 0 8px;
                min-height: 1.2em;
                font-size: 0.82rem;
                font-weight: 500;
                line-height: 1.35;
                color: var(--vds-text-soft);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .bulk-pdf-progress-row {
                display: grid;
                grid-template-columns: auto minmax(0, 1fr) auto;
                align-items: center;
                gap: 10px;
            }

            .bulk-pdf-progress-count,
            .bulk-pdf-progress-percent {
                font-size: 0.78rem;
                font-weight: 600;
                font-variant-numeric: tabular-nums;
                letter-spacing: -0.01em;
                color: var(--vds-text-dim);
                white-space: nowrap;
            }

            .bulk-pdf-progress-track {
                height: 6px;
                border-radius: 999px;
                overflow: hidden;
                background: #e5e5e5;
            }

            :host-context(:root[data-theme="dark"]) .bulk-pdf-progress-track {
                background: #3a3a3c;
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .bulk-pdf-progress-track {
                    background: #3a3a3c;
                }
            }

            .bulk-pdf-progress-fill {
                height: 100%;
                width: 0%;
                border-radius: inherit;
                background: var(--vds-accent, #007aff);
                transition: width 280ms cubic-bezier(0.4, 0, 0.2, 1);
            }

            .bulk-pdf-progress[data-state="complete"] .bulk-pdf-progress-fill {
                background: color-mix(in srgb, var(--vds-accent, #007aff) 82%, #34c759);
            }

            .gallery-search {
                display: grid;
                grid-template-columns: auto minmax(0, 1fr);
                align-items: center;
                gap: 12px;
                padding: 0 16px;
                min-height: 56px;
                border-radius: 18px;
                border: 1px solid var(--vds-border);
                background: var(--vds-color-surface, #ffffff);
                box-shadow: 0 10px 28px rgba(0, 0, 0, 0.06);
            }

            :host-context(:root[data-theme="dark"]) .gallery-search {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .gallery-search {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .gallery-search:focus-within {
                border-color: color-mix(in srgb, var(--vds-accent) 34%, var(--vds-border));
                box-shadow: 0 0 0 3px color-mix(in srgb, var(--vds-accent) 18%, transparent), 0 10px 28px rgba(0, 0, 0, 0.06);
            }

            .gallery-search-icon {
                width: 22px;
                height: 22px;
                color: var(--vds-text-dim);
                display: inline-flex;
                align-items: center;
                justify-content: center;
            }

            .gallery-search-icon svg {
                width: 18px;
                height: 18px;
            }

            .gallery-search input {
                width: 100%;
                min-width: 0;
                background: transparent;
                border: 0;
                outline: 0;
                color: var(--vds-text-strong);
                font: inherit;
                padding: 0;
            }

            .gallery-search input::placeholder {
                color: var(--vds-text-dim);
            }

            .gallery-empty {
                margin: 22px 0 0;
                text-align: center;
                color: var(--vds-text-soft);
                font-size: 1rem;
            }

            .post-content {
                font-size: clamp(1.02rem, 1.5vw, 1.18rem);
                line-height: 1.8;
                color: var(--vds-text);
                background: var(--vds-color-surface, #ffffff);
                text-align: justify;
                text-justify: inter-word;
                hyphens: auto;
                word-break: normal;
                overflow-wrap: break-word;
            }

            :host-context(:root[data-theme="dark"]) .post-content {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .post-content {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .post-content,
            .post-content * {
                color: var(--vds-text) !important;
            }

            .post-content h2,
            .post-content h3,
            .post-content h4,
            .post-content h5,
            .post-content h6,
            .post-content strong,
            .post-content b {
                color: var(--vds-text-strong) !important;
            }

            .post-content em,
            .post-content i,
            .post-content small,
            .post-content figcaption,
            .post-content blockquote {
                color: var(--vds-text-soft) !important;
            }

            .post-content a {
                color: var(--vds-accent) !important;
                text-decoration: underline;
                text-underline-offset: 0.12em;
            }

            .post-content ul,
            .post-content ol {
                padding-left: 1.35em;
            }

            .post-content img,
            .post-content video,
            .post-content iframe {
                max-width: 100%;
                height: auto;
                border-radius: 18px;
            }

            .post-content hr {
                border: 0;
                border-top: 1px solid var(--vds-border);
                margin: 1.6em 0;
            }

            .post-content code,
            .post-content pre {
                color: var(--vds-text-strong) !important;
                background: var(--vds-color-surface-2, #f5f5f7);
                border: 1px solid var(--vds-border);
                border-radius: 12px;
            }

            .post-content code {
                padding: 0.12em 0.4em;
            }

            .post-content pre {
                padding: 1em;
                overflow-x: auto;
            }

            .gallery-grid {
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 24px;
            }

            .g-card {
                appearance: none;
                width: 100%;
                text-align: left;
                padding: 0;
                margin: 0;
                border: none;
                border-radius: 22px;
                overflow: hidden;
                cursor: pointer;
                background: var(--vds-color-surface, #ffffff);
                color: inherit;
                box-shadow: 0 10px 28px rgba(0, 0, 0, 0.08);
                transition:
                    transform var(--vds-speed-fast) var(--vds-curve),
                    box-shadow var(--vds-speed-fast) var(--vds-curve);
            }

            .g-card:hover {
                transform: translateY(-4px);
                box-shadow: 0 16px 34px rgba(0, 0, 0, 0.12);
            }

            :host-context(:root[data-theme="dark"]) .g-card,
            :host-context(:root[data-theme="dark"]) .g-card:hover {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .g-card,
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .g-card:hover {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .g-card:focus-visible {
                outline: 3px solid var(--vds-focus-ring);
                outline-offset: 3px;
            }

            .g-card img {
                display: block;
                width: 100%;
                height: 190px;
                object-fit: cover;
                background: var(--vds-color-surface-2, #f5f5f7);
            }

            .g-card-body {
                padding: 18px 18px 20px;
                background: var(--vds-color-surface, #ffffff);
            }

            :host-context(:root[data-theme="dark"]) .g-card-body {
                background: var(--vds-color-surface, #1c1c1e);
            }

            @media (prefers-color-scheme: dark) {
                :host-context(:root:not([data-theme="light"]):not([data-theme="dark"])) .g-card-body {
                    background: var(--vds-color-surface, #1c1c1e);
                }
            }

            .g-title {
                font-size: 1.12rem;
                line-height: 1.28;
                font-weight: 800;
                margin-bottom: 10px;
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .g-excerpt {
                margin: 0;
                font-size: 0.95rem;
                line-height: 1.5;
                color: var(--vds-text-soft);
                display: -webkit-box;
                -webkit-line-clamp: 3;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .modal-back-to-top {
                position: absolute;
                right: 18px;
                bottom: 18px;
                z-index: 30;
            }

            @keyframes modalFadeIn {
                from {
                    opacity: 0;
                    transform: translateY(8px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }

            @media (max-width: 1400px) {
                .gallery-grid {
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                }
            }

            @media (max-width: 1100px) {
                .gallery-grid {
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                }

                .modal-shell {
                    width: min(1200px, calc(100% - 24px));
                }
            }

            @media (max-width: 768px) {
                :host {
                    --vds-navbar-offset: var(--vds-navbar-height, 64px);
                }

                .modal-shell {
                    width: calc(100% - 12px);
                    height: calc(100% - 8px);
                    margin: 4px 0;
                    border-radius: 22px;
                }

                .modal-toolbar {
                    min-height: 58px;
                    padding: 10px 12px;
                    gap: 10px;
                }

                .toolbar-actions {
                    gap: 8px;
                }

                .post-pdf-download,
                .post-print-download {
                    min-height: 40px;
                    padding: 0 12px;
                    gap: 8px;
                }

                .post-pdf-download span,
                .post-print-download span {
                    font-size: 0.82rem;
                }

                .modal-container {
                    padding: 18px 14px 26px;
                }

                .hero-img {
                    border-radius: 18px;
                    margin-bottom: 22px;
                }

                .gallery-grid {
                    grid-template-columns: 1fr;
                    gap: 18px;
                }

                .gallery-search {
                    min-height: 52px;
                    padding: 0 14px;
                    gap: 10px;
                    border-radius: 16px;
                }

                .gallery-toolbar {
                    gap: 10px;
                }

                .gallery-category-select {
                    flex: 1 1 100%;
                    min-width: 0;
                    min-height: 52px;
                    padding: 0 14px;
                    border-radius: 16px;
                }

                .g-card img {
                    height: 200px;
                }


            .post-content {
                    font-size: 1rem;
                    line-height: 1.72;
                }

                .modal-back-to-top {
                    right: 12px;
                    bottom: 12px;
                }
            }

            @media (prefers-reduced-motion: reduce) {
                .modal-overlay {
                    opacity: 1 !important;
                    animation: none !important;
                    transition: none !important;
                }

                .close-btn,
                .g-card {
                    animation: none !important;
                    transition: none !important;
                }

                .g-card:hover,
                .close-btn:hover {
                    transform: none;
                }

                .bulk-pdf-progress-fill {
                    transition: none !important;
                }
            }

            @media print {
                :host {
                    position: static !important;
                    top: auto !important;
                    left: auto !important;
                    width: 100% !important;
                    height: auto !important;
                }

                .modal-overlay {
                    position: static !important;
                    display: block !important;
                    background: #ffffff !important;
                    backdrop-filter: none !important;
                    -webkit-backdrop-filter: none !important;
                    overflow: visible !important;
                    opacity: 1 !important;
                    animation: none !important;
                }

                .modal-shell {
                    width: 100% !important;
                    height: auto !important;
                    max-height: none !important;
                    margin: 0 !important;
                    border: none !important;
                    border-radius: 0 !important;
                    box-shadow: none !important;
                    overflow: visible !important;
                    background: #ffffff !important;
                    color: #000000 !important;
                }

                .modal-toolbar,
                .close-btn {
                    display: none !important;
                }

                .modal-container {
                    overflow: visible !important;
                    max-height: none !important;
                    padding: 0 0 24px !important;
                    background: #ffffff !important;
                }

                .post-view {
                    max-width: none !important;
                }

                .hero-img {
                    max-height: none !important;
                    border-radius: 0 !important;
                    box-shadow: none !important;
                    border: 0 !important;
                    page-break-inside: avoid;
                }

                .category,
                .post-title,
                .post-content,
                .post-content * {
                    color: #000000 !important;
                    background: transparent !important;
                }

                .post-content a {
                    color: #000000 !important;
                    text-decoration: underline !important;
                }

                .post-content img,
                .post-content video,
                .post-content iframe {
                    max-width: 100% !important;
                    page-break-inside: avoid;
                }
            }
        `);

        this.shadowRoot.innerHTML = `
            <div class="modal-overlay" part="overlay">
                <div
                    class="modal-shell"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="${isGallery ? 'modal-gallery-title' : 'vds-modal-title'}"
                >
                    <div class="modal-toolbar">
                        <div class="toolbar-actions" id="modal-toolbar-actions"></div>
                        <button class="close-btn" type="button" aria-label="${t.closeModal}">
                            &times;
                        </button>
                    </div>

                    <div class="modal-container">
                        ${contentHtml}
                    </div>

                    ${isGallery ? `` : ``}
                </div>
            </div>
        `;

        const overlay = this.shadowRoot.querySelector('.modal-overlay');
        const shell = this.shadowRoot.querySelector('.modal-shell');
        const closeBtn = this.shadowRoot.querySelector('.close-btn');
        const toolbarActions = this.shadowRoot.querySelector('#modal-toolbar-actions');

        if (!isGallery && toolbarActions) {
            injectPostPdfButton({
                actionsContainer: toolbarActions,
                getCurrentPost: () => this._getPostForPdf(),
                siteName: 'Visual Design Studio',
                currentUrlResolver: () => window.location.href,
                buttonClassName: 'post-pdf-download',
                buttonLabel: 'PDF',
                buttonTitle: t.pdfTitle
            });
            this._injectPostPrintButton(toolbarActions, t);
        }

        closeBtn.addEventListener('click', () => this._handleCloseAction());

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this._handleCloseAction();
            }
        });

        shell.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        if (isGallery) {
            const bulkPdfSlot = this.shadowRoot.querySelector('#gallery-bulk-pdf-slot');
            const bulkPdfProgress = this.shadowRoot.querySelector('#gallery-bulk-pdf-progress');
            if (bulkPdfSlot) {
                injectBulkPdfZipButton({
                    container: bulkPdfSlot,
                    getPosts: () => getPosts(true),
                    siteName: 'Visual Design Studio',
                    currentUrlResolver: () => window.location.href,
                    buttonClassName: 'post-pdf-bulk-download',
                    buttonLabel: t.bulkPdfLabel,
                    buttonTitle: t.bulkPdfTitle,
                    generatingLabel: t.bulkPdfGenerating,
                    zipFileNameResolver: () => buildBulkZipFileName(lang),
                    progressRoot: bulkPdfProgress,
                    progressLabels: {
                        packaging: t.bulkPdfPackaging,
                        complete: t.bulkPdfComplete
                    }
                });
            }

            const searchInput = this.shadowRoot.querySelector('#gallery-search-input');
            if (searchInput) {
                searchInput.addEventListener('input', (event) => {
                    const nextQuery = event.target.value || '';
                    if (this._galleryState) this._galleryState.query = nextQuery;
                    this._currentData = { ...(this._galleryState || this._currentData), query: nextQuery, viewType: 'gallery' };
                    this.render();
                    requestAnimationFrame(() => {
                        const input = this.shadowRoot.querySelector('#gallery-search-input');
                        if (input) {
                            input.focus();
                            const len = input.value.length;
                            input.setSelectionRange(len, len);
                        }
                    });
                });
            }

            const categorySelect = this.shadowRoot.querySelector('#gallery-category-filter');
            if (categorySelect) {
                categorySelect.addEventListener('change', (event) => {
                    const nextCategoryId = event.target.value || '';
                    if (this._galleryState) this._galleryState.categoryId = nextCategoryId;
                    this._currentData = { ...(this._galleryState || this._currentData), categoryId: nextCategoryId, viewType: 'gallery' };
                    this.render();
                });
            }

            this.shadowRoot.querySelectorAll('.g-card').forEach((card) => {
                card.addEventListener('click', () => {
                    const postId = card.dataset.postId;
                    const post = (this._currentData.posts || []).find((item) => String(item.id) === String(postId));
                    if (post) this._openPostFromGallery(post);
                });
            });
        }

        this._setupBackToTop();
    }
}

if (!customElements.get('vds-post-modal')) {
    customElements.define('vds-post-modal', VdsPostModal);
}
# FUTURE4PRIMA Remake — Agent Scope

Remake statico di [future4prima.eu](https://future4prima.eu) su VDS Engine 5.

## Autorizzazione esplicita

L'utente ha autorizzato lo sviluppo **libero** di:

- **Web Components site-specific** in `components/` (`f4p-*`)
- **Tools Node** in `tools/` (conversione WP, build, link-check, sanitizzazione)

Vincoli: vanilla JS, Shadow DOM, token `--vds-*`, zero framework, pattern VDS Engine 5.

## Regola modali fullscreen (menu)

Le sottosezioni menu che sostituiscono pagine interne si aprono in **modale fullscreen** (`f4p-page-modal`):

- Layout: `position: fixed; inset: 0; width: 100%; height: 100dvh; z-index: 10050`
- Header fisso (titolo + Close), body scrollabile (`flex: 1; overflow-y: auto`)
- `max-width` solo sul contenuto interno — non sul modale
- Safe-area-inset su header/body per notch mobile
- Animazione GPU: `scale(0.98→1)` + opacity; focus trap, ESC, scroll lock, deep link `#modal-{id}`
- Dati: `data/menu-sections.json` via `node tools/extract-project-sections.cjs`

**Sezioni modali:** overview, partners, work-packages, advisory-board (HTML); news, events (posts grid), newsletters (HTML); outcomes, dissemination, media-kit, documents (gallery); e-rim (Power BI).

Navbar: `button[data-f4p-modal="section-id"]` su desktop e drawer. Post singoli: `vds-post-modal` allineato fullscreen.

## Pipeline build

```bash
node tools/extract-project-sections.cjs
node tools/wp-to-vds-posts.cjs
node tools/wp-to-vds-pages.cjs
node tools/build-pages.cjs
node tools/link-check.cjs
```

## Preview locale

Serve HTTP (fetch JSON): `npx serve .` → `http://localhost:3000/index.html`

## Note operative

- Export WP in `import/raw/`; media in `assets/imported/`
- Post in `posts/*.html` usano `<base href="../">` per path root-relative
- GA4: aggiornare `GA_ID` in `scripts/f4p-main.js` quando disponibile
- Pagine legacy (`news.html`, `outcomes.html`, …) restano per SEO; menu usa modali fullscreen

/**
 * VDS Engine 5 Demo — i18n single source of truth (EN / ES / IT).
 * Vanilla, zero dependencies. One object per language, identical shape.
 * Static (language-neutral) data such as image files, icons, counter
 * values and section anchors lives in STATIC and is merged at runtime.
 */

export const SUPPORTED = ["en", "es", "it"];
export const DEFAULT_LANG = "en";

/* Language-neutral data merged into localized content (same across langs). */
export const STATIC = {
  contact: {
    email: "info@visualdesignstudio.es",
    phoneTel: "+34646457747",
    phoneDisplay: "+34 646 457 747",
    whatsappHref: "https://web.whatsapp.com/send?phone=34646457747",
    websiteHref: "https://www.visualdesignstudio.es/",
    websiteDisplay: "visualdesignstudio.es",
  },
  social: [
    { id: "linkedin", icon: "linkedin", href: "https://www.linkedin.com/in/giuseppe-allocca-itechnician/" },
    { id: "github", icon: "github", href: "https://github.com/pinolissimo" },
    { id: "whatsapp", icon: "whatsapp", href: "https://web.whatsapp.com/send?phone=34646457747&text=Ciao%2C%20ho%20visto%20il%20tuo%20sito%20e%20vorrei%20maggiori%20informazioni." },
    { id: "website", icon: "website", href: "https://www.visualdesignstudio.es/" },
  ],
  portfolioImages: [
    { img: "assets/images/portfolio-realestate.webp", img768: "assets/images/portfolio-realestate-768.webp", w: 1280, h: 853, category: "realestate" },
    { img: "assets/images/portfolio-restaurant.webp", img768: "assets/images/portfolio-restaurant-768.webp", w: 1280, h: 853, category: "hospitality" },
    { img: "assets/images/portfolio-saas.webp", img768: "assets/images/portfolio-saas-768.webp", w: 1280, h: 853, category: "saas" },
    { img: "assets/images/portfolio-fashion.webp", img768: "assets/images/portfolio-fashion-768.webp", w: 1280, h: 853, category: "retail" },
    { img: "assets/images/portfolio-corporate.webp", img768: "assets/images/portfolio-corporate-768.webp", w: 1280, h: 853, category: "corporate" },
    { img: "assets/images/portfolio-wellness.webp", img768: "assets/images/portfolio-wellness-768.webp", w: 1280, h: 853, category: "hospitality" },
  ],
};

/* ============================ ENGLISH ============================ */
const EN = {
  meta: {
    title: "VDS Engine 5 — Websites as fast as an app, refined on every screen",
    description: "VDS Engine 5 builds ultra-fast, studio-grade websites with zero heavy frameworks. Premium, accessible, multilingual. The page you are reading is the proof.",
  },
  nav: {
    links: [
      { label: "Speed", href: "#velocita" },
      { label: "Showcase", href: "#portfolio" },
      { label: "Packages", href: "#prezzi" },
      { label: "News", href: "#news" },
      { label: "FAQ", href: "#faq" },
    ],
    cta: { label: "Start your project", href: "#contatto" },
    openMenu: "Open menu",
    closeMenu: "Close menu",
    menuLabel: "Navigation menu",
  },
  hero: {
    eyebrow: "The premium vanilla web engine",
    titleHtml: 'Websites that feel <span class="vds-grad">impossibly fast.</span>',
    subtitle: "VDS Engine 5 builds ultra-fast, studio-grade websites with zero heavy frameworks. The page you are reading is the proof — keep scrolling, you will feel it.",
    primary: "Start your project",
    secondary: "See the showcase",
    counters: ["Lighthouse score", "Runtime dependencies", "Interaction time"],
  },
  problem: {
    eyebrow: "The problem",
    title: "Your website should work for you. Not the other way around.",
    body: "Slow pages, plugins that break, updates that cost a fortune. Every second of load time is a customer walking away — every broken update is a weekend lost.",
  },
  solution: {
    eyebrow: "The solution",
    title: "Meet VDS Engine 5.",
    lead: "An architecture born for speed, designed for beauty, built to last.",
    imageAlt: "Abstract scene: motion energy for speed, glass geometry for design, ordered precision for control",
    pillars: [
      { title: "Speed", text: "Lighthouse 100. Sub-second loads. No heavy frameworks. Your visitors feel it on the very first tap.", bannerAlt: "Abstract banner evoking motion and lightning-fast energy in VDS blue" },
      { title: "Design", text: "Premium professional aesthetics. Flawless typography, fluid motion, native dark mode. Design that stays with people.", bannerAlt: "Abstract banner with glass geometry and refined aesthetic composition" },
      { title: "Control", text: "Zero external dependencies. Nothing to break. Your site stays fast for years, not months.", bannerAlt: "Abstract banner suggesting precision, shield and ordered stability" },
    ],
  },
  bento: {
    eyebrow: "Under the hood",
    title: "Power you can measure.",
    lead: "Every capability exists to make your site faster, safer and easier to grow.",
    items: [
      { size: "lg", accent: true, gridArea: "accent", icon: "components", title: "Native Web Components", text: "Modular, reusable, framework-free building blocks the browser runs natively.", metric: "0 KB framework" },
      { size: "md", gridArea: "host", icon: "selfhost", title: "Self-hosted everything", text: "Fonts, scripts and images served by you — no third-party CDNs, no tracking, full ownership." },
      { size: "sm", gridArea: "dark", icon: "darkmode", title: "Native dark mode", text: "Light and dark from one token system." },
      { size: "sm", gridArea: "a11y", icon: "a11y", title: "Accessible by design", text: "Keyboard, screen-reader and contrast ready." },
      { size: "md", gridArea: "seo", icon: "seo", title: "SEO & Core Web Vitals", text: "Static-first rendering and perfect vitals out of the box." },
    ],
  },
  compare: {
    eyebrow: "The difference",
    title: "VDS vs. the usual way.",
    lead: "Same content. A completely different experience.",
    aLabel: "VDS Engine 5",
    bLabel: "Typical CMS + plugins",
    rows: [
      { metric: "Lighthouse performance", a: "100", b: "61", aPct: 100, bPct: 61 },
      { metric: "Load time", note: "lower is better", a: "0.6s", b: "3.8s", aPct: 100, bPct: 24 },
      { metric: "JavaScript weight", note: "lower is better", a: "48 KB", b: "1.2 MB", aPct: 96, bPct: 14 },
      { metric: "Monthly maintenance", note: "lower is better", a: "€0", b: "€90+", aPct: 100, bPct: 18 },
    ],
  },
  portfolio: {
    eyebrow: "Built with VDS",
    title: "One engine. Every industry.",
    lead: "From luxury real estate to SaaS — the same speed, tailored to your brand.",
    filters: [
      { id: "all", label: "All" },
      { id: "realestate", label: "Real estate" },
      { id: "hospitality", label: "Hospitality" },
      { id: "saas", label: "SaaS" },
      { id: "retail", label: "Retail" },
      { id: "corporate", label: "Corporate" },
    ],
    items: [
      { title: "Coastal Villa", tag: "Real estate", alt: "Luxury Mediterranean villa overlooking the sea at golden hour" },
      { title: "Fine Dining", tag: "Hospitality", alt: "Elegant fine-dining restaurant interior at night" },
      { title: "Analytics Platform", tag: "SaaS", alt: "Modern SaaS analytics dashboard interface" },
      { title: "Atelier Store", tag: "Retail", alt: "Minimalist premium fashion boutique interior" },
      { title: "Corporate Group", tag: "Corporate", alt: "Modern glass corporate office building at blue hour" },
      { title: "Spa & Wellness", tag: "Hospitality", alt: "Serene luxury spa and wellness interior" },
    ],
  },
  steps: {
    eyebrow: "How it works",
    title: "From idea to live in days.",
    lead: "A clear, calm process — you always know what happens next.",
    steps: [
      { day: "Day 1", title: "Discovery", text: "We learn your brand, goals and audience in a focused call." },
      { day: "Day 2-3", title: "Design", text: "We craft your layout with the VDS component system, tailored to your identity." },
      { day: "Day 4-6", title: "Build", text: "We assemble your site — fast, accessible and pixel-perfect on every device." },
      { day: "Day 7", title: "Launch", text: "We ship, measure Core Web Vitals and hand you a site that simply flies." },
    ],
  },
  pricing: {
    eyebrow: "Packages",
    title: "Premium, without the premium hassle.",
    lead: "No lock-in. You own everything.",
    note: "Custom and e-commerce projects on request.",
    plans: [
      { name: "Landing", desc: "A single, high-converting page that loads instantly.", features: ["1 premium landing page", "Up to 6 sections", "Responsive & dark mode", "Lighthouse 100", "Delivered in 1 week"], cta: { label: "Start now", href: "#contatto" } },
      { name: "Business", desc: "A complete multi-page site to grow your brand.", features: ["Up to 6 pages", "Custom component library", "Blog / news CMS", "SEO & analytics ready", "Priority delivery"], cta: { label: "Get started", href: "#contatto" }, badge: "Most popular", featured: true },
      { name: "Tailored", desc: "E-commerce, platforms and bespoke experiences.", features: ["Unlimited pages", "E-commerce & cart", "AI image generation", "Multi-language", "Dedicated support"], cta: { label: "Request a quote", href: "#contatto" } },
    ],
  },
  testimonials: {
    eyebrow: "Loved by clients",
    title: "Speed they can feel. Results they can measure.",
    lead: "",
    items: [
      { quote: "Our new site loads before the old one even started. Conversions are up and we have not touched a single plugin since.", author: "Marco De Luca", role: "Founder, Riviera Estates", initials: "MD", photo: "testimonial-marco-de-luca", alt: "Portrait of Marco De Luca, Founder at Riviera Estates" },
      { quote: "A refined, premium interface that runs just as smoothly. Our team can finally update content without fear.", author: "Sofia Romero", role: "Marketing Lead, Atelier Nord", initials: "SR", photo: "testimonial-sofia-romero", alt: "Portrait of Sofia Romero, Marketing Lead at Atelier Nord" },
      { quote: "100/100 on every Lighthouse audit. My developers were genuinely impressed.", author: "James Carter", role: "CTO, NorthPeak SaaS", initials: "JC", photo: "testimonial-james-carter", alt: "Portrait of James Carter, CTO at NorthPeak SaaS" },
      { quote: "We finally control every pixel without fighting a page builder. Launch day felt effortless.", author: "Aisha Khan", role: "Design Director, Flux Studio", initials: "AK", photo: "testimonial-aisha-khan", alt: "Portrait of Aisha Khan, Design Director at Flux Studio" },
      { quote: "The site loads on 3G before our old WordPress spinner even appeared. Clients notice the difference.", author: "Luca Bianchi", role: "CEO, Verde Logistics", initials: "LB", photo: "testimonial-luca-bianchi", alt: "Portrait of Luca Bianchi, CEO at Verde Logistics" },
      { quote: "Clean design, zero bloat. Our brand finally looks as premium online as it does in print.", author: "Nina Petrova", role: "Head of Brand, Lumina Co.", initials: "NP", photo: "testimonial-nina-petrova", alt: "Portrait of Nina Petrova, Head of Brand at Lumina Co." },
      { quote: "Multilingual rollout in a week. The language switcher is flawless on mobile.", author: "Daniel Okafor", role: "Product Manager, Stackline", initials: "DO", photo: "testimonial-daniel-okafor", alt: "Portrait of Daniel Okafor, Product Manager at Stackline" },
      { quote: "I edit pages myself now — no plugins, no crashes, no surprise bills.", author: "Elena Morales", role: "Founder, Casa Sol Spa", initials: "EM", photo: "testimonial-elena-morales", alt: "Portrait of Elena Morales, Founder at Casa Sol Spa" },
      { quote: "Lighthouse 100 on desktop and mobile. That alone sold our stakeholders.", author: "Tom Hughes", role: "Creative Lead, Northwind", initials: "TH", photo: "testimonial-tom-hughes", alt: "Portrait of Tom Hughes, Creative Lead at Northwind" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Everything you want to know.",
    lead: "",
    items: [
      { q: "How fast will my site really be?", a: "Every VDS site targets a perfect 100/100 Lighthouse score and sub-second loads, even on mobile. The page you are on right now is a live example." },
      { q: "Can I update the content myself?", a: "Yes. We can include a simple, secure editor so you can manage posts, products and pages without touching code." },
      { q: "Do you use WordPress or a framework?", a: "No. VDS Engine 5 is built with native web technologies and zero heavy frameworks — that is exactly why it is so fast and stable." },
      { q: "Will it work on every device?", a: "Absolutely. Every layout is designed mobile-first and tested across phones, tablets and desktops." },
      { q: "Is the site multilingual?", a: "Yes — like this very demo, your site can ship in several languages with an accessible language switcher." },
      { q: "What happens after launch?", a: "You own 100% of your site. We offer optional support and improvements, but there is no lock-in and no mandatory monthly fee." },
    ],
  },
  finalCta: {
    title: "Ready for a website that sells while you sleep?",
    lead: "Let's build something fast, beautiful and unmistakably yours.",
    primary: "Start your project",
    secondary: "Book a call",
    microcopy: "Reply within 24h · No obligation",
  },
  footer: {
    brand: "VDS",
    tagline: "Premium vanilla web engine. Ultra-fast, studio-grade websites that you fully own.",
    columns: [
      { title: "Product", links: [{ label: "Speed", href: "#velocita" }, { label: "Showcase", href: "#portfolio" }, { label: "Packages", href: "#prezzi" }, { label: "FAQ", href: "#faq" }] },
      { title: "Company", links: [{ label: "Process", href: "#processo" }, { label: "News", href: "#news" }, { label: "Showcase", href: "#portfolio" }, { label: "Contact", href: "#contatto" }] },
      { title: "Legal", links: [{ label: "Privacy", legal: "privacy" }, { label: "Cookies", legal: "cookies" }, { label: "Terms", legal: "terms" }, { label: "Cookie settings", cookieManage: true }] },
    ],
    legal: "© 2026 VDS Engine 5 — Crafted with vanilla code, zero frameworks.",
    contact: {
      title: "Contact",
      description: "",
      whatsappLabel: "WhatsApp",
    },
    social: {
      linkedin: "LinkedIn — Giuseppe Allocca",
      github: "GitHub — pinolissimo",
      whatsapp: "Chat on WhatsApp",
      website: "Visit visualdesignstudio.es",
      editor: "Posts editor",
    },
  },
  cookieConsent: {
    title: "Cookie consent",
    message: "We use cookies and similar storage to run this site. Essential cookies remember your language, theme, and consent choice. Optional categories below are shown for GDPR compliance — this demo does not load analytics or marketing trackers even if you enable them.",
    acceptAll: "Accept all",
    essentialOnly: "Reject non-essential",
    savePreferences: "Save preferences",
    customize: "Customize",
    policyLabel: "Read full cookie policy",
    categoriesLabel: "Cookie categories",
    legalNavLabel: "Legal documents",
    legalLinks: { privacy: "Privacy Policy", cookies: "Cookie Policy", terms: "Terms of Service" },
    categories: {
      essential: {
        label: "Necessary",
        desc: "Required for language, theme, and storing your consent. Always active.",
      },
      analytics: {
        label: "Analytics",
        desc: "Would measure visits and performance. Not used in this demo — preference is stored only.",
      },
      marketing: {
        label: "Marketing & preferences",
        desc: "Would personalize content or ads. Not used in this demo — preference is stored only.",
      },
    },
  },
  legal: {
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: 24 June 2026",
      closeLabel: "Close",
      sections: [
        { heading: "1. Data controller", body: "VDS Engine 5 Demo (illustrative site). For production deployments, the data controller is the website owner identified in the site imprint." },
        { heading: "2. What we process", body: "This demo stores only technical preferences in your browser (language, theme, cookie consent) via localStorage. We do not collect personal data, run analytics, or share data with third parties." },
        { heading: "3. Legal basis (GDPR)", body: "Essential preferences are processed on the basis of legitimate interest (Art. 6(1)(f) GDPR) to provide a functional multilingual experience. Optional preferences, if any, rely on your consent (Art. 6(1)(a) GDPR), which you may withdraw at any time." },
        { heading: "4. Retention", body: "Browser-stored preferences remain until you clear site data or change your choices. No server-side profiles are created in this demo." },
        { heading: "5. Your rights", body: "Under the GDPR you may request access, rectification, erasure, restriction, portability, and object to processing. Contact the site owner to exercise these rights. You may also lodge a complaint with your supervisory authority." },
        { heading: "6. International transfers", body: "This static demo does not transfer personal data outside the EU/EEA. Production sites must document any transfers and appropriate safeguards." },
      ],
    },
    cookies: {
      title: "Cookie Policy",
      updated: "Last updated: 24 June 2026",
      closeLabel: "Close",
      sections: [
        { heading: "1. What are cookies?", body: "Cookies and similar technologies are small files or storage entries used to remember settings and improve your visit. EU ePrivacy rules require informed consent for non-essential cookies." },
        { heading: "2. Cookie categories", body: "Necessary (always active): language (vds-lang), theme (vds-theme), consent memory (vds-cookie-consent).\n\nOptional (consent required):\n• Analytics — not loaded in this demo\n• Marketing & preferences — not loaded in this demo\n\nEnabling optional categories stores your choice locally but does not activate third-party trackers on this demo site." },
        { heading: "3. Managing preferences", body: "Use the cookie banner to customize categories, accept all, or reject non-essential cookies. You can reopen preferences anytime via \"Cookie settings\" in the footer. You may also clear site data in your browser." },
        { heading: "4. Browser controls", body: "Most browsers let you block or delete cookies. Blocking essential storage may affect language, theme, and consent memory on return visits." },
      ],
    },
    terms: {
      title: "Terms of Service",
      updated: "Last updated: 24 June 2026",
      closeLabel: "Close",
      sections: [
        { heading: "1. Purpose of this demo", body: "This website showcases VDS Engine 5 capabilities. Content, pricing, testimonials, and portfolio items are illustrative and do not constitute a binding commercial offer." },
        { heading: "2. Acceptable use", body: "You may browse and evaluate the demo for personal or business assessment. Automated scraping, security testing without permission, and attempts to disrupt the service are not permitted." },
        { heading: "3. Intellectual property", body: "VDS Engine 5, its components, branding, and demo assets remain the property of their respective owners. No licence is granted except for normal viewing of the public demo." },
        { heading: "4. Disclaimer", body: "The demo is provided \"as is\" without warranties. We are not liable for decisions made solely on the basis of demo content. Production sites require separate agreements and legal review." },
        { heading: "5. Governing law", body: "For EU users, mandatory consumer protections apply. Otherwise, these illustrative terms follow EU/Italian commercial practice; production contracts supersede this demo text." },
        { heading: "6. Contact", body: "For project enquiries, use the contact section on this page. For privacy matters, refer to the Privacy Policy." },
      ],
    },
  },
  fab: {
    backTop: "Back to top",
    whatsapp: "Chat on WhatsApp",
  },
};

/* ============================ ESPAÑOL ============================ */
const ES = {
  meta: {
    title: "VDS Engine 5 — Webs tan rápidas como una app, con diseño premium en cada pantalla",
    description: "VDS Engine 5 crea webs ultrarrápidas con calidad de estudio profesional y cero frameworks pesados. Premium, accesible y multilingüe. La página que estás leyendo es la prueba.",
  },
  nav: {
    links: [
      { label: "Velocidad", href: "#velocita" },
      { label: "Proyectos", href: "#portfolio" },
      { label: "Paquetes", href: "#prezzi" },
      { label: "Noticias", href: "#news" },
      { label: "FAQ", href: "#faq" },
    ],
    cta: { label: "Empieza tu proyecto", href: "#contatto" },
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
    menuLabel: "Menú de navegación",
  },
  hero: {
    eyebrow: "El motor web vanilla premium",
    titleHtml: "Webs que se sienten <span class='vds-grad'>increíblemente rápidas.</span>",
    subtitle: "VDS Engine 5 crea webs ultrarrápidas con calidad de estudio profesional y cero frameworks pesados. La página que estás leyendo es la prueba — sigue desplazándote y lo notarás.",
    primary: "Empieza tu proyecto",
    secondary: "Ver proyectos",
    counters: ["Puntuación Lighthouse", "Dependencias en runtime", "Tiempo de interacción"],
  },
  problem: {
    eyebrow: "El problema",
    title: "Tu web debería trabajar para ti. No al revés.",
    body: "Páginas lentas, plugins que se rompen, actualizaciones que cuestan una fortuna. Cada segundo de carga es un cliente que se marcha — cada actualización rota es un fin de semana perdido.",
  },
  solution: {
    eyebrow: "La solución",
    title: "Te presentamos VDS Engine 5.",
    lead: "Una arquitectura nacida para la velocidad, diseñada para la belleza y construida para durar.",
    imageAlt: "Escena abstracta: energía de movimiento, geometría de cristal y precisión ordenada para control",
    pillars: [
      { title: "Velocidad", text: "Lighthouse 100. Cargas por debajo del segundo. Sin frameworks pesados. Tus visitantes lo notan al primer toque.", bannerAlt: "Banner abstracto que evoca movimiento y energía relámpago en azul VDS" },
      { title: "Diseño", text: "Estética profesional de alto nivel. Tipografía impecable, animaciones fluidas y modo oscuro nativo. Un diseño que se recuerda.", bannerAlt: "Banner abstracto con geometría de cristal y composición estética refinada" },
      { title: "Control", text: "Cero dependencias externas. Nada que se rompa. Tu web sigue siendo rápida durante años, no meses.", bannerAlt: "Banner abstracto que sugiere precisión, escudo y estabilidad ordenada" },
    ],
  },
  bento: {
    eyebrow: "Bajo el capó",
    title: "Potencia que se puede medir.",
    lead: "Cada capacidad existe para que tu web sea más rápida, segura y fácil de hacer crecer.",
    items: [
      { size: "lg", accent: true, gridArea: "accent", icon: "components", title: "Web Components nativos", text: "Bloques modulares y reutilizables, sin frameworks, que el navegador ejecuta de forma nativa.", metric: "0 KB de framework" },
      { size: "md", gridArea: "host", icon: "selfhost", title: "Todo autoalojado", text: "Fuentes, scripts e imágenes servidos por ti — sin CDNs de terceros, sin rastreo, propiedad total." },
      { size: "sm", gridArea: "dark", icon: "darkmode", title: "Modo oscuro nativo", text: "Claro y oscuro desde un único sistema de tokens." },
      { size: "sm", gridArea: "a11y", icon: "a11y", title: "Accesible por diseño", text: "Listo para teclado, lectores de pantalla y contraste." },
      { size: "md", gridArea: "seo", icon: "seo", title: "SEO y Core Web Vitals", text: "Renderizado estático y métricas perfectas desde el primer día." },
    ],
  },
  compare: {
    eyebrow: "La diferencia",
    title: "VDS frente a la forma habitual.",
    lead: "El mismo contenido. Una experiencia completamente distinta.",
    aLabel: "VDS Engine 5",
    bLabel: "CMS típico + plugins",
    rows: [
      { metric: "Rendimiento Lighthouse", a: "100", b: "61", aPct: 100, bPct: 61 },
      { metric: "Tiempo de carga", note: "menos es mejor", a: "0,6s", b: "3,8s", aPct: 100, bPct: 24 },
      { metric: "Peso de JavaScript", note: "menos es mejor", a: "48 KB", b: "1,2 MB", aPct: 96, bPct: 14 },
      { metric: "Mantenimiento mensual", note: "menos es mejor", a: "0 €", b: "90 €+", aPct: 100, bPct: 18 },
    ],
  },
  portfolio: {
    eyebrow: "Hecho con VDS",
    title: "Un motor. Todos los sectores.",
    lead: "Del inmobiliario de lujo al SaaS — la misma velocidad, adaptada a tu marca.",
    filters: [
      { id: "all", label: "Todos" },
      { id: "realestate", label: "Inmobiliario" },
      { id: "hospitality", label: "Hostelería" },
      { id: "saas", label: "SaaS" },
      { id: "retail", label: "Retail" },
      { id: "corporate", label: "Corporativo" },
    ],
    items: [
      { title: "Villa Costera", tag: "Inmobiliario", alt: "Villa mediterránea de lujo con vistas al mar al atardecer" },
      { title: "Alta Cocina", tag: "Hostelería", alt: "Elegante interior de restaurante de alta cocina de noche" },
      { title: "Plataforma de Analítica", tag: "SaaS", alt: "Interfaz moderna de panel de analítica SaaS" },
      { title: "Tienda Atelier", tag: "Retail", alt: "Interior minimalista de boutique de moda premium" },
      { title: "Grupo Corporativo", tag: "Corporativo", alt: "Edificio de oficinas corporativo de cristal a la hora azul" },
      { title: "Spa y Bienestar", tag: "Hostelería", alt: "Interior sereno de spa y bienestar de lujo" },
    ],
  },
  steps: {
    eyebrow: "Cómo funciona",
    title: "De la idea al lanzamiento en días.",
    lead: "Un proceso claro y tranquilo — siempre sabes qué viene después.",
    steps: [
      { day: "Día 1", title: "Descubrimiento", text: "Conocemos tu marca, tus objetivos y tu público en una llamada enfocada." },
      { day: "Día 2-3", title: "Diseño", text: "Creamos tu layout con el sistema de componentes VDS, adaptado a tu identidad." },
      { day: "Día 4-6", title: "Desarrollo", text: "Montamos tu web — rápida, accesible y perfecta en cada dispositivo." },
      { day: "Día 7", title: "Lanzamiento", text: "Publicamos, medimos los Core Web Vitals y te entregamos una web que vuela." },
    ],
  },
  pricing: {
    eyebrow: "Paquetes",
    title: "Premium, sin las complicaciones premium.",
    lead: "Sin ataduras. Todo es tuyo.",
    note: "Proyectos a medida y e-commerce bajo petición.",
    plans: [
      { name: "Landing", desc: "Una página única de alta conversión que carga al instante.", features: ["1 landing premium", "Hasta 6 secciones", "Responsive y modo oscuro", "Lighthouse 100", "Entrega en 1 semana"], cta: { label: "Empezar", href: "#contatto" } },
      { name: "Business", desc: "Una web completa de varias páginas para hacer crecer tu marca.", features: ["Hasta 6 páginas", "Librería de componentes a medida", "CMS de blog / noticias", "Listo para SEO y analítica", "Entrega prioritaria"], cta: { label: "Empezar", href: "#contatto" }, badge: "Más popular", featured: true },
      { name: "A medida", desc: "E-commerce, plataformas y experiencias a medida.", features: ["Páginas ilimitadas", "E-commerce y carrito", "Generación de imágenes con IA", "Multilingüe", "Soporte dedicado"], cta: { label: "Pedir presupuesto", href: "#contatto" } },
    ],
  },
  testimonials: {
    eyebrow: "Clientes satisfechos",
    title: "Velocidad que se siente. Resultados que se miden.",
    lead: "",
    items: [
      { quote: "Nuestra nueva web carga antes de que la antigua empezara siquiera. Las conversiones han subido y no hemos tocado ni un plugin desde entonces.", author: "Marco De Luca", role: "Fundador, Riviera Estates", initials: "MD", photo: "testimonial-marco-de-luca", alt: "Retrato de Marco De Luca, fundador de Riviera Estates" },
      { quote: "Una interfaz refinada y premium que funciona con la misma fluidez. Por fin nuestro equipo actualiza contenido sin miedo.", author: "Sofía Romero", role: "Responsable de Marketing, Atelier Nord", initials: "SR", photo: "testimonial-sofia-romero", alt: "Retrato de Sofía Romero, responsable de marketing en Atelier Nord" },
      { quote: "100/100 en cada auditoría de Lighthouse. Mis desarrolladores quedaron realmente impresionados.", author: "James Carter", role: "CTO, NorthPeak SaaS", initials: "JC", photo: "testimonial-james-carter", alt: "Retrato de James Carter, CTO de NorthPeak SaaS" },
      { quote: "Por fin controlamos cada píxel sin pelear con un page builder. El lanzamiento fue sencillo.", author: "Aisha Khan", role: "Directora de Diseño, Flux Studio", initials: "AK", photo: "testimonial-aisha-khan", alt: "Retrato de Aisha Khan, directora de diseño en Flux Studio" },
      { quote: "La web carga en 3G antes de que apareciera el spinner del WordPress antiguo. Los clientes lo notan.", author: "Luca Bianchi", role: "CEO, Verde Logistics", initials: "LB", photo: "testimonial-luca-bianchi", alt: "Retrato de Luca Bianchi, CEO de Verde Logistics" },
      { quote: "Diseño limpio, cero peso muerto. Nuestra marca por fin se ve tan premium online como en papel.", author: "Nina Petrova", role: "Directora de Marca, Lumina Co.", initials: "NP", photo: "testimonial-nina-petrova", alt: "Retrato de Nina Petrova, directora de marca en Lumina Co." },
      { quote: "Despliegue multilingüe en una semana. El selector de idioma funciona perfecto en móvil.", author: "Daniel Okafor", role: "Product Manager, Stackline", initials: "DO", photo: "testimonial-daniel-okafor", alt: "Retrato de Daniel Okafor, product manager en Stackline" },
      { quote: "Ahora edito las páginas yo misma — sin plugins, sin caídas, sin facturas sorpresa.", author: "Elena Morales", role: "Fundadora, Casa Sol Spa", initials: "EM", photo: "testimonial-elena-morales", alt: "Retrato de Elena Morales, fundadora de Casa Sol Spa" },
      { quote: "Lighthouse 100 en escritorio y móvil. Eso solo ya convenció a nuestros stakeholders.", author: "Tom Hughes", role: "Creative Lead, Northwind", initials: "TH", photo: "testimonial-tom-hughes", alt: "Retrato de Tom Hughes, creative lead en Northwind" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Todo lo que quieres saber.",
    lead: "",
    items: [
      { q: "¿Cómo de rápida será mi web de verdad?", a: "Cada web VDS busca un Lighthouse perfecto de 100/100 y cargas por debajo del segundo, incluso en móvil. La página en la que estás ahora es un ejemplo real." },
      { q: "¿Puedo actualizar el contenido yo mismo?", a: "Sí. Podemos incluir un editor sencillo y seguro para que gestiones entradas, productos y páginas sin tocar código." },
      { q: "¿Usáis WordPress o algún framework?", a: "No. VDS Engine 5 está construido con tecnologías web nativas y cero frameworks pesados — por eso es tan rápido y estable." },
      { q: "¿Funcionará en todos los dispositivos?", a: "Por supuesto. Cada layout está diseñado mobile-first y probado en móviles, tablets y ordenadores." },
      { q: "¿La web es multilingüe?", a: "Sí — como esta misma demo, tu web puede publicarse en varios idiomas con un selector de idioma accesible." },
      { q: "¿Qué pasa después del lanzamiento?", a: "Eres dueño del 100% de tu web. Ofrecemos soporte y mejoras opcionales, pero sin ataduras ni cuota mensual obligatoria." },
    ],
  },
  finalCta: {
    title: "¿Listo para una web que vende mientras duermes?",
    lead: "Construyamos algo rápido, bello e inconfundiblemente tuyo.",
    primary: "Empieza tu proyecto",
    secondary: "Reserva una llamada",
    microcopy: "Respuesta en 24h · Sin compromiso",
  },
  footer: {
    brand: "VDS",
    tagline: "Motor web vanilla premium. Webs ultrarrápidas con calidad de estudio profesional que son totalmente tuyas.",
    columns: [
      { title: "Producto", links: [{ label: "Velocidad", href: "#velocita" }, { label: "Proyectos", href: "#portfolio" }, { label: "Paquetes", href: "#prezzi" }, { label: "FAQ", href: "#faq" }] },
      { title: "Empresa", links: [{ label: "Proceso", href: "#processo" }, { label: "Noticias", href: "#news" }, { label: "Proyectos", href: "#portfolio" }, { label: "Contacto", href: "#contatto" }] },
      { title: "Legal", links: [{ label: "Privacidad", legal: "privacy" }, { label: "Cookies", legal: "cookies" }, { label: "Términos", legal: "terms" }, { label: "Gestionar cookies", cookieManage: true }] },
    ],
    legal: "© 2026 VDS Engine 5 — Hecho con código vanilla, cero frameworks.",
    contact: {
      title: "Contacto",
      description: "",
      whatsappLabel: "WhatsApp",
    },
    social: {
      linkedin: "LinkedIn — Giuseppe Allocca",
      github: "GitHub — pinolissimo",
      whatsapp: "Chatear por WhatsApp",
      website: "Visitar visualdesignstudio.es",
      editor: "Editor de artículos",
    },
  },
  cookieConsent: {
    title: "Consentimiento de cookies",
    message: "Usamos cookies y almacenamiento similar para operar este sitio. Las esenciales recuerdan idioma, tema y tu elección de consentimiento. Las categorías opcionales cumplen el RGPD — esta demo no carga analítica ni marketing aunque las actives.",
    acceptAll: "Aceptar todo",
    essentialOnly: "Rechazar no esenciales",
    savePreferences: "Guardar preferencias",
    customize: "Personalizar",
    policyLabel: "Leer política de cookies completa",
    categoriesLabel: "Categorías de cookies",
    legalNavLabel: "Documentos legales",
    legalLinks: { privacy: "Política de privacidad", cookies: "Política de cookies", terms: "Términos de servicio" },
    categories: {
      essential: {
        label: "Necesarias",
        desc: "Imprescindibles para idioma, tema y guardar tu consentimiento. Siempre activas.",
      },
      analytics: {
        label: "Analítica",
        desc: "Medirían visitas y rendimiento. No se usan en esta demo — solo se guarda la preferencia.",
      },
      marketing: {
        label: "Marketing y preferencias",
        desc: "Personalizarían contenido o anuncios. No se usan en esta demo — solo se guarda la preferencia.",
      },
    },
  },
  legal: {
    privacy: {
      title: "Política de privacidad",
      updated: "Última actualización: 24 de junio de 2026",
      closeLabel: "Cerrar",
      sections: [
        { heading: "1. Responsable del tratamiento", body: "Demo de VDS Engine 5 (sitio ilustrativo). En producción, el responsable es el titular del sitio indicado en el aviso legal." },
        { heading: "2. Qué tratamos", body: "Esta demo solo guarda preferencias técnicas en tu navegador (idioma, tema, consentimiento de cookies) mediante localStorage. No recopilamos datos personales, analítica ni compartimos datos con terceros." },
        { heading: "3. Base legal (RGPD)", body: "Las preferencias esenciales se tratan por interés legítimo (art. 6.1.f RGPD) para ofrecer una experiencia multilingüe funcional. Las preferencias opcionales, si las hubiera, se basan en tu consentimiento (art. 6.1.a RGPD), revocable en cualquier momento." },
        { heading: "4. Conservación", body: "Las preferencias del navegador permanecen hasta que borres los datos del sitio o cambies tus elecciones. Esta demo no crea perfiles en servidor." },
        { heading: "5. Tus derechos", body: "Según el RGPD puedes solicitar acceso, rectificación, supresión, limitación, portabilidad y oponerte al tratamiento. Contacta con el titular del sitio. También puedes reclamar ante tu autoridad de control." },
        { heading: "6. Transferencias internacionales", body: "Esta demo estática no transfiere datos personales fuera de la UE/EEE. Los sitios en producción deben documentar cualquier transferencia y las garantías aplicables." },
      ],
    },
    cookies: {
      title: "Política de cookies",
      updated: "Última actualización: 24 de junio de 2026",
      closeLabel: "Cerrar",
      sections: [
        { heading: "1. ¿Qué son las cookies?", body: "Las cookies y tecnologías similares son archivos o entradas de almacenamiento que recuerdan ajustes y mejoran tu visita. La normativa ePrivacy de la UE exige consentimiento informado para cookies no esenciales." },
        { heading: "2. Categorías de cookies", body: "Necesarias (siempre activas): idioma (vds-lang), tema (vds-theme), memoria del consentimiento (vds-cookie-consent).\n\nOpcionales (requieren consentimiento):\n• Analítica — no se carga en esta demo\n• Marketing y preferencias — no se carga en esta demo\n\nActivar categorías opcionales guarda tu elección localmente pero no activa rastreadores de terceros en este sitio demo." },
        { heading: "3. Gestionar preferencias", body: "Usa el banner para personalizar categorías, aceptar todo o rechazar las no esenciales. Puedes reabrir las preferencias con \"Gestionar cookies\" en el pie de página. También puedes borrar los datos del sitio en tu navegador." },
        { heading: "4. Controles del navegador", body: "La mayoría de navegadores permiten bloquear o eliminar cookies. Bloquear el almacenamiento esencial puede afectar idioma, tema y memoria del consentimiento." },
      ],
    },
    terms: {
      title: "Términos de servicio",
      updated: "Última actualización: 24 de junio de 2026",
      closeLabel: "Cerrar",
      sections: [
        { heading: "1. Finalidad de la demo", body: "Este sitio muestra las capacidades de VDS Engine 5. Contenidos, precios, testimonios y portfolio son ilustrativos y no constituyen una oferta comercial vinculante." },
        { heading: "2. Uso aceptable", body: "Puedes navegar y evaluar la demo con fines personales o comerciales. No se permite scraping automatizado, pruebas de seguridad sin permiso ni intentos de interrumpir el servicio." },
        { heading: "3. Propiedad intelectual", body: "VDS Engine 5, sus componentes, marca y recursos de la demo pertenecen a sus respectivos titulares. No se concede licencia salvo la visualización normal de la demo pública." },
        { heading: "4. Exención de responsabilidad", body: "La demo se ofrece \"tal cual\" sin garantías. No somos responsables de decisiones basadas únicamente en el contenido de la demo. Los sitios en producción requieren acuerdos y revisión legal aparte." },
        { heading: "5. Ley aplicable", body: "Para usuarios de la UE se aplican las protecciones obligatorias del consumidor. En caso contrario, estos términos ilustrativos siguen la práctica comercial UE/española; los contratos de producción prevalecen." },
        { heading: "6. Contacto", body: "Para consultas de proyecto, usa la sección de contacto. Para privacidad, consulta la Política de privacidad." },
      ],
    },
  },
  fab: {
    backTop: "Volver arriba",
    whatsapp: "Chatear por WhatsApp",
  },
};

/* ============================ ITALIANO ============================ */
const IT = {
  meta: {
    title: "VDS Engine 5 — Siti veloci come un'app, con design premium su ogni schermo",
    description: "VDS Engine 5 crea siti ultra-veloci, di qualità da studio professionale, con zero framework pesanti. Premium, accessibile e multilingua. La pagina che stai leggendo è la prova.",
  },
  nav: {
    links: [
      { label: "Velocità", href: "#velocita" },
      { label: "Progetti", href: "#portfolio" },
      { label: "Pacchetti", href: "#prezzi" },
      { label: "Notizie", href: "#news" },
      { label: "FAQ", href: "#faq" },
    ],
    cta: { label: "Inizia il progetto", href: "#contatto" },
    openMenu: "Apri menu",
    closeMenu: "Chiudi menu",
    menuLabel: "Menu di navigazione",
  },
  hero: {
    eyebrow: "Il motore web vanilla premium",
    titleHtml: "Siti che si sentono <span class='vds-grad'>incredibilmente veloci.</span>",
    subtitle: "VDS Engine 5 crea siti ultra-veloci, di qualità da studio professionale, con zero framework pesanti. La pagina che stai leggendo è la prova — continua a scorrere, lo sentirai.",
    primary: "Inizia il progetto",
    secondary: "Guarda i progetti",
    counters: ["Punteggio Lighthouse", "Dipendenze a runtime", "Tempo di interazione"],
  },
  problem: {
    eyebrow: "Il problema",
    title: "Il tuo sito dovrebbe lavorare per te. Non il contrario.",
    body: "Pagine lente, plugin che si rompono, aggiornamenti che costano una fortuna. Ogni secondo di caricamento è un cliente che se ne va — ogni aggiornamento rotto è un weekend perso.",
  },
  solution: {
    eyebrow: "La soluzione",
    title: "Ti presentiamo VDS Engine 5.",
    lead: "Un'architettura nata per la velocità, pensata per il design, costruita per durare.",
    imageAlt: "Scena astratta: energia del movimento, geometria di vetro e precisione ordinata per il controllo",
    pillars: [
      { title: "Velocità", text: "Lighthouse 100. Caricamenti sotto il secondo. Nessun framework pesante. I tuoi visitatori lo sentono al primo tocco.", bannerAlt: "Banner astratto che evoca movimento ed energia fulminea in blu VDS" },
      { title: "Design", text: "Estetica professionale di alto livello. Tipografia impeccabile, animazioni fluide, dark mode nativo. Un design che resta impresso.", bannerAlt: "Banner astratto con geometria di vetro e composizione estetica raffinata" },
      { title: "Controllo", text: "Zero dipendenze esterne. Niente che si rompe. Il tuo sito resta veloce per anni, non per mesi.", bannerAlt: "Banner astratto che suggerisce precisione, scudo e stabilità ordinata" },
    ],
  },
  bento: {
    eyebrow: "Sotto il cofano",
    title: "Una potenza che puoi misurare.",
    lead: "Ogni funzione esiste per rendere il tuo sito più veloce, sicuro e facile da far crescere.",
    items: [
      { size: "lg", accent: true, gridArea: "accent", icon: "components", title: "Web Components nativi", text: "Blocchi modulari e riutilizzabili, senza framework, eseguiti nativamente dal browser.", metric: "0 KB di framework" },
      { size: "md", gridArea: "host", icon: "selfhost", title: "Tutto self-hosted", text: "Font, script e immagini serviti da te — nessun CDN di terze parti, nessun tracciamento, proprietà totale." },
      { size: "sm", gridArea: "dark", icon: "darkmode", title: "Dark mode nativo", text: "Chiaro e scuro da un unico sistema di token." },
      { size: "sm", gridArea: "a11y", icon: "a11y", title: "Accessibile per progetto", text: "Pronto per tastiera, screen reader e contrasto." },
      { size: "md", gridArea: "seo", icon: "seo", title: "SEO e Core Web Vitals", text: "Rendering statico e metriche perfette fin da subito." },
    ],
  },
  compare: {
    eyebrow: "La differenza",
    title: "VDS contro il modo solito.",
    lead: "Stesso contenuto. Un'esperienza completamente diversa.",
    aLabel: "VDS Engine 5",
    bLabel: "CMS tipico + plugin",
    rows: [
      { metric: "Performance Lighthouse", a: "100", b: "61", aPct: 100, bPct: 61 },
      { metric: "Tempo di caricamento", note: "meno è meglio", a: "0,6s", b: "3,8s", aPct: 100, bPct: 24 },
      { metric: "Peso del JavaScript", note: "meno è meglio", a: "48 KB", b: "1,2 MB", aPct: 96, bPct: 14 },
      { metric: "Manutenzione mensile", note: "meno è meglio", a: "0 €", b: "90 €+", aPct: 100, bPct: 18 },
    ],
  },
  portfolio: {
    eyebrow: "Realizzato con VDS",
    title: "Un motore. Ogni settore.",
    lead: "Dal real estate di lusso al SaaS — la stessa velocità, su misura per il tuo brand.",
    filters: [
      { id: "all", label: "Tutti" },
      { id: "realestate", label: "Immobiliare" },
      { id: "hospitality", label: "Ospitalità" },
      { id: "saas", label: "SaaS" },
      { id: "retail", label: "Retail" },
      { id: "corporate", label: "Aziendale" },
    ],
    items: [
      { title: "Villa sul Mare", tag: "Immobiliare", alt: "Villa mediterranea di lusso con vista mare al tramonto" },
      { title: "Alta Cucina", tag: "Ospitalità", alt: "Elegante interno di ristorante gourmet di sera" },
      { title: "Piattaforma Analytics", tag: "SaaS", alt: "Interfaccia moderna di dashboard analytics SaaS" },
      { title: "Atelier Store", tag: "Retail", alt: "Interno minimalista di boutique di moda premium" },
      { title: "Gruppo Aziendale", tag: "Aziendale", alt: "Moderno edificio per uffici in vetro nell'ora blu" },
      { title: "Spa & Wellness", tag: "Ospitalità", alt: "Sereno interno di spa e centro benessere di lusso" },
    ],
  },
  steps: {
    eyebrow: "Come funziona",
    title: "Dall'idea online in pochi giorni.",
    lead: "Un processo chiaro e sereno — sai sempre cosa succede dopo.",
    steps: [
      { day: "Giorno 1", title: "Scoperta", text: "Conosciamo il tuo brand, i tuoi obiettivi e il tuo pubblico in una call mirata." },
      { day: "Giorno 2-3", title: "Design", text: "Creiamo il tuo layout con il sistema di componenti VDS, su misura per la tua identità." },
      { day: "Giorno 4-6", title: "Sviluppo", text: "Assembliamo il tuo sito — veloce, accessibile e perfetto su ogni dispositivo." },
      { day: "Giorno 7", title: "Lancio", text: "Pubblichiamo, misuriamo i Core Web Vitals e ti consegniamo un sito che vola." },
    ],
  },
  pricing: {
    eyebrow: "Pacchetti",
    title: "Premium, senza le complicazioni premium.",
    lead: "Nessun vincolo. Tutto è tuo.",
    note: "Progetti su misura ed e-commerce su richiesta.",
    plans: [
      { name: "Landing", desc: "Una singola pagina ad alta conversione che carica all'istante.", features: ["1 landing premium", "Fino a 6 sezioni", "Responsive e dark mode", "Lighthouse 100", "Consegna in 1 settimana"], cta: { label: "Inizia ora", href: "#contatto" } },
      { name: "Business", desc: "Un sito completo multi-pagina per far crescere il tuo brand.", features: ["Fino a 6 pagine", "Libreria di componenti su misura", "CMS blog / news", "Pronto per SEO e analytics", "Consegna prioritaria"], cta: { label: "Inizia ora", href: "#contatto" }, badge: "Più scelto", featured: true },
      { name: "Su misura", desc: "E-commerce, piattaforme ed esperienze su misura.", features: ["Pagine illimitate", "E-commerce e carrello", "Generazione immagini con IA", "Multilingua", "Supporto dedicato"], cta: { label: "Richiedi un preventivo", href: "#contatto" } },
    ],
  },
  testimonials: {
    eyebrow: "Amato dai clienti",
    title: "Una velocità che si sente. Risultati che si misurano.",
    lead: "",
    items: [
      { quote: "Il nuovo sito carica prima ancora che il vecchio partisse. Le conversioni sono salite e da allora non abbiamo toccato un solo plugin.", author: "Marco De Luca", role: "Fondatore, Riviera Estates", initials: "MD", photo: "testimonial-marco-de-luca", alt: "Ritratto di Marco De Luca, fondatore di Riviera Estates" },
      { quote: "Un'interfaccia raffinata e premium che funziona con la stessa fluidità. Finalmente il team aggiorna i contenuti senza paura.", author: "Sofia Romero", role: "Marketing Lead, Atelier Nord", initials: "SR", photo: "testimonial-sofia-romero", alt: "Ritratto di Sofia Romero, Marketing Lead di Atelier Nord" },
      { quote: "100/100 in ogni audit Lighthouse. I miei sviluppatori sono rimasti davvero colpiti.", author: "James Carter", role: "CTO, NorthPeak SaaS", initials: "JC", photo: "testimonial-james-carter", alt: "Ritratto di James Carter, CTO di NorthPeak SaaS" },
      { quote: "Finalmente controlliamo ogni pixel senza combattere con un page builder. Il lancio è stato effortless.", author: "Aisha Khan", role: "Design Director, Flux Studio", initials: "AK", photo: "testimonial-aisha-khan", alt: "Ritratto di Aisha Khan, Design Director di Flux Studio" },
      { quote: "Il sito carica in 3G prima ancora che apparisse lo spinner del vecchio WordPress. I clienti se ne accorgono.", author: "Luca Bianchi", role: "CEO, Verde Logistics", initials: "LB", photo: "testimonial-luca-bianchi", alt: "Ritratto di Luca Bianchi, CEO di Verde Logistics" },
      { quote: "Design pulito, zero bloat. Il nostro brand finalmente sembra premium anche online.", author: "Nina Petrova", role: "Head of Brand, Lumina Co.", initials: "NP", photo: "testimonial-nina-petrova", alt: "Ritratto di Nina Petrova, Head of Brand di Lumina Co." },
      { quote: "Rollout multilingua in una settimana. Lo switch lingua è impeccabile su mobile.", author: "Daniel Okafor", role: "Product Manager, Stackline", initials: "DO", photo: "testimonial-daniel-okafor", alt: "Ritratto di Daniel Okafor, Product Manager di Stackline" },
      { quote: "Ora modifico le pagine da sola — niente plugin, niente crash, niente bollette a sorpresa.", author: "Elena Morales", role: "Fondatrice, Casa Sol Spa", initials: "EM", photo: "testimonial-elena-morales", alt: "Ritratto di Elena Morales, fondatrice di Casa Sol Spa" },
      { quote: "Lighthouse 100 su desktop e mobile. Solo quello ha convinto gli stakeholder.", author: "Tom Hughes", role: "Creative Lead, Northwind", initials: "TH", photo: "testimonial-tom-hughes", alt: "Ritratto di Tom Hughes, Creative Lead di Northwind" },
    ],
  },
  faq: {
    eyebrow: "FAQ",
    title: "Tutto quello che vuoi sapere.",
    lead: "",
    items: [
      { q: "Quanto sarà veloce davvero il mio sito?", a: "Ogni sito VDS punta a un Lighthouse perfetto di 100/100 e a caricamenti sotto il secondo, anche su mobile. La pagina su cui ti trovi ora è un esempio reale." },
      { q: "Posso aggiornare i contenuti da solo?", a: "Sì. Possiamo includere un editor semplice e sicuro per gestire articoli, prodotti e pagine senza toccare il codice." },
      { q: "Usate WordPress o un framework?", a: "No. VDS Engine 5 è costruito con tecnologie web native e zero framework pesanti — è proprio per questo che è così veloce e stabile." },
      { q: "Funzionerà su ogni dispositivo?", a: "Assolutamente. Ogni layout è progettato mobile-first e testato su smartphone, tablet e desktop." },
      { q: "Il sito è multilingua?", a: "Sì — come questa stessa demo, il tuo sito può essere pubblicato in più lingue con un selettore di lingua accessibile." },
      { q: "Cosa succede dopo il lancio?", a: "Sei proprietario del 100% del tuo sito. Offriamo supporto e migliorie opzionali, ma senza vincoli e senza canone mensile obbligatorio." },
    ],
  },
  finalCta: {
    title: "Pronto per un sito che vende mentre dormi?",
    lead: "Costruiamo qualcosa di veloce, bello e inconfondibilmente tuo.",
    primary: "Inizia il progetto",
    secondary: "Prenota una call",
    microcopy: "Risposta entro 24h · Senza impegno",
  },
  footer: {
    brand: "VDS",
    tagline: "Motore web vanilla premium. Siti ultra-veloci da studio professionale, totalmente tuoi.",
    columns: [
      { title: "Prodotto", links: [{ label: "Velocità", href: "#velocita" }, { label: "Progetti", href: "#portfolio" }, { label: "Pacchetti", href: "#prezzi" }, { label: "FAQ", href: "#faq" }] },
      { title: "Azienda", links: [{ label: "Processo", href: "#processo" }, { label: "Notizie", href: "#news" }, { label: "Progetti", href: "#portfolio" }, { label: "Contatti", href: "#contatto" }] },
      { title: "Legale", links: [{ label: "Privacy", legal: "privacy" }, { label: "Cookie", legal: "cookies" }, { label: "Termini", legal: "terms" }, { label: "Gestisci cookie", cookieManage: true }] },
    ],
    legal: "© 2026 VDS Engine 5 — Realizzato con codice vanilla, zero framework.",
    contact: {
      title: "Contatti",
      description: "",
      whatsappLabel: "WhatsApp",
    },
    social: {
      linkedin: "LinkedIn — Giuseppe Allocca",
      github: "GitHub — pinolissimo",
      whatsapp: "Chatta su WhatsApp",
      website: "Visita visualdesignstudio.es",
      editor: "Editor articoli",
    },
  },
  cookieConsent: {
    title: "Consenso cookie",
    message: "Utilizziamo cookie e storage simili per far funzionare il sito. Quelli necessari ricordano lingua, tema e la tua scelta di consenso. Le categorie opzionali rispettano il GDPR — questa demo non carica analytics né marketing anche se li abiliti.",
    acceptAll: "Accetta tutto",
    essentialOnly: "Rifiuta non essenziali",
    savePreferences: "Salva preferenze",
    customize: "Personalizza",
    policyLabel: "Leggi l'informativa cookie completa",
    categoriesLabel: "Categorie cookie",
    legalNavLabel: "Documenti legali",
    legalLinks: { privacy: "Informativa privacy", cookies: "Informativa cookie", terms: "Termini di servizio" },
    categories: {
      essential: {
        label: "Necessari",
        desc: "Indispensabili per lingua, tema e memorizzare il consenso. Sempre attivi.",
      },
      analytics: {
        label: "Analytics",
        desc: "Misurerebbero visite e prestazioni. Non usati in questa demo — si salva solo la preferenza.",
      },
      marketing: {
        label: "Marketing e preferenze",
        desc: "Personalizzerebbero contenuti o annunci. Non usati in questa demo — si salva solo la preferenza.",
      },
    },
  },
  legal: {
    privacy: {
      title: "Informativa sulla privacy",
      updated: "Ultimo aggiornamento: 24 giugno 2026",
      closeLabel: "Chiudi",
      sections: [
        { heading: "1. Titolare del trattamento", body: "Demo VDS Engine 5 (sito dimostrativo). In produzione, il titolare è il proprietario del sito indicato nell'imprint." },
        { heading: "2. Dati trattati", body: "Questa demo memorizza solo preferenze tecniche nel browser (lingua, tema, consenso cookie) tramite localStorage. Non raccogliamo dati personali, analytics né condividiamo dati con terze parti." },
        { heading: "3. Base giuridica (GDPR)", body: "Le preferenze essenziali sono trattate per legittimo interesse (art. 6(1)(f) GDPR) per offrire un'esperienza multilingue funzionale. Eventuali preferenze opzionali si basano sul consenso (art. 6(1)(a) GDPR), revocabile in qualsiasi momento." },
        { heading: "4. Conservazione", body: "Le preferenze nel browser restano finché non cancelli i dati del sito o modifichi le scelte. Nessun profilo lato server viene creato in questa demo." },
        { heading: "5. I tuoi diritti", body: "Ai sensi del GDPR puoi richiedere accesso, rettifica, cancellazione, limitazione, portabilità e opporti al trattamento. Contatta il titolare del sito. Puoi anche reclamare presso il Garante per la protezione dei dati personali." },
        { heading: "6. Trasferimenti internazionali", body: "Questa demo statica non trasferisce dati personali fuori da UE/SEE. I siti in produzione devono documentare eventuali trasferimenti e le garanzie applicabili." },
      ],
    },
    cookies: {
      title: "Informativa sui cookie",
      updated: "Ultimo aggiornamento: 24 giugno 2026",
      closeLabel: "Chiudi",
      sections: [
        { heading: "1. Cosa sono i cookie", body: "Cookie e tecnologie simili sono file o voci di archiviazione che ricordano impostazioni e migliorano la navigazione. Le norme ePrivacy UE richiedono consenso informato per i cookie non essenziali." },
        { heading: "2. Categorie cookie", body: "Necessari (sempre attivi): lingua (vds-lang), tema (vds-theme), memoria del consenso (vds-cookie-consent).\n\nOpzionali (richiedono consenso):\n• Analytics — non caricati in questa demo\n• Marketing e preferenze — non caricati in questa demo\n\nAbilitare le categorie opzionali salva la scelta in locale ma non attiva tracker di terze parti su questo sito demo." },
        { heading: "3. Gestione preferenze", body: "Usa il banner per personalizzare le categorie, accettare tutto o rifiutare i non essenziali. Puoi riaprire le preferenze con \"Gestisci cookie\" nel footer. Puoi anche cancellare i dati del sito dal browser." },
        { heading: "4. Controlli del browser", body: "La maggior parte dei browser consente di bloccare o eliminare i cookie. Bloccare lo storage essenziale può influire su lingua, tema e memoria del consenso alle visite successive." },
      ],
    },
    terms: {
      title: "Termini di servizio",
      updated: "Ultimo aggiornamento: 24 giugno 2026",
      closeLabel: "Chiudi",
      sections: [
        { heading: "1. Scopo della demo", body: "Questo sito presenta le capacità di VDS Engine 5. Contenuti, prezzi, testimonianze e portfolio sono dimostrativi e non costituiscono un'offerta commerciale vincolante." },
        { heading: "2. Uso consentito", body: "Puoi navigare e valutare la demo per scopi personali o commerciali. Non sono ammessi scraping automatizzato, test di sicurezza senza autorizzazione o tentativi di interrompere il servizio." },
        { heading: "3. Proprietà intellettuale", body: "VDS Engine 5, i suoi componenti, il branding e gli asset della demo restano di proprietà dei rispettivi titolari. Nessuna licenza è concessa oltre alla normale visualizzazione della demo pubblica." },
        { heading: "4. Esclusione di garanzia", body: "La demo è fornita \"così com'è\" senza garanzie. Non siamo responsabili per decisioni basate solo sui contenuti dimostrativi. I siti in produzione richiedono accordi e revisione legale separati." },
        { heading: "5. Legge applicabile", body: "Per gli utenti UE si applicano le tutele obbligatorie del consumatore. Altrimenti, questi termini illustrativi seguono la prassi commerciale UE/italiana; i contratti di produzione prevalgono su questo testo." },
        { heading: "6. Contatti", body: "Per richieste di progetto, usa la sezione contatti. Per la privacy, consulta l'Informativa sulla privacy." },
      ],
    },
  },
  fab: {
    backTop: "Torna su",
    whatsapp: "Chatta su WhatsApp",
  },
};

export const DICT = { en: EN, es: ES, it: IT };

/** Resolve a dotted path (e.g. "solution.pillars.0.title") inside a dict. */
export function resolvePath(obj, path) {
  return path.split(".").reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

/** Pick a supported language from a raw value (e.g. navigator.language). */
export function normalizeLang(raw) {
  if (!raw) return null;
  const code = String(raw).toLowerCase().slice(0, 2);
  return SUPPORTED.includes(code) ? code : null;
}

/**
 * Detect visitor language from navigator.languages / navigator.language.
 * Maps it/it-IT → it, es/es-ES → es, default en. Used on first visit only
 * (main.js respects an existing localStorage `vds-lang` override).
 */
export function detectBrowserLang() {
  const list = (typeof navigator !== "undefined" && navigator.languages && navigator.languages.length)
    ? navigator.languages
    : (typeof navigator !== "undefined" && navigator.language ? [navigator.language] : []);
  for (const raw of list) {
    const n = normalizeLang(raw);
    if (n) return n;
  }
  return DEFAULT_LANG;
}

/** Merge localized portfolio text with static image metadata. */
export function buildPortfolio(langData) {
  const items = (langData.portfolio.items || []).map((it, i) => ({
    ...STATIC.portfolioImages[i],
    ...it,
  }));
  return { filters: langData.portfolio.filters, items };
}

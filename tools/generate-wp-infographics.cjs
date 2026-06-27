#!/usr/bin/env node
"use strict";

/**
 * generate-wp-infographics.cjs — SVG + WebP infographics for WP1–WP7
 * Run: node tools/generate-wp-infographics.cjs
 */

const fs = require("fs");
const path = require("path");
const { stripTags } = require("./wp-html-clean.cjs");

const ROOT = path.resolve(__dirname, "..");
const SHARP_PATH = path.resolve(ROOT, "..", "VDS-DEMO", "node_modules", "sharp");
const OUT_DIR = path.join(ROOT, "assets/images/work-packages");
const SVG_DIR = path.join(OUT_DIR, "svg");
const W = 800;
const H = 500;

const F4P = {
  blue: "#1370B7",
  yellow: "#FFB12C",
  green: "#94C125",
  orange: "#EF752D",
  cyan: "#00BAD1",
};

const WP_ACCENTS = ["#1370B7", "#1a8fd4", "#0d5a94", "#2d9cdb", "#1565a8", "#0e6e3a", "#6b4fa0"];

const ICONS = {
  management: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 2v6h6M9 13h6M9 17h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  strategy: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="3" fill="currentColor"/>',
  alignment: '<path d="M4 7h16M4 12h10M4 17h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 10l3 2-3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  innovation: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  widening: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" fill="none" stroke="currentColor" stroke-width="2"/>',
  sustainability: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  dissemination: '<path d="M3 11v2a4 4 0 0 0 4 4h12M7 15l-4-4 4-4M21 5v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  research: '<path d="M2 20l8-8M14 6l4 4M10 10l4 4M18 2l4 4-2 2-4-4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  data: '<ellipse cx="12" cy="5" rx="9" ry="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3" fill="none" stroke="currentColor" stroke-width="2"/>',
  communication: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
};

const WP_ICON_SETS = [
  ["management", "communication", "strategy"],
  ["strategy", "research", "alignment"],
  ["alignment", "data", "strategy"],
  ["innovation", "research", "widening"],
  ["widening", "alignment", "management"],
  ["sustainability", "research", "data"],
  ["dissemination", "communication", "innovation"],
];

function loadSharp() {
  if (!fs.existsSync(SHARP_PATH)) {
    console.error("sharp not found — run npm install in VDS-DEMO");
    process.exit(1);
  }
  return require(SHARP_PATH);
}

function loadRawPages() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, "import/raw/pages.json"), "utf8"));
}

function parseFlipBoxes(raw) {
  const chunks = String(raw || "").split(/data-widget_type="flip-box\.default"/i).slice(1);
  return chunks
    .map((chunk) => {
      const numM = chunk.match(/flip-box__layer__title">\s*WP\s*(\d+)/i);
      const shortM = chunk.match(/flip-box__front[\s\S]*?flip-box__layer__description">\s*([^<]+?)\s*<\/div>/i);
      const backTitleM = chunk.match(/flip-box__back[\s\S]*?flip-box__layer__title">\s*([^<]+?)\s*<\/h3>/i);
      const bodyM = chunk.match(
        /flip-box__back[\s\S]*?flip-box__layer__description">\s*([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i
      );
      const body = bodyM?.[1] || "";
      const bullets = [...body.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
        .map((m) => stripTags(m[1]).replace(/\s+/g, " ").trim())
        .filter(Boolean);
      return {
        num: numM ? parseInt(numM[1], 10) : 0,
        shortTitle: stripTags(shortM?.[1] || ""),
        title: stripTags(backTitleM?.[1] || shortM?.[1] || ""),
        bullets,
      };
    })
    .filter((b) => b.num > 0)
    .sort((a, b) => a.num - b.num);
}

function escSvg(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shorten(text, max = 72) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max).replace(/\s+\S*$/, "");
  return `${cut}…`;
}

function wrapLines(text, maxChars, maxLines) {
  const words = String(text || "").replace(/\s+/g, " ").trim().split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
      if (lines.length >= maxLines) break;
    } else {
      line = next;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (words.join(" ").length > lines.join(" ").length && lines.length) {
    const last = lines[lines.length - 1];
    if (last.length > maxChars - 1) lines[lines.length - 1] = shorten(last, maxChars);
    else lines[lines.length - 1] = `${last}…`;
  }
  return lines.slice(0, maxLines);
}

function iconSvg(name, x, y, size, color) {
  const inner = ICONS[name] || ICONS.management;
  const scale = size / 24;
  return `<g transform="translate(${x},${y}) scale(${scale})" color="${color}">${inner}</g>`;
}

function buildSvg(wp, accent, iconNames) {
  const titleLines = wrapLines(wp.title, 28, 3);
  const bullets = wp.bullets.slice(0, 3).map((b) => shorten(b, 68));
  while (bullets.length < 2 && wp.bullets.length > bullets.length) {
    bullets.push(shorten(wp.bullets[bullets.length], 68));
  }
  if (!bullets.length) bullets.push(shorten(wp.shortTitle || wp.title, 68));

  const titleY = 88;
  const titleBlock = titleLines
    .map((ln, i) => `<tspan x="200" dy="${i === 0 ? 0 : 34}">${escSvg(ln)}</tspan>`)
    .join("");

  const bulletStartY = 210;
  const bulletRows = bullets
    .map((b, i) => {
      const y = bulletStartY + i * 72;
      const icon = iconNames[i % iconNames.length];
      return `
    ${iconSvg(icon, 200, y - 18, 28, accent)}
    <circle cx="248" cy="${y - 4}" r="4" fill="${accent}"/>
    <text x="262" y="${y}" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="17" fill="#2c3e50">${escSvg(b)}</text>`;
    })
    .join("");

  const decoColors = [F4P.cyan, F4P.yellow, F4P.green, F4P.orange];

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="WP${wp.num} ${escSvg(wp.title)}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f8fbff"/>
      <stop offset="55%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#eef6fc"/>
    </linearGradient>
    <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${accent}"/>
      <stop offset="50%" stop-color="${F4P.cyan}"/>
      <stop offset="100%" stop-color="${F4P.yellow}"/>
    </linearGradient>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="${accent}" flood-opacity="0.18"/>
    </filter>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)" rx="20"/>
  <rect x="0" y="0" width="${W}" height="8" fill="url(#accentBar)" rx="20"/>
  <circle cx="720" cy="80" r="46" fill="${decoColors[0]}" opacity="0.12"/>
  <circle cx="760" cy="420" r="64" fill="${decoColors[1]}" opacity="0.1"/>
  <rect x="640" y="300" width="90" height="90" rx="18" fill="${decoColors[2]}" opacity="0.12" transform="rotate(18 685 345)"/>
  <g filter="url(#shadow)">
    <rect x="36" y="36" width="128" height="128" rx="24" fill="${accent}"/>
    <text x="100" y="88" text-anchor="middle" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="22" font-weight="700" fill="#ffffff" letter-spacing="2">WP</text>
    <text x="100" y="132" text-anchor="middle" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="44" font-weight="800" fill="#ffffff">${wp.num}</text>
  </g>
  <text x="200" y="${titleY}" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="28" font-weight="700" fill="${accent}">${titleBlock}</text>
  <line x1="200" y1="175" x2="760" y2="175" stroke="${accent}" stroke-width="2" opacity="0.25"/>
  ${bulletRows}
  <g transform="translate(620,360)">
    ${iconSvg(iconNames[0], 0, 0, 36, F4P.orange)}
    ${iconSvg(iconNames[1], 56, 0, 36, F4P.green)}
    ${iconSvg(iconNames[2] || iconNames[0], 112, 0, 36, F4P.cyan)}
  </g>
  <text x="40" y="${H - 28}" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="13" font-weight="600" fill="#8899aa" letter-spacing="0.08em">FUTURE4PRIMA</text>
  <text x="${W - 40}" y="${H - 28}" text-anchor="end" font-family="Segoe UI, Helvetica Neue, Arial, sans-serif" font-size="13" fill="#8899aa">Work Package ${wp.num}</text>
</svg>`;
}

async function main() {
  const sharp = loadSharp();
  const pages = loadRawPages();
  const rawWp = pages.find((p) => p.slug === "work-packages" && p.status === "publish")?.content?.rendered || "";
  const wps = parseFlipBoxes(rawWp);

  if (!wps.length) {
    console.error("No work packages found in import/raw/pages.json");
    process.exit(1);
  }

  fs.mkdirSync(SVG_DIR, { recursive: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  for (const wp of wps) {
    const accent = WP_ACCENTS[(wp.num - 1) % WP_ACCENTS.length];
    const icons = WP_ICON_SETS[(wp.num - 1) % WP_ICON_SETS.length];
    const svg = buildSvg(wp, accent, icons);
    const svgPath = path.join(SVG_DIR, `wp${wp.num}.svg`);
    const webpPath = path.join(OUT_DIR, `wp${wp.num}.webp`);

    fs.writeFileSync(svgPath, svg, "utf8");
    await sharp(Buffer.from(svg), { density: 144 })
      .resize(W, H, { fit: "fill" })
      .webp({ quality: 86, effort: 4 })
      .toFile(webpPath);

    console.log(`  wp${wp.num}.webp — ${wp.title}`);
  }

  console.log(`\nDone — ${wps.length} infographics in assets/images/work-packages/`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

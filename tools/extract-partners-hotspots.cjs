#!/usr/bin/env node
"use strict";

/**
 * Extract partner map hotspots from Elementor WP export.
 * Run: node tools/extract-partners-hotspots.cjs
 */

const fs = require("fs");
const path = require("path");
const { decodeEntities, rasterToWebpPath } = require("./wp-html-clean.cjs");

const ROOT = path.resolve(__dirname, "..");
const PAGES = path.join(ROOT, "import/raw/pages.json");
const OUT = path.join(ROOT, "data/partners-hotspots.json");

function parseHotspots(raw) {
  const m =
    String(raw || "").match(/data-widget_type="hotspot\.default"[^>]*data-settings="([^"]+)"/i) ||
    String(raw || "").match(/data-settings="(\{&quot;hotspot&quot;[\s\S]*?)"\s+data-widget_type="hotspot\.default"/i);
  if (!m) return [];
  try {
    const data = JSON.parse(decodeEntities(m[1]));
    return (data.hotspot || [])
      .map((h, i) => {
        const left = h.hotspot_offset_x?.size ?? h.hotspot_offset_x?.sizes?.default ?? 0;
        const top = h.hotspot_offset_y?.size ?? h.hotspot_offset_y?.sizes?.default ?? 0;
        const id = String(h._id || h.hotspot_label || `partner-${i + 1}`)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        return {
          id,
          name: String(h.hotspot_label || "").trim(),
          url: h.hotspot_link?.url || "",
          left: Number(left),
          top: Number(top),
        };
      })
      .filter((h) => h.name);
  } catch (_) {
    return [];
  }
}

function main() {
  const pages = JSON.parse(fs.readFileSync(PAGES, "utf8"));
  const overview = pages.find((p) => p.slug === "overview" && p.status === "publish");
  const raw = overview?.content?.rendered || "";
  const partners = parseHotspots(raw);

  const payload = {
    mapSrc: rasterToWebpPath("assets/imported/mappa-partners.png"),
    mapWidth: 1441,
    mapHeight: 839,
    partners,
  };

  fs.writeFileSync(OUT, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Wrote ${OUT}`);
  console.log(`  partners: ${partners.length}`);
  partners.forEach((p) => console.log(`    ${p.name} @ ${p.left}%, ${p.top}%`));
}

main();

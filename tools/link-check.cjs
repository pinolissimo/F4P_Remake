#!/usr/bin/env node
"use strict";

/**
 * link-check.cjs — scans HTML for broken local href/src
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const issues = [];

function walk(dir, files = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory() && e.name !== "node_modules" && e.name !== "import") walk(p, files);
    else if (e.isFile() && /\.html$/i.test(e.name)) files.push(p);
  }
  return files;
}

function checkRef(from, ref, baseHref = "") {
  if (!ref || ref.startsWith("#") || ref.startsWith("mailto:") || ref.startsWith("http") || ref.startsWith("javascript:")) return;
  const clean = ref.split("?")[0].split("#")[0];
  const base = baseHref
    ? path.normalize(path.join(path.dirname(from), baseHref))
    : path.dirname(from);
  const target = path.normalize(path.join(base, clean));
  if (!fs.existsSync(target)) {
    issues.push({ from: path.relative(ROOT, from), ref: clean });
  }
}

for (const file of walk(ROOT)) {
  const html = fs.readFileSync(file, "utf8");
  const baseMatch = html.match(/<base\s+href="([^"]+)"/i);
  const baseHref = baseMatch ? baseMatch[1] : "";
  const hrefs = [...html.matchAll(/\shref="([^"]+)"/gi)].map((m) => m[1]);
  const srcs = [...html.matchAll(/\ssrc="([^"]+)"/gi)].map((m) => m[1]);
  [...hrefs, ...srcs].forEach((r) => checkRef(file, r, baseHref));
}

if (issues.length === 0) {
  console.log("link-check: OK (no broken local links)");
} else {
  console.log(`link-check: ${issues.length} potential broken links`);
  issues.slice(0, 30).forEach((i) => console.log(`  ${i.from} → ${i.ref}`));
  if (issues.length > 30) console.log(`  ... and ${issues.length - 30} more`);
  process.exitCode = 1;
}

#!/usr/bin/env node
"use strict";

/**
 * optimize-images.cjs — batch WebP conversion for F4P-remake
 * Uses sharp from VDS-DEMO. Optional WebM via ffmpeg.
 *
 * Usage:
 *   node tools/optimize-images.cjs [--posts] [--hero] [--all-imported] [--webm] [--rewrite-json]
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const { rasterToWebpPath, rewriteRasterToWebp } = require("./wp-html-clean.cjs");

const ROOT = path.resolve(__dirname, "..");
const SHARP_PATH = path.resolve(ROOT, "..", "VDS-DEMO", "node_modules", "sharp");
const QUALITY = 82;

const flags = new Set(process.argv.slice(2));
const doPosts = flags.has("--posts") || flags.size === 0;
const doHero = flags.has("--hero") || flags.size === 0;
const doAll = flags.has("--all-imported") || flags.size === 0;
const doWebm = flags.has("--webm") || flags.size === 0;
const doRewrite = flags.has("--rewrite-json") || flags.has("--rewrite-refs");

function loadSharp() {
  if (!fs.existsSync(SHARP_PATH)) {
    console.error("sharp not found — run npm install in VDS-DEMO");
    process.exit(1);
  }
  return require(SHARP_PATH);
}

async function toWebp(sharp, src, dest, w, h) {
  if (!fs.existsSync(src)) {
    console.warn("  skip (missing):", path.relative(ROOT, src));
    return false;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  let pipe = sharp(src);
  if (w && h) pipe = pipe.resize(w, h, { fit: "inside", withoutEnlargement: true });
  await pipe.webp({ quality: QUALITY, effort: 4 }).toFile(dest);
  console.log("  webp:", path.relative(ROOT, dest));
  return true;
}

function walkRasterFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = fs.statSync(full);
    if (st.isDirectory()) walkRasterFiles(full, out);
    else if (/\.(jpe?g|png)$/i.test(name)) out.push(full);
  }
  return out;
}

function findFfmpeg() {
  const candidates = ["ffmpeg", "C:\\ffmpeg\\bin\\ffmpeg.exe", "C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe"];
  try {
    const w = spawnSync("where", ["ffmpeg"], { encoding: "utf8", shell: true });
    if (w.status === 0) {
      for (const line of w.stdout.trim().split(/\r?\n/)) {
        const p = line.trim();
        if (p) candidates.unshift(p);
      }
    }
  } catch (_) {}
  const wingetRoot = path.join(process.env.LOCALAPPDATA || "", "Microsoft", "WinGet", "Packages");
  if (fs.existsSync(wingetRoot)) {
    for (const pkg of fs.readdirSync(wingetRoot)) {
      if (!/ffmpeg/i.test(pkg)) continue;
      for (const sub of fs.readdirSync(path.join(wingetRoot, pkg))) {
        const bin = path.join(wingetRoot, pkg, sub, "bin", "ffmpeg.exe");
        if (fs.existsSync(bin)) candidates.unshift(bin);
      }
    }
  }
  for (const cmd of candidates) {
    const r = spawnSync(cmd, ["-version"], { stdio: "ignore", shell: true });
    if (r.status === 0) return cmd;
  }
  return null;
}

function convertWebm(ffmpeg, src, dest) {
  if (!fs.existsSync(src)) return false;
  if (fs.existsSync(dest)) {
    console.log("  webm exists:", path.relative(ROOT, dest));
    return true;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const r = spawnSync(
    ffmpeg,
    ["-y", "-i", src, "-c:v", "libvpx-vp9", "-crf", "32", "-b:v", "0", "-an", dest],
    { stdio: "inherit", shell: true }
  );
  if (r.status === 0) {
    console.log("  webm:", path.relative(ROOT, dest));
    return true;
  }
  return false;
}

function rewriteJsonFile(relPath) {
  const filePath = path.join(ROOT, relPath);
  if (!fs.existsSync(filePath)) return;
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  let changed = false;

  const touchValue = (value, key = "") => {
    if (typeof value !== "string") return value;
    if (key === "pdf" || /\.pdf$/i.test(value)) return value;
    if (/<img\b/i.test(value) || /<a\b/i.test(value)) {
      const next = rewriteRasterToWebp(value);
      if (next !== value) changed = true;
      return next;
    }
    if (/\.(jpe?g|png)(\?|#|$)/i.test(value)) {
      const next = rasterToWebpPath(value);
      if (next !== value) changed = true;
      return next;
    }
    return value;
  };

  const walk = (node) => {
    if (Array.isArray(node)) {
      node.forEach((item, i) => {
        if (item && typeof item === "object") walk(item);
        else node[i] = touchValue(item);
      });
      return;
    }
    if (!node || typeof node !== "object") return;
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (val && typeof val === "object") walk(val);
      else node[key] = touchValue(val, key);
    }
  };

  walk(data);

  if (changed) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
    console.log("  rewritten:", relPath);
  }
}

async function main() {
  const sharp = loadSharp();
  const stats = { converted: 0, skipped: 0 };

  if (doHero) {
    console.log("\n[hero]");
    const posterJpg = path.join(ROOT, "assets/video/poster.jpg");
    const posterWebp = path.join(ROOT, "assets/video/poster.webp");
    if (await toWebp(sharp, posterJpg, posterWebp, 1920, 1080)) stats.converted++;
  }

  if (doPosts) {
    console.log("\n[posts.json images]");
    const postsPath = path.join(ROOT, "data/posts.json");
    const data = JSON.parse(fs.readFileSync(postsPath, "utf8"));
    let changed = false;

    for (const post of data.posts) {
      if (!post.image) continue;
      const src = path.join(ROOT, post.image.replace(/^\//, ""));
      const postsDir = path.join(ROOT, "assets/images/posts");
      const webpById = path.join(postsDir, `${post.id}.webp`);

      if (await toWebp(sharp, src, webpById, 800, 450)) {
        stats.converted++;
        post.imageWebp = `assets/images/posts/${post.id}.webp`;
        if (!post.image.endsWith(".webp")) {
          post.image = rasterToWebpPath(post.image);
          changed = true;
        }
      } else {
        stats.skipped++;
      }

      if (fs.existsSync(src) && !src.endsWith(".webp")) {
        const webpInline = src.replace(/\.(jpe?g|png)$/i, ".webp");
        if (webpInline !== src && !fs.existsSync(webpInline)) {
          await toWebp(sharp, src, webpInline, 800, 450);
        }
      }
    }

    if (changed) {
      fs.writeFileSync(postsPath, JSON.stringify(data, null, 2) + "\n", "utf8");
      console.log("  updated data/posts.json with imageWebp fields");
    }
  }

  if (doAll) {
    console.log("\n[all assets raster]");
    for (const src of walkRasterFiles(path.join(ROOT, "assets"))) {
      const dest = src.replace(/\.(jpe?g|png)$/i, ".webp");
      if (fs.existsSync(dest)) continue;
      if (await toWebp(sharp, src, dest)) stats.converted++;
    }
  }

  if (doWebm) {
    console.log("\n[video webm]");
    const mp4 = path.join(ROOT, "assets/video/FUTURE4PRIMA.mp4");
    const webm = path.join(ROOT, "assets/video/FUTURE4PRIMA.webm");
    const ffmpeg = findFfmpeg();
    if (!ffmpeg) {
      console.warn("  ffmpeg not found — install: winget install Gyan.FFmpeg");
    } else {
      convertWebm(ffmpeg, mp4, webm);
    }
  }

  if (doRewrite) {
    console.log("\n[rewrite json refs]");
    rewriteJsonFile("data/posts.json");
    rewriteJsonFile("data/pages-content.json");
    rewriteJsonFile("data/project-sections.json");
    rewriteJsonFile("data/documents.json");
    rewriteJsonFile("data/linkedin-posts.json");
  }

  console.log(`\nDone — converted: ${stats.converted}, skipped: ${stats.skipped}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

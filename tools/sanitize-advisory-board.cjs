#!/usr/bin/env node
"use strict";

/**
 * Rebuild advisory-board section in project-sections.json.
 * Run: node tools/sanitize-advisory-board.cjs
 */

const { spawnSync } = require("child_process");
const path = require("path");

const script = path.join(__dirname, "extract-project-sections.cjs");
const r = spawnSync(process.execPath, [script], { stdio: "inherit", cwd: path.join(__dirname, "..") });
process.exit(r.status ?? 1);

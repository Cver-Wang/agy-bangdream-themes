#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSettingsStore } from '../lib/settings.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoDir = resolve(__dirname, '..');
const args = process.argv.slice(2);

const targetDir = process.env.AGY_ROSELIA_PLUGIN_DIR || join(homedir(), '.gemini', 'config', 'plugins', 'agy-roselia');

if (args.includes('--uninstall')) {
  try {
    const store = createSettingsStore();
    store.update({ enabled: false });
  } catch {}
  if (existsSync(targetDir)) {
    rmSync(targetDir, { recursive: true, force: true });
  }
  console.log(JSON.stringify({ uninstalled: true, removedDir: targetDir }, null, 2));
  process.exit(0);
}

const ITEMS_TO_SYNC = [
  'plugin.json',
  'package.json',
  'README.md',
  'assets',
  'lib',
  'scripts',
  'sidecars',
  'skills'
];

mkdirSync(targetDir, { recursive: true });

for (const item of ITEMS_TO_SYNC) {
  const src = join(repoDir, item);
  const dst = join(targetDir, item);
  if (!existsSync(src)) continue;
  if (item !== 'sidecars' && existsSync(dst)) {
    try { rmSync(dst, { recursive: true, force: true }); } catch {}
  }
  cpSync(src, dst, { recursive: true, force: true });
}

const deployedSidecarJson = join(targetDir, 'sidecars', 'roselia', 'sidecar.json');
if (existsSync(deployedSidecarJson)) {
  const manifest = JSON.parse(readFileSync(deployedSidecarJson, 'utf8'));
  manifest.command = process.execPath;
  writeFileSync(deployedSidecarJson, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

createSettingsStore();

console.log(JSON.stringify({
  installed: true,
  targetDir,
  nodeCommand: process.execPath
}, null, 2));

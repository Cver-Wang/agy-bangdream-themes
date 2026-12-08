#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const PLUGINS = [
  { key: 'roselia', dir: 'agy-roselia', label: '苍蓝蔷薇 · Roselia' },
  { key: 'popipa',  dir: 'agy-popipa',  label: "星光璀璨 · Poppin'Party" },
  { key: 'mewtype', dir: 'agy-mewtype', label: '梦限大霓虹 · Mugendai Mewtype' }
];

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  console.log(`
BanG Dream! × Antigravity Themes Installer

Usage:
  node install.mjs               # Install all available band themes
  node install.mjs all           # Install all available band themes
  node install.mjs roselia       # Install only Roselia
  node install.mjs popipa mewtype
  node install.mjs --list        # List available band themes
`.trim());
  process.exit(0);
}

if (args.includes('--list')) {
  for (const p of PLUGINS) {
    console.log(`- ${p.key.padEnd(10)} (${p.dir})  ${p.label}`);
  }
  process.exit(0);
}

const wantedKeys = args.length === 0 || args.includes('all')
  ? PLUGINS.map(p => p.key)
  : args.map(a => a.toLowerCase().replace(/^agy-/, ''));

const selected = PLUGINS.filter(p => wantedKeys.includes(p.key));
if (selected.length === 0) {
  console.error(`Unknown theme key(s): ${args.join(', ')}`);
  console.error(`Available: ${PLUGINS.map(p => p.key).join(', ')}, all`);
  process.exit(1);
}

for (const p of selected) {
  const installerPath = resolve(__dirname, 'plugins', p.dir, 'scripts', 'install.mjs');
  if (!existsSync(installerPath)) {
    console.error(`[SKIP] Missing installer: ${installerPath}`);
    continue;
  }
  console.log(`\nInstalling ${p.label} (${p.dir})...`);
  execFileSync(process.execPath, [installerPath], { stdio: 'inherit' });
}

console.log('\nAll selected BanG Dream! themes installed! Open Antigravity -> Plugins to enable or switch.');

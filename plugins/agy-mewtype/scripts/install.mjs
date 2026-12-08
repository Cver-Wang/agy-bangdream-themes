import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');

function resolveTargetDir() {
  const idx = process.argv.indexOf('--target');
  if (idx !== -1 && process.argv[idx + 1]) {
    return resolve(process.argv[idx + 1]);
  }
  return join(homedir(), '.gemini', 'config', 'plugins', 'agy-mewtype');
}

const targetDir = resolveTargetDir();
const copyItems = [
  'plugin.json',
  'package.json',
  'README.md',
  'assets',
  'lib',
  'sidecars',
  'skills'
];

mkdirSync(targetDir, { recursive: true });
for (const item of copyItems) {
  const src = join(repoRoot, item);
  if (!existsSync(src)) continue;
  const dst = join(targetDir, item);
  // Skip removing sidecars/ dir on Windows to avoid EBUSY when sidecar process holds cwd lock
  if (item !== 'sidecars') {
    rmSync(dst, { recursive: true, force: true });
  }
  cpSync(src, dst, { recursive: true, force: true });
}

// Pin exact Node binary path so GUI-launched Antigravity finds Node regardless of PATH
const sidecarJsonPath = join(targetDir, 'sidecars', 'mewtype', 'sidecar.json');
const manifest = JSON.parse(readFileSync(sidecarJsonPath, 'utf8'));
manifest.command = process.execPath;
writeFileSync(sidecarJsonPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({
  installed: true,
  targetDir,
  nodeCommand: manifest.command
}, null, 2));

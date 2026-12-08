import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { extname, join } from 'node:path';

export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  enableStageTheme: true,
  stageIntensity: 0.94,
  enablePetals: true,
  enableHeroMascot: true,
  heroStyle: 'arale-live', // 'arale-live' | 'arale-anime' | 'nonoka' | 'ritsu' | 'miyako' | 'yuno'
  enableLeftCompanion: true,
  leftCompanionStyle: 'ensemble', // 'ensemble' | 'arale' | 'nonoka' | 'ritsu' | 'miyako' | 'yuno'
  enableMemberDock: true,
  enablePetGif: true,
  gifStyle: 'arale-megaphone', // 'arale-megaphone' | 'arale-spark' | 'nonoka-guitar' | 'ritsu-cyber' | 'miyako-keys' | 'yuno-dj' | 'custom'
  gifPlacement: 'composer', // 'composer' | 'bottom-left'
  gifSize: 92,
  customGifFile: '',
  enableBackstagePass: true,
  replaceNewChatLogo: true,
  enableClickSound: true,
  soundVolume: 0.72,
  replaceThinkingIndicator: true,
  thinkingStyle: 'gif', // 'gif' | 'emblem' | 'members'
  thinkingIconSize: 24,
  enableSettingsCorner: true,
  customAudioFile: ''
});

const MIME_BY_EXT = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.webm': 'audio/webm'
};

const GIF_MIME_BY_EXT = {
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.png': 'image/png'
};

const VALID_HERO = new Set(['arale-live', 'arale-anime', 'nonoka', 'ritsu', 'miyako', 'yuno']);
const VALID_LEFT_COMP = new Set(['ensemble', 'arale', 'nonoka', 'ritsu', 'miyako', 'yuno']);
const VALID_GIF_STYLE = new Set(['arale-megaphone', 'arale-spark', 'nonoka-guitar', 'ritsu-cyber', 'miyako-keys', 'yuno-dj', 'custom']);
const VALID_GIF_PLACE = new Set(['composer', 'bottom-left']);
const VALID_THINKING = new Set(['gif', 'emblem', 'members']);

export function defaultDataDir(home = homedir()) {
  return process.env.AGY_MEWTYPE_DATA_DIR || join(home, '.gemini', 'antigravity', 'plugin_data', 'agy-mewtype');
}

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function sanitizeCustomFileName(name) {
  if (typeof name !== 'string') return '';
  const trimmed = name.trim();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..')) return '';
  return /^[a-zA-Z0-9._-]+$/.test(trimmed) ? trimmed : '';
}

export function sanitizeSettings(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : DEFAULT_SETTINGS.enabled,
    enableStageTheme: typeof src.enableStageTheme === 'boolean' ? src.enableStageTheme : DEFAULT_SETTINGS.enableStageTheme,
    stageIntensity: Math.round(clampNumber(src.stageIntensity, 0.35, 1, DEFAULT_SETTINGS.stageIntensity) * 100) / 100,
    enablePetals: typeof src.enablePetals === 'boolean' ? src.enablePetals : DEFAULT_SETTINGS.enablePetals,
    enableHeroMascot: typeof src.enableHeroMascot === 'boolean' ? src.enableHeroMascot : DEFAULT_SETTINGS.enableHeroMascot,
    heroStyle: VALID_HERO.has(src.heroStyle) ? src.heroStyle : DEFAULT_SETTINGS.heroStyle,
    enableLeftCompanion: typeof src.enableLeftCompanion === 'boolean' ? src.enableLeftCompanion : DEFAULT_SETTINGS.enableLeftCompanion,
    leftCompanionStyle: VALID_LEFT_COMP.has(src.leftCompanionStyle) ? src.leftCompanionStyle : DEFAULT_SETTINGS.leftCompanionStyle,
    enableMemberDock: typeof src.enableMemberDock === 'boolean' ? src.enableMemberDock : DEFAULT_SETTINGS.enableMemberDock,
    enablePetGif: typeof src.enablePetGif === 'boolean' ? src.enablePetGif : DEFAULT_SETTINGS.enablePetGif,
    gifStyle: VALID_GIF_STYLE.has(src.gifStyle) ? src.gifStyle : DEFAULT_SETTINGS.gifStyle,
    gifPlacement: VALID_GIF_PLACE.has(src.gifPlacement) ? src.gifPlacement : DEFAULT_SETTINGS.gifPlacement,
    gifSize: Math.round(clampNumber(src.gifSize, 60, 136, DEFAULT_SETTINGS.gifSize)),
    customGifFile: sanitizeCustomFileName(src.customGifFile),
    enableBackstagePass: typeof src.enableBackstagePass === 'boolean' ? src.enableBackstagePass : DEFAULT_SETTINGS.enableBackstagePass,
    replaceNewChatLogo: typeof src.replaceNewChatLogo === 'boolean' ? src.replaceNewChatLogo : DEFAULT_SETTINGS.replaceNewChatLogo,
    enableClickSound: typeof src.enableClickSound === 'boolean' ? src.enableClickSound : DEFAULT_SETTINGS.enableClickSound,
    soundVolume: Math.round(clampNumber(src.soundVolume, 0, 1, DEFAULT_SETTINGS.soundVolume) * 100) / 100,
    replaceThinkingIndicator: typeof src.replaceThinkingIndicator === 'boolean' ? src.replaceThinkingIndicator : DEFAULT_SETTINGS.replaceThinkingIndicator,
    thinkingStyle: VALID_THINKING.has(src.thinkingStyle) ? src.thinkingStyle : DEFAULT_SETTINGS.thinkingStyle,
    thinkingIconSize: Math.round(clampNumber(src.thinkingIconSize, 16, 32, DEFAULT_SETTINGS.thinkingIconSize)),
    enableSettingsCorner: typeof src.enableSettingsCorner === 'boolean' ? src.enableSettingsCorner : DEFAULT_SETTINGS.enableSettingsCorner,
    customAudioFile: sanitizeCustomFileName(src.customAudioFile)
  };
}

function atomicWriteJson(filePath, data) {
  mkdirSync(join(filePath, '..'), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  renameSync(tmpPath, filePath);
}

export function createSettingsStore(dataDir = defaultDataDir()) {
  mkdirSync(dataDir, { recursive: true });
  const filePath = join(dataDir, 'settings.json');

  const readFromDisk = () => {
    try {
      if (!existsSync(filePath)) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(readFileSync(filePath, 'utf8'));
      return sanitizeSettings(parsed);
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  };

  let current = readFromDisk();
  if (!existsSync(filePath)) atomicWriteJson(filePath, current);

  return {
    dataDir,
    filePath,
    get() {
      current = readFromDisk();
      return { ...current };
    },
    update(patch = {}) {
      const merged = sanitizeSettings({ ...readFromDisk(), ...(patch && typeof patch === 'object' ? patch : {}) });
      atomicWriteJson(filePath, merged);
      current = merged;
      return { ...current };
    },
    reset() {
      const defaults = { ...DEFAULT_SETTINGS };
      atomicWriteJson(filePath, defaults);
      current = defaults;
      return { ...current };
    }
  };
}

export function saveCustomAudio(dataDir, { fileName = 'custom-mewtype.mp3', buffer }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new Error('音频文件内容为空');
  if (buffer.length > 2 * 1024 * 1024) throw new Error('音频文件不能超过 2 MB');
  const ext = extname(String(fileName || '')).toLowerCase();
  const safeExt = MIME_BY_EXT[ext] ? ext : '.mp3';
  const storedName = `custom-mewtype${safeExt}`;
  mkdirSync(dataDir, { recursive: true });
  for (const candidateExt of Object.keys(MIME_BY_EXT)) {
    const oldPath = join(dataDir, `custom-mewtype${candidateExt}`);
    if (candidateExt !== safeExt && existsSync(oldPath)) {
      try { unlinkSync(oldPath); } catch {}
    }
  }
  const targetPath = join(dataDir, storedName);
  const tmpPath = `${targetPath}.${process.pid}.tmp`;
  writeFileSync(tmpPath, buffer);
  renameSync(tmpPath, targetPath);
  return { fileName: storedName, size: buffer.length, mime: MIME_BY_EXT[safeExt] };
}

export function clearCustomAudio(dataDir, customAudioFile = '') {
  const candidates = new Set(Object.keys(MIME_BY_EXT).map(ext => `custom-mewtype${ext}`));
  const clean = sanitizeCustomFileName(customAudioFile);
  if (clean) candidates.add(clean);
  for (const name of candidates) {
    const p = join(dataDir, name);
    if (existsSync(p)) { try { unlinkSync(p); } catch {} }
  }
}

export function resolveCustomAudio(dataDir, settings = DEFAULT_SETTINGS) {
  const customName = sanitizeCustomFileName(settings?.customAudioFile);
  if (customName) {
    const customPath = join(dataDir, customName);
    if (existsSync(customPath)) {
      const ext = extname(customName).toLowerCase();
      return {
        mime: MIME_BY_EXT[ext] || 'audio/mpeg',
        base64: readFileSync(customPath).toString('base64'),
        isCustom: true,
        fileName: customName
      };
    }
  }
  return { mime: 'audio/mpeg', base64: '', isCustom: false, fileName: '内置 梦限大Mewtype 赛博电音 Fmaj9 合成琶音' };
}

export function saveCustomGif(dataDir, { fileName = 'custom-pet.gif', buffer }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) throw new Error('动图文件内容为空');
  if (buffer.length > 3 * 1024 * 1024) throw new Error('自定义动图不能超过 3 MB');
  const ext = extname(String(fileName || '')).toLowerCase();
  const safeExt = GIF_MIME_BY_EXT[ext] ? ext : '.gif';
  const storedName = `custom-mewtype-pet${safeExt}`;
  mkdirSync(dataDir, { recursive: true });
  for (const candidateExt of Object.keys(GIF_MIME_BY_EXT)) {
    const oldPath = join(dataDir, `custom-mewtype-pet${candidateExt}`);
    if (candidateExt !== safeExt && existsSync(oldPath)) {
      try { unlinkSync(oldPath); } catch {}
    }
  }
  const targetPath = join(dataDir, storedName);
  const tmpPath = `${targetPath}.${process.pid}.tmp`;
  writeFileSync(tmpPath, buffer);
  renameSync(tmpPath, targetPath);
  return { fileName: storedName, size: buffer.length, mime: GIF_MIME_BY_EXT[safeExt] };
}

export function clearCustomGif(dataDir, customGifFile = '') {
  const candidates = new Set(Object.keys(GIF_MIME_BY_EXT).map(ext => `custom-mewtype-pet${ext}`));
  const clean = sanitizeCustomFileName(customGifFile);
  if (clean) candidates.add(clean);
  for (const name of candidates) {
    const p = join(dataDir, name);
    if (existsSync(p)) { try { unlinkSync(p); } catch {} }
  }
}

export function resolveCustomGif(dataDir, settings = DEFAULT_SETTINGS) {
  const customName = sanitizeCustomFileName(settings?.customGifFile);
  if (customName) {
    const customPath = join(dataDir, customName);
    if (existsSync(customPath)) {
      const ext = extname(customName).toLowerCase();
      const mime = GIF_MIME_BY_EXT[ext] || 'image/gif';
      const buf = readFileSync(customPath);
      return {
        mime,
        buffer: buf,
        dataUrl: `data:${mime};base64,${buf.toString('base64')}`,
        isCustom: true,
        fileName: customName
      };
    }
  }
  return { mime: 'image/gif', buffer: null, dataUrl: '', isCustom: false, fileName: '' };
}

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  clearCustomAudio,
  clearCustomGif,
  createSettingsStore,
  resolveCustomAudio,
  resolveCustomGif,
  saveCustomAudio,
  saveCustomGif
} from '../../lib/settings.mjs';
import { startCdpHost } from '../../lib/cdp-host.mjs';
import { startSidecarWebUi } from '../../lib/sidecar-ui.mjs';
import {
  buildCyberRibbonSvg,
  buildDreamStageFrameSvg,
  buildHeroHaloBackSvg,
  buildHeroHaloFrontSvg,
  buildInfinityPendantSvg,
  buildInfinityRadarSvg
} from '../../lib/stage-svg.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pluginDir = resolve(__dirname, '..', '..');
const assetsDir = join(pluginDir, 'assets');

function readDataUrl(fileName, mime) {
  const p = join(assetsDir, fileName);
  if (!existsSync(p)) return '';
  return `data:${mime};base64,${readFileSync(p).toString('base64')}`;
}

const store = createSettingsStore();

const BASE_ASSETS = {
  backdropDataUrl: readDataUrl('backdrop.webp', 'image/webp'),
  mewtypeLogoDataUrl: readDataUrl('mewtype-logo.webp', 'image/webp'),
  emblemIconDataUrl: readDataUrl('mewtype-emblem.svg', 'image/svg+xml'),
  stageSceneDataUrl: readDataUrl('mewtype-stage-scene.webp', 'image/webp'),
  ensembleDataUrl: readDataUrl('companion-ensemble.webp', 'image/webp'),
  stamps: {
    arale: readDataUrl('stamp-arale.webp', 'image/webp'),
    arale2: readDataUrl('stamp-arale2.webp', 'image/webp'),
    nonoka: readDataUrl('stamp-nonoka.webp', 'image/webp'),
    ritsu: readDataUrl('stamp-ritsu.webp', 'image/webp'),
    miyako: readDataUrl('stamp-miyako.webp', 'image/webp'),
    yuno: readDataUrl('stamp-yuno.webp', 'image/webp')
  },
  memberIcons: [
    readDataUrl('icon-arale.webp', 'image/webp'),
    readDataUrl('icon-nonoka.webp', 'image/webp'),
    readDataUrl('icon-ritsu.webp', 'image/webp'),
    readDataUrl('icon-miyako.webp', 'image/webp'),
    readDataUrl('icon-yuno.webp', 'image/webp')
  ].filter(Boolean)
};

const HERO_FILE_MAP = {
  'arale-live': 'art-arale-live.webp',
  'arale-anime': 'art-arale-anime.webp',
  'nonoka': 'art-nonoka.webp',
  'ritsu': 'art-ritsu.webp',
  'miyako': 'art-miyako.webp',
  'yuno': 'art-yuno.webp'
};

const LEFT_FILE_MAP = {
  'ensemble': 'companion-ensemble.webp',
  'arale': 'companion-arale.webp',
  'nonoka': 'companion-nonoka.webp',
  'ritsu': 'companion-ritsu.webp',
  'miyako': 'companion-miyako.webp',
  'yuno': 'companion-yuno.webp'
};

const GIF_PET_FILE_MAP = {
  'arale-megaphone': 'gif-arale-megaphone.gif',
  'arale-spark': 'gif-arale-spark.gif',
  'nonoka-guitar': 'gif-nonoka-guitar.gif',
  'ritsu-cyber': 'gif-ritsu-cyber.gif',
  'miyako-keys': 'gif-miyako-keys.gif',
  'yuno-dj': 'gif-yuno-dj.gif'
};

const GIF_THINK_FILE_MAP = {
  'arale-megaphone': 'think-arale-megaphone.gif',
  'arale-spark': 'think-arale-spark.gif',
  'nonoka-guitar': 'think-nonoka-guitar.gif',
  'ritsu-cyber': 'think-ritsu-cyber.gif',
  'miyako-keys': 'think-miyako-keys.gif',
  'yuno-dj': 'think-yuno-dj.gif'
};

const assetCache = new Map();
function getCachedDataUrl(fileName, mime = 'image/webp') {
  if (!fileName) return '';
  const key = `${mime}:${fileName}`;
  if (!assetCache.has(key)) assetCache.set(key, readDataUrl(fileName, mime));
  return assetCache.get(key);
}

let customGifRev = Date.now();

const STAGE_SVGS = {
  radar: buildInfinityRadarSvg(BASE_ASSETS.emblemIconDataUrl),
  cornerRibbon: buildCyberRibbonSvg(),
  pendant: buildInfinityPendantSvg(),
  heroHaloBack: buildHeroHaloBackSvg(),
  heroHaloFront: buildHeroHaloFrontSvg(),
  frame: buildDreamStageFrameSvg()
};

const getInjectedPayload = () => {
  const settings = store.get();
  const audio = resolveCustomAudio(store.dataDir, settings);
  const customGif = resolveCustomGif(store.dataDir, settings);
  const heroFile = HERO_FILE_MAP[settings.heroStyle] || HERO_FILE_MAP['arale-live'];
  const leftFile = LEFT_FILE_MAP[settings.leftCompanionStyle] || LEFT_FILE_MAP.ensemble;

  let activePetGifDataUrl = '';
  let activeThinkingGifDataUrl = '';
  if (settings.gifStyle === 'custom' && customGif.isCustom && customGif.dataUrl) {
    activePetGifDataUrl = customGif.dataUrl;
    activeThinkingGifDataUrl = customGif.dataUrl;
  } else {
    const petFile = GIF_PET_FILE_MAP[settings.gifStyle] || GIF_PET_FILE_MAP['arale-megaphone'];
    const thinkFile = GIF_THINK_FILE_MAP[settings.gifStyle] || GIF_THINK_FILE_MAP['arale-megaphone'];
    activePetGifDataUrl = getCachedDataUrl(petFile, 'image/gif');
    activeThinkingGifDataUrl = getCachedDataUrl(thinkFile, 'image/gif');
  }

  return {
    settings,
    assets: {
      ...BASE_ASSETS,
      petGifDataUrl: activePetGifDataUrl,
      thinkingGifDataUrl: activeThinkingGifDataUrl,
      activeHeroDataUrl: getCachedDataUrl(heroFile, 'image/webp'),
      activeLeftDataUrl: getCachedDataUrl(leftFile, 'image/webp'),
      customAudioBase64: audio.base64,
      customAudioMime: audio.mime
    },
    svgs: STAGE_SVGS,
    platform: process.platform
  };
};

let cdpHost = null;

async function applySettingsAndSync(patch) {
  store.update(patch);
  await cdpHost?.pushConfig();
  return buildFullStatus();
}

async function buildFullStatus() {
  const settings = store.get();
  const audio = resolveCustomAudio(store.dataDir, settings);
  const customGif = resolveCustomGif(store.dataDir, settings);
  const heroFile = HERO_FILE_MAP[settings.heroStyle] || HERO_FILE_MAP['arale-live'];
  const leftFile = LEFT_FILE_MAP[settings.leftCompanionStyle] || LEFT_FILE_MAP.ensemble;
  const petFile = GIF_PET_FILE_MAP[settings.gifStyle] || GIF_PET_FILE_MAP['arale-megaphone'];
  const customGifUrl = customGif.isCustom ? `/custom-gif?v=${customGifRev}` : '';
  const activePetUrl = (settings.gifStyle === 'custom' && customGif.isCustom)
    ? customGifUrl
    : `/assets/${petFile}`;

  return {
    settings,
    assetUrls: {
      pluginLogo: '/assets/logo.png',
      mewtypeLogo: '/assets/mewtype-logo.webp',
      petGif: activePetUrl,
      stageScene: '/assets/mewtype-stage-scene.webp',
      activeHero: `/assets/${heroFile}`,
      activeLeft: `/assets/${leftFile}`,
      gifPresets: Object.fromEntries(Object.entries(GIF_PET_FILE_MAP).map(([k, f]) => [k, `/assets/${f}`])),
      heroPresets: Object.fromEntries(Object.entries(HERO_FILE_MAP).map(([k, f]) => [k, `/assets/${f}`])),
      leftPresets: Object.fromEntries(Object.entries(LEFT_FILE_MAP).map(([k, f]) => [k, `/assets/${f}`])),
      memberIcons: [
        '/assets/icon-arale.webp',
        '/assets/icon-nonoka.webp',
        '/assets/icon-ritsu.webp',
        '/assets/icon-miyako.webp',
        '/assets/icon-yuno.webp'
      ]
    },
    customGif: {
      isCustom: customGif.isCustom,
      fileName: customGif.fileName,
      url: customGifUrl
    },
    audio: {
      isCustom: audio.isCustom,
      fileName: audio.fileName
    },
    cdp: cdpHost ? cdpHost.getStatus() : { debugPortFound: false, connectedWindows: 0 }
  };
}

cdpHost = startCdpHost({
  getPayload: getInjectedPayload,
  onSettingsPatch: patch => applySettingsAndSync(patch)
});

const webUi = await startSidecarWebUi({
  assetsDir,
  getStatusPayload: buildFullStatus,
  getCustomGif: () => resolveCustomGif(store.dataDir, store.get()),
  onPatchSettings: patch => applySettingsAndSync(patch),
  onUploadGif: async body => {
    const raw = typeof body?.base64 === 'string' ? body.base64 : '';
    const buf = Buffer.from(raw, 'base64');
    const saved = saveCustomGif(store.dataDir, {
      fileName: body?.fileName || 'custom-pet.gif',
      buffer: buf
    });
    customGifRev = Date.now();
    store.update({ customGifFile: saved.fileName, gifStyle: 'custom', enablePetGif: true });
    await cdpHost.pushConfig();
    return buildFullStatus();
  },
  onClearGif: async () => {
    const cur = store.get();
    clearCustomGif(store.dataDir, cur.customGifFile);
    customGifRev = Date.now();
    const nextStyle = cur.gifStyle === 'custom' ? 'arale-megaphone' : cur.gifStyle;
    store.update({ customGifFile: '', gifStyle: nextStyle });
    await cdpHost.pushConfig();
    return buildFullStatus();
  },
  onUploadAudio: async body => {
    const raw = typeof body?.base64 === 'string' ? body.base64 : '';
    const buf = Buffer.from(raw, 'base64');
    const saved = saveCustomAudio(store.dataDir, {
      fileName: body?.fileName || 'custom-mewtype.mp3',
      buffer: buf
    });
    store.update({ customAudioFile: saved.fileName });
    await cdpHost.pushConfig();
    return buildFullStatus();
  },
  onClearAudio: async () => {
    const cur = store.get();
    clearCustomAudio(store.dataDir, cur.customAudioFile);
    store.update({ customAudioFile: '' });
    await cdpHost.pushConfig();
    return buildFullStatus();
  },
  onPreview: async kind => {
    await cdpHost.triggerPreview(kind);
    return { ok: true, kind };
  },
  onResetAll: async () => applySettingsAndSync({ enabled: false })
});

async function shutdown() {
  await cdpHost?.stop().catch(() => {});
  await webUi?.close().catch(() => {});
  process.exit(0);
}

process.on('SIGINT', () => { void shutdown(); });
process.on('SIGTERM', () => { void shutdown(); });

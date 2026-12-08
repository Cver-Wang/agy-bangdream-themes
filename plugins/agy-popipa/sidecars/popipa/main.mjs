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
  buildCornerRibbonSvg,
  buildHeroHaloBackSvg,
  buildHeroHaloFrontSvg,
  buildRandomStarPendantSvg,
  buildStarBeatCompassSvg,
  buildStarlightFrameSvg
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
  popipaLogoDataUrl: readDataUrl('popipa-logo.webp', 'image/webp'),
  starIconDataUrl: readDataUrl('popipa-star.svg', 'image/svg+xml'),
  stageSceneDataUrl: readDataUrl('popipa-stage-scene.webp', 'image/webp'),
  ensembleDataUrl: readDataUrl('companion-ensemble.webp', 'image/webp'),
  stamps: {
    kasumi: readDataUrl('stamp-kasumi.webp', 'image/webp'),
    kasumi2: readDataUrl('stamp-kasumi3.webp', 'image/webp'),
    tae: readDataUrl('stamp-tae.webp', 'image/webp'),
    rimi: readDataUrl('stamp-rimi.webp', 'image/webp'),
    saaya: readDataUrl('stamp-saaya.webp', 'image/webp'),
    arisa: readDataUrl('stamp-arisa.webp', 'image/webp')
  },
  memberIcons: [
    readDataUrl('icon-kasumi.webp', 'image/webp'),
    readDataUrl('icon-tae.webp', 'image/webp'),
    readDataUrl('icon-rimi.webp', 'image/webp'),
    readDataUrl('icon-saaya.webp', 'image/webp'),
    readDataUrl('icon-arisa.webp', 'image/webp')
  ].filter(Boolean)
};

const HERO_FILE_MAP = {
  'kasumi-live': 'art-kasumi-live.webp',
  'kasumi-star': 'art-kasumi-star.webp',
  'tae': 'art-tae.webp',
  'rimi': 'art-rimi.webp',
  'saaya': 'art-saaya.webp',
  'arisa': 'art-arisa.webp'
};

const LEFT_FILE_MAP = {
  'ensemble': 'companion-ensemble.webp',
  'kasumi': 'companion-kasumi.webp',
  'tae': 'companion-tae.webp',
  'rimi': 'companion-rimi.webp',
  'saaya': 'companion-saaya.webp',
  'arisa': 'companion-arisa.webp'
};

const GIF_PET_FILE_MAP = {
  'kasumi-guitar': 'kasumi-star-pet.gif',
  'kasumi-cheer': 'gif-kasumi-cheer.gif',
  'tae-guitar': 'gif-tae-guitar.gif',
  'rimi-bass': 'gif-rimi-bass.gif',
  'saaya-drum': 'gif-saaya-drum.gif',
  'arisa-keys': 'gif-arisa-keys.gif'
};

const GIF_THINK_FILE_MAP = {
  'kasumi-guitar': 'kasumi-star-thinking.gif',
  'kasumi-cheer': 'think-kasumi-cheer.gif',
  'tae-guitar': 'think-tae-guitar.gif',
  'rimi-bass': 'think-rimi-bass.gif',
  'saaya-drum': 'think-saaya-drum.gif',
  'arisa-keys': 'think-arisa-keys.gif'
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
  compass: buildStarBeatCompassSvg(BASE_ASSETS.starIconDataUrl),
  cornerRibbon: buildCornerRibbonSvg(BASE_ASSETS.starIconDataUrl),
  pendant: buildRandomStarPendantSvg(BASE_ASSETS.starIconDataUrl),
  heroHaloBack: buildHeroHaloBackSvg(),
  heroHaloFront: buildHeroHaloFrontSvg(),
  frame: buildStarlightFrameSvg()
};

const getInjectedPayload = () => {
  const settings = store.get();
  const audio = resolveCustomAudio(store.dataDir, settings);
  const customGif = resolveCustomGif(store.dataDir, settings);
  const heroFile = HERO_FILE_MAP[settings.heroStyle] || HERO_FILE_MAP['kasumi-live'];
  const leftFile = LEFT_FILE_MAP[settings.leftCompanionStyle] || LEFT_FILE_MAP.ensemble;

  let activePetGifDataUrl = '';
  let activeThinkingGifDataUrl = '';
  if (settings.gifStyle === 'custom' && customGif.isCustom && customGif.dataUrl) {
    activePetGifDataUrl = customGif.dataUrl;
    activeThinkingGifDataUrl = customGif.dataUrl;
  } else {
    const petFile = GIF_PET_FILE_MAP[settings.gifStyle] || GIF_PET_FILE_MAP['kasumi-guitar'];
    const thinkFile = GIF_THINK_FILE_MAP[settings.gifStyle] || GIF_THINK_FILE_MAP['kasumi-guitar'];
    activePetGifDataUrl = getCachedDataUrl(petFile, 'image/gif');
    activeThinkingGifDataUrl = getCachedDataUrl(thinkFile, 'image/gif');
  }

  return {
    settings,
    assets: {
      ...BASE_ASSETS,
      kasumiPetGifDataUrl: activePetGifDataUrl,
      kasumiThinkingGifDataUrl: activeThinkingGifDataUrl,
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
  const heroFile = HERO_FILE_MAP[settings.heroStyle] || HERO_FILE_MAP['kasumi-live'];
  const leftFile = LEFT_FILE_MAP[settings.leftCompanionStyle] || LEFT_FILE_MAP.ensemble;
  const petFile = GIF_PET_FILE_MAP[settings.gifStyle] || GIF_PET_FILE_MAP['kasumi-guitar'];
  const customGifUrl = customGif.isCustom ? `/custom-gif?v=${customGifRev}` : '';
  const activePetUrl = (settings.gifStyle === 'custom' && customGif.isCustom)
    ? customGifUrl
    : `/assets/${petFile}`;

  return {
    settings,
    assetUrls: {
      pluginLogo: '/assets/logo.png',
      popipaLogo: '/assets/popipa-logo.webp',
      kasumiPetGif: activePetUrl,
      stageScene: '/assets/popipa-stage-scene.webp',
      activeHero: `/assets/${heroFile}`,
      activeLeft: `/assets/${leftFile}`,
      gifPresets: Object.fromEntries(
        Object.entries(GIF_PET_FILE_MAP).map(([k, f]) => [k, `/assets/${f}`])
      ),
      heroPresets: Object.fromEntries(
        Object.entries(HERO_FILE_MAP).map(([k, f]) => [k, `/assets/${f}`])
      ),
      leftPresets: Object.fromEntries(
        Object.entries(LEFT_FILE_MAP).map(([k, f]) => [k, `/assets/${f}`])
      ),
      memberIcons: [
        '/assets/icon-kasumi.webp',
        '/assets/icon-tae.webp',
        '/assets/icon-rimi.webp',
        '/assets/icon-saaya.webp',
        '/assets/icon-arisa.webp'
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
    store.update({ customGifFile: saved.fileName, gifStyle: 'custom', enableKasumiGif: true });
    await cdpHost.pushConfig();
    return buildFullStatus();
  },
  onClearGif: async () => {
    const cur = store.get();
    clearCustomGif(store.dataDir, cur.customGifFile);
    customGifRev = Date.now();
    const nextStyle = cur.gifStyle === 'custom' ? 'kasumi-guitar' : cur.gifStyle;
    store.update({ customGifFile: '', gifStyle: nextStyle });
    await cdpHost.pushConfig();
    return buildFullStatus();
  },
  onUploadAudio: async body => {
    const raw = typeof body?.base64 === 'string' ? body.base64 : '';
    const buf = Buffer.from(raw, 'base64');
    const saved = saveCustomAudio(store.dataDir, {
      fileName: body?.fileName || 'custom-popipa.mp3',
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

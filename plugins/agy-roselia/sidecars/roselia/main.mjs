import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  clearCustomAudio,
  createSettingsStore,
  resolveCustomAudio,
  saveCustomAudio
} from '../../lib/settings.mjs';
import { startCdpHost } from '../../lib/cdp-host.mjs';
import { startSidecarWebUi } from '../../lib/sidecar-ui.mjs';
import {
  buildCornerFiligreeSvg,
  buildGothicFrameSvg,
  buildGothicRoseWindowSvg,
  buildHeroHaloBackSvg,
  buildHeroHaloFrontSvg,
  buildRoseTreblePendantSvg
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

// Lightweight shared assets sent over CDP
const BASE_ASSETS = {
  backdropDataUrl: readDataUrl('backdrop.webp', 'image/webp'),
  roseliaLogoDataUrl: readDataUrl('roselia-logo.webp', 'image/webp'),
  roseIconDataUrl: readDataUrl('roselia-rose.svg', 'image/svg+xml'),
  yukinaPetGifDataUrl: readDataUrl('yukina-cat-pet.gif', 'image/gif'),
  yukinaThinkingGifDataUrl: readDataUrl('yukina-cat-thinking.gif', 'image/gif'),
  cafeSceneDataUrl: readDataUrl('roselia-cafe-scene.webp', 'image/webp'),
  heroBandDataUrl: readDataUrl('hero-roselia-band.webp', 'image/webp'),
  stamps: {
    yukina: readDataUrl('stamp-yukina.webp', 'image/webp'),
    yukina2: readDataUrl('stamp-yukina2.webp', 'image/webp'),
    sayo: readDataUrl('stamp-sayo.webp', 'image/webp'),
    lisa: readDataUrl('stamp-lisa.webp', 'image/webp'),
    ako: readDataUrl('stamp-ako.webp', 'image/webp'),
    rinko: readDataUrl('stamp-rinko.webp', 'image/webp')
  },
  memberIcons: [
    readDataUrl('icon-yukina.webp', 'image/webp'),
    readDataUrl('icon-sayo.webp', 'image/webp'),
    readDataUrl('icon-lisa.webp', 'image/webp'),
    readDataUrl('icon-ako.webp', 'image/webp'),
    readDataUrl('icon-rinko.webp', 'image/webp')
  ].filter(Boolean)
};

// On-demand hero & companion artwork map (only the active selection is sent in CDP payload -> keeps frame compact & fast!)
const HERO_FILE_MAP = {
  'yukina-live': 'art-yukina-live.webp',
  'yukina-rock': 'art-yukina-rock.webp',
  'sayo': 'art-sayo.webp',
  'lisa': 'art-lisa.webp',
  'ako': 'art-ako.webp',
  'rinko': 'art-rinko.webp',
  'stage': 'hero-yukina-stage.webp',
  'rose': 'hero-yukina-rose.webp',
  'band': 'hero-roselia-band.webp'
};

const LEFT_FILE_MAP = {
  'band': 'hero-roselia-band.webp',
  'rose': 'hero-yukina-rose.webp',
  'stage': 'hero-yukina-stage.webp'
};

const artCache = new Map();
function getCachedWebpDataUrl(fileName) {
  if (!fileName) return '';
  if (!artCache.has(fileName)) {
    artCache.set(fileName, readDataUrl(fileName, 'image/webp'));
  }
  return artCache.get(fileName);
}

const STAGE_SVGS = {
  roseWindow: buildGothicRoseWindowSvg(BASE_ASSETS.roseIconDataUrl),
  cornerFiligree: buildCornerFiligreeSvg(BASE_ASSETS.roseIconDataUrl),
  pendant: buildRoseTreblePendantSvg(BASE_ASSETS.roseIconDataUrl),
  heroHaloBack: buildHeroHaloBackSvg(),
  heroHaloFront: buildHeroHaloFrontSvg(),
  frame: buildGothicFrameSvg()
};

const getInjectedPayload = () => {
  const settings = store.get();
  const audio = resolveCustomAudio(store.dataDir, settings);
  const heroFile = HERO_FILE_MAP[settings.heroStyle] || HERO_FILE_MAP['yukina-live'];
  const leftFile = LEFT_FILE_MAP[settings.leftCompanionStyle] || LEFT_FILE_MAP.band;
  return {
    settings,
    assets: {
      ...BASE_ASSETS,
      activeHeroDataUrl: getCachedWebpDataUrl(heroFile),
      activeLeftDataUrl: getCachedWebpDataUrl(leftFile),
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
  const heroFile = HERO_FILE_MAP[settings.heroStyle] || HERO_FILE_MAP['yukina-live'];
  return {
    settings,
    assetUrls: {
      pluginLogo: '/assets/logo.png',
      roseliaLogo: '/assets/roselia-logo.webp',
      yukinaPetGif: '/assets/yukina-cat-pet.gif',
      cafeScene: '/assets/roselia-cafe-scene.webp',
      activeHero: `/assets/${heroFile}`,
      memberIcons: [
        '/assets/icon-yukina.webp',
        '/assets/icon-sayo.webp',
        '/assets/icon-lisa.webp',
        '/assets/icon-ako.webp',
        '/assets/icon-rinko.webp'
      ]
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
  onPatchSettings: patch => applySettingsAndSync(patch),
  onUploadAudio: async body => {
    const raw = typeof body?.base64 === 'string' ? body.base64 : '';
    const buf = Buffer.from(raw, 'base64');
    const saved = saveCustomAudio(store.dataDir, {
      fileName: body?.fileName || 'custom-roselia.mp3',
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

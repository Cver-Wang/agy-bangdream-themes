// Browser-side UI engine injected into Antigravity Hub renderer windows via CDP.
// BanG Dream! Poppin'Party KiraKira Star-Beat Theme:
// Starry twilight-berry velvet stage + 5-member super-resolved full-art spotlight +
// interactive 5-member cameo dock + animated Kasumi Random-Star GIF pet +
// bottom-left 5-member chibi band + Star Beat backstage pass + sidebar thinking icons.

export function buildInjectedScript(initialPayload) {
  const fnSource = function initAgyPopipa(payload) {
    const NS = '__agyPopipa';
    if (globalThis[NS] && typeof globalThis[NS].dispose === 'function') {
      try { globalThis[NS].dispose(); } catch {}
    }

    const STYLE_ID = 'agy-popipa-style';
    const STAGE_ID = 'popipa-theme-stage';
    const TOGGLE_ID = 'popipa-theme-toggle';
    const PET_ID = 'popipa-kasumi-pet';
    const DOCK_ID = 'popipa-member-dock';
    const POPOVER_ID = 'agy-popipa-popover';
    const STAMP_TOAST_ID = 'popipa-stamp-toast';
    const PASS_MODAL_ID = 'popipa-pass-lightbox';

    const LOGO_HIDDEN_ATTR = 'data-agy-popipa-hidden-logo';
    const SPINNER_HIDDEN_ATTR = 'data-agy-popipa-hidden-spinner';
    const LOGO_BTN_ATTR = 'data-agy-popipa-logo';
    const THINKING_IMG_ATTR = 'data-agy-popipa-thinking-icon';
    const SETTINGS_HOST_ATTR = 'data-agy-popipa-settings-host';

    const OWN_IDS = new Set([STAGE_ID, TOGGLE_ID, PET_ID, DOCK_ID, POPOVER_ID, STAMP_TOAST_ID, PASS_MODAL_ID]);
    const SKIP_ROLES = new Set(['dialog', 'alertdialog', 'menu', 'menubar', 'listbox', 'tooltip', 'combobox']);
    const VALID_HERO_STYLES = ['kasumi-live', 'kasumi-star', 'tae', 'rimi', 'saaya', 'arisa'];
    const VALID_LEFT_STYLES = ['ensemble', 'kasumi', 'tae', 'rimi', 'saaya', 'arisa'];
    const VALID_GIF_STYLES = ['kasumi-guitar', 'kasumi-cheer', 'tae-guitar', 'rimi-bass', 'saaya-drum', 'arisa-keys', 'custom'];
    const SETTINGS_NAV_PATTERNS = [
      /通用|\bgeneral\b/i, /应用|\bapplication\b|\bapp\b/i,
      /外观|\bappearance\b/i, /快捷键|\bkeyboard shortcuts\b|\bkeybindings\b/i,
      /通知|\bnotifications\b/i, /模型|\bmodels\b/i,
      /浏览器|\bbrowser\b/i, /提供反馈|\bprovide feedback\b/i,
      /账户|\baccount\b/i, /编辑器|\beditor\b/i
    ];
    let overlayOpenNow = false;

    let config = normalizePayload(payload);
    let disposed = false;
    let observer = null;
    let layoutRO = null;
    let roTargets = new Set();
    let syncTimer = null;
    let settleTimer = null;
    let scanTimer = null;
    let petalRafId = 0;
    let audioCtx = null;
    let decodedAudioBuffer = null;
    let decodedAudioKey = '';
    let decodingPromise = null;
    let memberIconIdx = 0;
    let stampTimer = null;

    let stageEl = null;
    let starsCanvasEl = null;
    let petalsCanvasEl = null;
    let lastStarKey = '';
    let petalParticles = [];
    let lastPetalTime = 0;
    let currentComposerEl = null;

    const lastStageLayout = { left: -1, top: -1, width: -1, height: -1, rightOpenP: -1 };
    const layoutAnchors = {
      sidebarEl: null,
      topChromeEl: null,
      rightPanes: [],
      separators: []
    };

    const logoPairs = new Map();
    const spinnerPairs = new Map();
    const settingsHosts = new Set();

    const PET_LINES_BY_STYLE = {
      'kasumi-guitar': [
        'キラキラドキドキしよう！★',
        'GO GO!! ランダムスター全開っ♪',
        '星の鼓動、聞こえたよっ！',
        'ポピパ、ピポパ、ポピパパピポパ～♪'
      ],
      'kasumi-cheer': [
        'ばびゅーん！一緒に星をつかもう！',
        '今日もキラキラの予感がするよっ★',
        'わーい！みんなで行くよーっ♪'
      ],
      'tae-guitar': [
        'よろしく♪ いいフレーズ思いついたかも',
        'ギターの音、空まで届けようね🎸',
        'うさぎと一緒にライブしようっ♪'
      ],
      'rimi-bass': [
        'チョココロネ食べる…？おいしいよっ♪',
        'ベースのリズム、しっかり刻むね🎀',
        'みんなと一緒だと勇気が出るんだ…！'
      ],
      'saaya-drum': [
        'パンいる？焼きたてだよっ🥐',
        'リズムは任せて！全力で叩くよ🥁',
        'みんな、いいグルーヴ出てるね★'
      ],
      'arisa-keys': [
        'ドキ…べ、別にアンタのためじゃないし！',
        'ちょ、勝手に突っつくなっ！🎹',
        'ま、まあ…悪くないコードじゃん…♪'
      ],
      'custom': [
        'キラキラドキドキ！★',
        'STAR BEAT! 響けっ♪',
        'Poppin\'Party ライブスタート！'
      ]
    };

    const STAGE_QUOTES = [
      { key: 'kasumi-live', who: '戸山 香澄 · Vo./Gt.', text: 'キラキラドキドキ、一緒に届けようっ！★', stampKey: 'kasumi' },
      { key: 'kasumi-star', who: '戸山 香澄 · Vo./Gt.', text: 'ばびゅーん！星をつかみに行こう！', stampKey: 'kasumi2' },
      { key: 'tae', who: '花園 たえ · Gt.', text: 'よろしく♪ ギターの音、響かせようね', stampKey: 'tae' },
      { key: 'rimi', who: '牛込 りみ · Ba.', text: 'チョココロネ食べて元気いっぱいだよっ♪', stampKey: 'rimi' },
      { key: 'saaya', who: '山吹 沙綾 · Dr.', text: 'パンいる？しっかり支えるから任せて！', stampKey: 'saaya' },
      { key: 'arisa', who: '市ヶ谷 有咲 · Key.', text: 'ドキ…べ、別にアンタのためじゃないんだからね！', stampKey: 'arisa' }
    ];

    const MEMBER_DOCK_ITEMS = [
      { hero: 'kasumi-live', iconIdx: 0, name: '戸山 香澄 (Vo./Gt.)', color: '#ff5588', quoteIdx: 0 },
      { hero: 'tae', iconIdx: 1, name: '花園 たえ (Gt.)', color: '#38b6ff', quoteIdx: 2 },
      { hero: 'rimi', iconIdx: 2, name: '牛込 りみ (Ba.)', color: '#ff6bc8', quoteIdx: 3 },
      { hero: 'saaya', iconIdx: 3, name: '山吹 沙綾 (Dr.)', color: '#ffc94d', quoteIdx: 4 },
      { hero: 'arisa', iconIdx: 4, name: '市ヶ谷 有咲 (Key.)', color: '#b482ff', quoteIdx: 5 }
    ];

    function normalizePayload(raw) {
      const p = raw && typeof raw === 'object' ? raw : {};
      const s = p.settings && typeof p.settings === 'object' ? p.settings : {};
      const a = p.assets && typeof p.assets === 'object' ? p.assets : {};
      const svgs = p.svgs && typeof p.svgs === 'object' ? p.svgs : {};
      return {
        settings: {
          enabled: s.enabled !== false,
          enableStageTheme: s.enableStageTheme !== false,
          stageIntensity: typeof s.stageIntensity === 'number' && Number.isFinite(s.stageIntensity)
            ? Math.min(1, Math.max(0.35, s.stageIntensity)) : 0.94,
          enablePetals: s.enablePetals !== false,
          enableHeroMascot: s.enableHeroMascot !== false,
          heroStyle: VALID_HERO_STYLES.includes(s.heroStyle) ? s.heroStyle : 'kasumi-live',
          enableLeftCompanion: s.enableLeftCompanion !== false,
          leftCompanionStyle: VALID_LEFT_STYLES.includes(s.leftCompanionStyle) ? s.leftCompanionStyle : 'ensemble',
          enableMemberDock: s.enableMemberDock !== false,
          enableKasumiGif: s.enableKasumiGif !== false,
          gifStyle: VALID_GIF_STYLES.includes(s.gifStyle) ? s.gifStyle : 'kasumi-guitar',
          gifPlacement: ['composer', 'bottom-left'].includes(s.gifPlacement) ? s.gifPlacement : 'composer',
          gifSize: typeof s.gifSize === 'number' && Number.isFinite(s.gifSize)
            ? Math.min(136, Math.max(60, Math.round(s.gifSize))) : 92,
          customGifFile: typeof s.customGifFile === 'string' ? s.customGifFile : '',
          enableBackstagePass: s.enableBackstagePass !== false,
          replaceNewChatLogo: s.replaceNewChatLogo !== false,
          enableClickSound: s.enableClickSound !== false,
          soundVolume: typeof s.soundVolume === 'number' && Number.isFinite(s.soundVolume)
            ? Math.min(1, Math.max(0, s.soundVolume)) : 0.72,
          replaceThinkingIndicator: s.replaceThinkingIndicator !== false,
          thinkingStyle: ['gif', 'star', 'members'].includes(s.thinkingStyle) ? s.thinkingStyle : 'gif',
          thinkingIconSize: typeof s.thinkingIconSize === 'number' && Number.isFinite(s.thinkingIconSize)
            ? Math.min(32, Math.max(16, Math.round(s.thinkingIconSize))) : 24,
          enableSettingsCorner: s.enableSettingsCorner !== false
        },
        assets: a,
        svgs
      };
    }

    function sendHostPatch(patch) {
      try {
        if (typeof globalThis.__agyPopipaHost === 'function') {
          globalThis.__agyPopipaHost(JSON.stringify({ type: 'updateSettings', patch }));
        }
      } catch {}
    }

    // --- Web Audio: Poppin'Party Sparkling Dmaj9 Star-Beat Chime + Custom Audio ---
    function base64ToArrayBuffer(b64) {
      const binary = atob(b64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
      return bytes.buffer;
    }

    async function ensureDecodedAudio() {
      const b64 = config.assets.customAudioBase64;
      if (!b64) return null;
      const key = `${config.assets.customAudioMime}:${b64.length}:${b64.slice(0, 24)}`;
      if (decodedAudioBuffer && decodedAudioKey === key) return decodedAudioBuffer;
      if (decodingPromise && decodedAudioKey === key) return decodingPromise;
      const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtx) audioCtx = new AudioCtx();
      decodedAudioKey = key;
      decodingPromise = audioCtx.decodeAudioData(base64ToArrayBuffer(b64))
        .then(buf => { decodedAudioBuffer = buf; decodingPromise = null; return buf; })
        .catch(() => { decodingPromise = null; return null; });
      return decodingPromise;
    }

    function playSynthPopipaChord(kind = 'stage') {
      const vol = config.settings.soundVolume;
      if (!config.settings.enableClickSound || vol <= 0) return;
      try {
        const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime + 0.01;

        // Bright, uplifting KiraKira Dmaj9 starlight sparkle!
        const notes = kind === 'pet'
          ? [880.0, 1174.66, 1479.98, 1760.0] // A5 D6 F#6 A6 — joyful twinkling starbell
          : [293.66, 440.0, 587.33, 659.25, 739.99, 1174.66]; // D4 A4 D5 E5 F#5 D6 — STAR BEAT! sparkle chord
        const spacing = kind === 'pet' ? 0.048 : 0.056;

        const master = audioCtx.createGain();
        master.gain.setValueAtTime(vol * 0.22, now);
        master.connect(audioCtx.destination);

        notes.forEach((freq, idx) => {
          const t0 = now + idx * spacing;
          const osc = audioCtx.createOscillator();
          const osc2 = audioCtx.createOscillator();
          const filter = audioCtx.createBiquadFilter();
          const gain = audioCtx.createGain();

          osc.type = 'triangle';
          osc2.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          osc2.frequency.setValueAtTime(freq * 2, t0);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(3600, t0);
          filter.frequency.exponentialRampToValueAtTime(920, t0 + 1.05);

          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.42 / Math.sqrt(idx + 1), t0 + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0008, t0 + (kind === 'pet' ? 0.72 : 1.18));

          const harm = audioCtx.createGain();
          harm.gain.setValueAtTime(0.20, t0);

          osc.connect(filter);
          osc2.connect(harm);
          harm.connect(filter);
          filter.connect(gain);
          gain.connect(master);

          osc.start(t0);
          osc2.start(t0);
          osc.stop(t0 + 1.3);
          osc2.stop(t0 + 1.3);
        });
      } catch {}
    }

    async function playPopipaSound(kind = 'stage') {
      if (!config.settings.enableClickSound || config.settings.soundVolume <= 0) return;
      if (kind === 'stage' && config.assets.customAudioBase64) {
        try {
          const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
          if (AudioCtx) {
            if (!audioCtx) audioCtx = new AudioCtx();
            if (audioCtx.state === 'suspended') await audioCtx.resume().catch(() => {});
            const buf = await ensureDecodedAudio();
            if (buf && audioCtx) {
              const src = audioCtx.createBufferSource();
              src.buffer = buf;
              const g = audioCtx.createGain();
              g.gain.value = config.settings.soundVolume;
              src.connect(g);
              g.connect(audioCtx.destination);
              src.start(0);
              return;
            }
          }
        } catch {}
      }
      playSynthPopipaChord(kind);
    }

    // --- Toast & Member Stamp Showcase ---
    function showMemberStampToast(customQuote = null) {
      const q = customQuote || STAGE_QUOTES[Math.floor(Math.random() * STAGE_QUOTES.length)];
      let el = document.getElementById(STAMP_TOAST_ID);
      if (!el) {
        el = document.createElement('div');
        el.id = STAMP_TOAST_ID;
        document.body.appendChild(el);
      }
      const stampSrc = config.assets.stamps?.[q.stampKey] || '';
      el.innerHTML = '';
      if (stampSrc) {
        const img = document.createElement('img');
        img.src = stampSrc;
        img.alt = q.who;
        el.appendChild(img);
      }
      const body = document.createElement('div');
      body.className = 'pp-toast-text';
      const name = document.createElement('div');
      name.className = 'pp-toast-who';
      name.textContent = `★ ${q.who}`;
      const line = document.createElement('div');
      line.className = 'pp-toast-line';
      line.textContent = q.text;
      body.appendChild(name);
      body.appendChild(line);
      el.appendChild(body);

      el.classList.remove('show');
      void el.offsetWidth;
      el.classList.add('show');
      if (stampTimer) clearTimeout(stampTimer);
      stampTimer = setTimeout(() => el.classList.remove('show'), 2900);
    }

    // --- Quick Popover ---
    function closePopover() {
      document.getElementById(POPOVER_ID)?.remove();
    }

    function openPopover(anchorEl, event) {
      closePopover();
      const pop = document.createElement('div');
      pop.id = POPOVER_ID;

      const head = document.createElement('div');
      head.className = 'pp-pop-head';
      head.textContent = "⭐ Poppin'Party 主题快捷开关";
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', closePopover);
      head.appendChild(closeBtn);
      pop.appendChild(head);

      const items = [
        ['enabled', "启用 Poppin'Party 主题（总开关）"],
        ['enableStageTheme', '星夜莓紫舞台背景与质感 UI'],
        ['enableHeroMascot', '右下角五人舞台精绘与星光环'],
        ['enableLeftCompanion', '左下角五人 Q 版乐队小剧场'],
        ['enableMemberDock', '左侧五人成员快捷切人徽章'],
        ['enableKasumiGif', '可动香澄弹吉他 GIF 挂件'],
        ['enableBackstagePass', '左侧 STAR BEAT 后台通行证'],
        ['enablePetals', '飘落星芒、樱瓣与音符'],
        ['replaceNewChatLogo', "新建会话页 Poppin'Party 徽标"],
        ['replaceThinkingIndicator', '侧边栏动态思考图标']
      ];

      for (const [key, label] of items) {
        const row = document.createElement('label');
        row.className = 'pp-pop-row';
        const span = document.createElement('span');
        span.textContent = label;
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = Boolean(config.settings[key]);
        cb.addEventListener('change', () => {
          const patch = { [key]: cb.checked };
          config.settings = { ...config.settings, ...patch };
          syncAll();
          sendHostPatch(patch);
        });
        row.appendChild(span);
        row.appendChild(cb);
        pop.appendChild(row);
      }

      const hint = document.createElement('div');
      hint.className = 'pp-pop-hint';
      hint.textContent = '点击左侧五人宝石头像可秒切主唱，更多精调在右侧「星光璀璨」面板';
      pop.appendChild(hint);

      document.body.appendChild(pop);
      const rect = anchorEl?.getBoundingClientRect?.() || { right: window.innerWidth - 280, top: 44 };
      const x = Math.min(window.innerWidth - 278, Math.max(12, event?.clientX || rect.right - 260));
      const y = Math.min(window.innerHeight - 330, Math.max(12, event?.clientY || rect.bottom + 8));
      pop.style.left = `${x}px`;
      pop.style.top = `${y}px`;

      const onOutside = e => {
        if (!pop.contains(e.target)) {
          closePopover();
          document.removeEventListener('mousedown', onOutside, true);
        }
      };
      setTimeout(() => document.addEventListener('mousedown', onOutside, true), 0);
    }

    // --- Complete Starlight Twilight-Berry Luxury CSS ---
    function ensureStyle() {
      if (typeof document === 'undefined') return;
      let style = document.getElementById(STYLE_ID);
      const bandCornerBg = config.assets.ensembleDataUrl
        ? `background-image: url("${config.assets.ensembleDataUrl}") !important;`
        : '';

      // Offset toggle pill cleanly if Hakimi and/or Roselia pills also exist!
      const hasHakimi = Boolean(document.getElementById('hakimi-theme-toggle'));
      const hasRoselia = Boolean(document.getElementById('roselia-theme-toggle'));
      const toggleRight = 148 + (hasHakimi ? 108 : 0) + (hasRoselia ? 108 : 0);

      const css = `
        [${LOGO_HIDDEN_ATTR}="true"] { display: none !important; }
        [${SPINNER_HIDDEN_ATTR}="true"] { display: none !important; }

        /* Coexist seamlessly when Hakimi, Roselia, or Mewtype theme is also installed */
        html.popipa-theme-on #hakimi-theme-stage,
        html.popipa-theme-on #roselia-theme-stage,
        html.popipa-theme-on #roselia-member-dock,
        html.popipa-theme-on #roselia-yukina-pet,
        html.popipa-theme-on #mewtype-theme-stage,
        html.popipa-theme-on #mewtype-member-dock,
        html.popipa-theme-on #mewtype-member-pet {
          opacity: 0 !important;
          display: none !important;
          pointer-events: none !important;
        }

        html.popipa-theme-on,
        html.popipa-theme-on body {
          background: #140c24 !important;
          background-color: #140c24 !important;
        }

        #${STAGE_ID} {
          position: fixed !important;
          z-index: 0 !important;
          pointer-events: none !important;
          overflow: hidden !important;
          container-type: size;
          background: #140c24;
          opacity: 0;
          transition: opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1);
        }
        html.popipa-theme-on #${STAGE_ID} {
          opacity: var(--pp-stage-opacity, 0.94);
        }

        #${STAGE_ID} .pp-bg-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          z-index: 0;
        }
        #${STAGE_ID} .pp-stars-canvas,
        #${STAGE_ID} .pp-petals-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          pointer-events: none;
        }
        #${STAGE_ID} .pp-stars-canvas { z-index: 1; }
        #${STAGE_ID} .pp-svg-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 2;
        }
        #${STAGE_ID} .pp-props-layer {
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
        }
        #${STAGE_ID} .pp-petals-canvas { z-index: 4; }

        #${STAGE_ID} .pp-reading-veil {
          position: absolute;
          left: 50%;
          top: 16px;
          bottom: 16px;
          width: min(860px, 68cqw);
          transform: translateX(-50%);
          z-index: 4;
          pointer-events: none;
          background: linear-gradient(
            90deg,
            transparent 0%,
            rgba(18, 10, 34, 0.40) 12%,
            rgba(18, 10, 34, 0.50) 50%,
            rgba(18, 10, 34, 0.40) 88%,
            transparent 100%
          );
          -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 5%, #000 94%, transparent 100%);
          mask-image: linear-gradient(180deg, transparent 0%, #000 5%, #000 94%, transparent 100%);
        }
        #${STAGE_ID} .pp-svg-frame {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 5;
          pointer-events: none;
        }

        #${STAGE_ID} .pp-corner-filigree {
          position: absolute;
          left: 1.1cqw;
          top: 1.2cqh;
          height: min(18.5cqh, 13.8cqw);
          width: auto;
          filter: drop-shadow(0 0 10px rgba(255, 110, 168, 0.30));
        }

        #${STAGE_ID} .pp-pendant-wrap {
          position: absolute;
          right: 1.9cqw;
          top: 0.6cqh;
          transform-origin: 50% 0%;
          animation: pp-pendant-sway 7.0s ease-in-out infinite;
          will-change: transform;
        }
        #${STAGE_ID} .pp-pendant-svg {
          height: min(23cqh, 15.2cqw);
          width: auto;
          display: block;
          filter: drop-shadow(0 0 10px rgba(255, 198, 112, 0.30));
        }

        /* Left-Edge 5-Member Interactive Jewel Cameo Dock (z-index:8 -> clickable above app-root:1, always below modals/settings!) */
        #${DOCK_ID} {
          position: fixed;
          z-index: 8;
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 7px 6px;
          border-radius: 999px;
          background: linear-gradient(180deg, rgba(32, 17, 56, 0.80), rgba(44, 18, 60, 0.84));
          border: 1px solid rgba(255, 162, 202, 0.32);
          box-shadow: 0 8px 24px rgba(10, 4, 22, 0.50), inset 0 1px 0 rgba(255, 226, 150, 0.22);
          backdrop-filter: blur(12px);
          pointer-events: auto;
          transition: opacity 220ms ease;
        }
        #${DOCK_ID} .pp-member-btn {
          position: relative;
          width: 34px;
          height: 34px;
          padding: 2px;
          border-radius: 50%;
          border: 1.5px solid var(--m-col, rgba(255, 162, 202, 0.65));
          background: #201134;
          cursor: pointer;
          transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease, border-color 200ms ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        #${DOCK_ID} .pp-member-btn:hover {
          transform: scale(1.16) translateX(2px);
          box-shadow: 0 0 14px var(--m-col, rgba(255, 132, 184, 0.70));
        }
        #${DOCK_ID} .pp-member-btn.is-active {
          border-color: #ffe8a8;
          box-shadow: 0 0 0 2px rgba(255, 226, 150, 0.38), 0 0 16px var(--m-col, rgba(255, 120, 178, 0.82));
          transform: scale(1.08);
        }
        #${DOCK_ID} .pp-member-btn img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          display: block;
          pointer-events: none;
        }

        /* Left-Middle STAR BEAT Backstage Pass */
        #${STAGE_ID} .pp-backstage-wrap {
          position: absolute;
          left: clamp(68px, 5.8cqw, 86px);
          top: 30cqh;
          width: clamp(122px, 11.4cqw, 168px);
          transform-origin: 50% -18px;
          animation: pp-pass-sway 8.2s ease-in-out infinite;
          pointer-events: none;
          z-index: 4;
          transition: opacity 240ms ease;
        }
        #${STAGE_ID}[data-pp-narrow="1"] .pp-backstage-wrap {
          opacity: 0;
        }
        #${STAGE_ID} .pp-pass-thread {
          position: absolute;
          left: 50%;
          bottom: 100%;
          width: 1px;
          height: min(10cqh, 76px);
          margin-left: -0.5px;
          background: linear-gradient(180deg, rgba(255, 226, 150, 0.16), rgba(255, 226, 150, 0.74));
        }
        #${STAGE_ID} .pp-pass-card {
          position: relative;
          border-radius: 10px;
          padding: 7px 7px 9px;
          background: linear-gradient(160deg, rgba(44, 22, 68, 0.90), rgba(26, 14, 46, 0.95));
          border: 1px solid rgba(255, 186, 214, 0.36);
          box-shadow: 0 12px 28px rgba(10, 4, 22, 0.58), inset 0 1px 0 rgba(255, 226, 150, 0.26);
        }
        #${STAGE_ID} .pp-pass-pin {
          position: absolute;
          left: 50%;
          top: -6px;
          width: 11px;
          height: 11px;
          transform: translateX(-50%) rotate(45deg);
          background: linear-gradient(135deg, #fff0c2, #ff669c);
          border: 1px solid rgba(28, 14, 44, 0.85);
          box-shadow: 0 0 8px rgba(255, 110, 168, 0.72);
        }
        #${STAGE_ID} .pp-pass-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font: 600 8.5px/1 "Segoe UI", system-ui, sans-serif;
          letter-spacing: 0.14em;
          color: #ffe296;
          margin-bottom: 5px;
          padding: 0 2px;
        }
        #${STAGE_ID} .pp-pass-photo {
          width: 100%;
          aspect-ratio: 16 / 10.5;
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid rgba(255, 186, 214, 0.28);
          background: #1a102c;
        }
        #${STAGE_ID} .pp-pass-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 22%;
          display: block;
        }
        #${STAGE_ID} .pp-pass-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 6px;
          padding: 0 2px;
          font: 500 9px/1 "Segoe UI", system-ui, sans-serif;
          color: rgba(255, 214, 232, 0.84);
        }
        #${STAGE_ID} .pp-pass-dots {
          display: inline-flex;
          gap: 3px;
        }
        #${STAGE_ID} .pp-pass-dots i {
          width: 4.5px;
          height: 4.5px;
          border-radius: 50%;
          display: block;
        }

        /* Bottom-Left 5-Member Chibi Band Alcove */
        #${STAGE_ID} .pp-bl-companion {
          position: absolute;
          left: 1.4cqw;
          bottom: 1.6cqh;
          z-index: 4;
          width: min(calc(24.5cqw - 4cqw * var(--pp-right-open-p, 0)), calc(34cqh - 6cqh * var(--pp-right-open-p, 0)));
          max-width: 288px;
          min-width: 138px;
          pointer-events: none;
          display: flex;
          align-items: flex-end;
          justify-content: flex-start;
          transform-origin: 40% 90%;
          animation: pp-bl-breathe 6.0s ease-in-out infinite;
          transition: opacity 240ms ease;
        }
        #${STAGE_ID}[data-pp-tiny="1"] .pp-bl-companion {
          opacity: 0;
        }
        #${STAGE_ID} .pp-bl-companion::before {
          content: "";
          position: absolute;
          left: 4%;
          right: 4%;
          bottom: 2%;
          height: 52%;
          border-radius: 50%;
          background: radial-gradient(ellipse at center, rgba(255, 114, 174, 0.24) 0%, rgba(255, 224, 138, 0.12) 52%, transparent 76%);
          z-index: 0;
        }
        #${STAGE_ID} .pp-bl-companion img {
          position: relative;
          z-index: 1;
          width: 100%;
          height: auto;
          object-fit: contain;
          display: block;
          filter: saturate(1.06) drop-shadow(0 6px 16px rgba(14, 6, 28, 0.52));
        }

        /* Bottom-Right Unified Full-Art Spotlight Hero */
        #${STAGE_ID} .pp-hero-unit {
          position: absolute;
          right: calc(-1.2cqw + 0.8cqw * var(--pp-right-open-p, 0));
          bottom: 0;
          height: min(calc(72cqh - 11cqh * var(--pp-right-open-p, 0)), calc(46cqw - 6cqw * var(--pp-right-open-p, 0)));
          aspect-ratio: 740 / 860;
          z-index: 3;
          overflow: visible;
          transform-origin: 60% 90%;
          animation: pp-hero-float 6.6s ease-in-out infinite;
          pointer-events: none;
          will-change: transform;
        }
        #${STAGE_ID} .pp-hero-unit > svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
        }
        #${STAGE_ID} .pp-halo-back { z-index: 1; }
        #${STAGE_ID} .pp-hero-img-wrap {
          position: absolute;
          inset: 6% 3% 0% 3%;
          z-index: 2;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        #${STAGE_ID} .pp-hero-img-wrap img {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
          transition: opacity 220ms ease;
          filter: saturate(1.06) contrast(1.03) drop-shadow(0 6px 20px rgba(14, 6, 28, 0.52));
        }
        #${STAGE_ID} .pp-halo-front { z-index: 3; }

        /* Bottom Hairline 5-Member Star-Beat Equalizer */
        #${STAGE_ID} .pp-eq-bar {
          position: absolute;
          left: 24px;
          right: 24px;
          bottom: 11px;
          height: 3px;
          z-index: 5;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 10px;
          opacity: 0.48;
          pointer-events: none;
        }
        #${STAGE_ID} .pp-eq-seg {
          border-radius: 999px;
          animation: pp-eq-breathe var(--dur, 4.2s) ease-in-out var(--delay, 0s) infinite;
        }

        /* Animated Kasumi Random-Star GIF Pet (Fixed interactive desk-pet, stays below Settings/Modals) */
        #${PET_ID} {
          position: fixed;
          z-index: 9;
          background: transparent;
          border: none;
          padding: 0;
          margin: 0;
          cursor: pointer;
          pointer-events: auto;
          user-select: none;
          -webkit-user-select: none;
          display: inline-flex;
          align-items: flex-end;
          justify-content: center;
          filter: drop-shadow(0 6px 14px rgba(12, 4, 24, 0.58)) drop-shadow(0 0 12px rgba(255, 128, 184, 0.26));
          transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), filter 220ms ease, opacity 220ms ease;
        }
        #${PET_ID}:hover {
          transform: translateY(-4px) scale(1.06);
          filter: drop-shadow(0 10px 20px rgba(12, 4, 24, 0.66)) drop-shadow(0 0 18px rgba(255, 224, 138, 0.46));
        }
        #${PET_ID}:active { transform: scale(0.94); }
        #${PET_ID}.is-happy { animation: pp-pet-joy 620ms cubic-bezier(0.34, 1.56, 0.64, 1); }
        #${PET_ID} img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          pointer-events: none;
        }
        .pp-float-bubble {
          position: absolute;
          left: 50%;
          bottom: calc(100% + 2px);
          transform: translateX(-50%);
          pointer-events: none;
          white-space: nowrap;
          font: 600 11.5px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          padding: 4px 11px;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(58, 22, 74, 0.95), rgba(34, 16, 56, 0.96));
          color: #fff4fa;
          border: 1px solid rgba(255, 206, 146, 0.56);
          box-shadow: 0 6px 18px rgba(10, 4, 22, 0.56);
          backdrop-filter: blur(10px);
          animation: pp-bubble-rise 1500ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          z-index: 10;
        }

        /* New Chat Page Poppin'Party Radiant Logo */
        .agy-popipa-logo-btn {
          background: transparent;
          border: none;
          padding: 4px 10px;
          margin: 0 auto 4px;
          cursor: pointer;
          display: inline-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 5px;
          position: relative;
          outline: none;
          user-select: none;
          -webkit-user-select: none;
          transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1), filter 240ms ease;
        }
        .agy-popipa-logo-btn:hover {
          transform: scale(1.05) translateY(-2px);
          filter: drop-shadow(0 0 22px rgba(255, 114, 174, 0.50));
        }
        .agy-popipa-logo-btn:active { transform: scale(0.96); }
        .agy-popipa-logo-btn.is-ringing { animation: pp-logo-pulse 640ms cubic-bezier(0.34, 1.56, 0.64, 1); }
        .agy-popipa-logo-btn img {
          display: block;
          width: clamp(172px, 23vw, 256px);
          height: auto;
          object-fit: contain;
          pointer-events: none;
          filter: drop-shadow(0 4px 16px rgba(255, 92, 152, 0.42));
        }
        .agy-popipa-logo-sub {
          font: 600 9.5px/1.2 "Georgia", "Times New Roman", serif;
          letter-spacing: 0.26em;
          color: rgba(255, 226, 150, 0.86);
          text-transform: uppercase;
          text-shadow: 0 1px 8px rgba(16, 6, 30, 0.85);
          pointer-events: none;
        }

        /* Sidebar Thinking Indicator */
        .agy-popipa-thinking-img {
          width: var(--agy-popipa-think-size, 24px);
          height: var(--agy-popipa-think-size, 24px);
          object-fit: contain;
          display: inline-block;
          vertical-align: middle;
          flex-shrink: 0;
          pointer-events: none;
          user-select: none;
          -webkit-user-select: none;
          filter: drop-shadow(0 0 5px rgba(255, 138, 188, 0.42));
        }
        .agy-popipa-thinking-img.is-star { animation: pp-rot-cw 6.5s linear infinite; }
        .agy-popipa-thinking-img.is-member {
          border-radius: 50%;
          border: 1px solid rgba(255, 214, 150, 0.55);
          animation: pp-think-bob 2.0s ease-in-out infinite;
        }

        /* Native Settings Bottom-Right Popipa Ensemble Corner */
        [${SETTINGS_HOST_ATTR}="true"] {
          ${bandCornerBg}
          background-repeat: no-repeat !important;
          background-position: right 16px bottom 6px !important;
          background-size: 210px auto !important;
          background-attachment: scroll !important;
        }

        /* Hide floating dock, pet, and stage props cleanly when Settings / Management / Modal is open */
        html.pp-overlay-open #${DOCK_ID},
        html.pp-overlay-open #${PET_ID},
        html.pp-overlay-open #${STAGE_ID} .pp-backstage-wrap,
        html.pp-overlay-open #${STAGE_ID} .pp-bl-companion,
        html.pp-overlay-open #${STAGE_ID} .pp-hero-unit,
        html.pp-overlay-open #${STAGE_ID} .pp-pendant-wrap,
        html.pp-overlay-open #${STAGE_ID} .pp-corner-ribbon {
          display: none !important;
          pointer-events: none !important;
        }

        /* Official Member Stamp Toast */
        #${STAMP_TOAST_ID} {
          position: fixed;
          right: 22px;
          bottom: 24px;
          z-index: 2147482900;
          display: flex;
          align-items: center;
          gap: 12px;
          max-width: 344px;
          padding: 10px 14px;
          border-radius: 14px;
          background: linear-gradient(155deg, rgba(44, 20, 68, 0.95), rgba(24, 12, 44, 0.97));
          border: 1px solid rgba(255, 186, 214, 0.42);
          box-shadow: 0 14px 36px rgba(10, 4, 22, 0.68), 0 0 24px rgba(255, 110, 168, 0.24);
          backdrop-filter: blur(16px);
          color: #fff4fa;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          pointer-events: none;
          opacity: 0;
          transform: translateY(14px) scale(0.95);
          transition: opacity 240ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        #${STAMP_TOAST_ID}.show { opacity: 1; transform: translateY(0) scale(1); }
        #${STAMP_TOAST_ID} img {
          width: 68px;
          height: auto;
          object-fit: contain;
          flex-shrink: 0;
          filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.42));
        }
        #${STAMP_TOAST_ID} .pp-toast-who {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #ffe296;
          margin-bottom: 3px;
        }
        #${STAMP_TOAST_ID} .pp-toast-line {
          font-size: 12.5px;
          line-height: 1.4;
          color: rgba(255, 242, 248, 0.96);
        }

        /* Top-Right Toggle Pill */
        #${TOGGLE_ID} {
          position: fixed;
          top: 5px;
          right: ${toggleRight}px;
          z-index: 99999;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          height: 22px;
          padding: 0 10px;
          border-radius: 999px;
          border: 1px solid rgba(255, 168, 204, 0.42);
          background: rgba(34, 16, 56, 0.76);
          color: rgba(255, 238, 246, 0.94);
          font: 500 11px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          cursor: pointer;
          opacity: 0.60;
          transition: opacity 0.2s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
          backdrop-filter: blur(8px);
          user-select: none;
          -webkit-app-region: no-drag;
        }
        #${TOGGLE_ID}:hover {
          opacity: 1;
          background: rgba(54, 24, 78, 0.96);
          border-color: rgba(255, 226, 150, 0.80);
          box-shadow: 0 0 12px rgba(255, 114, 174, 0.36);
        }

        /* Quick Popover */
        #${POPOVER_ID} {
          position: fixed;
          z-index: 2147483100;
          width: 268px;
          padding: 11px 13px;
          border-radius: 13px;
          background: linear-gradient(160deg, rgba(40, 18, 64, 0.97), rgba(22, 12, 42, 0.98));
          color: #fff4fa;
          border: 1px solid rgba(255, 176, 210, 0.36);
          box-shadow: 0 16px 40px rgba(8, 3, 18, 0.70);
          font: 12px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          backdrop-filter: blur(16px);
        }
        #${POPOVER_ID} .pp-pop-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 600;
          font-size: 12.5px;
          color: #ffe296;
          margin-bottom: 8px;
          padding-bottom: 7px;
          border-bottom: 1px solid rgba(255, 182, 212, 0.18);
        }
        #${POPOVER_ID} .pp-pop-head button {
          background: none;
          border: none;
          color: inherit;
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
        }
        #${POPOVER_ID} .pp-pop-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 4.5px 0;
          gap: 8px;
          cursor: pointer;
        }
        #${POPOVER_ID} .pp-pop-row input[type="checkbox"] {
          accent-color: #ff629c;
          cursor: pointer;
          width: 15px;
          height: 15px;
        }
        #${POPOVER_ID} .pp-pop-hint {
          margin-top: 7px;
          padding-top: 7px;
          border-top: 1px solid rgba(255, 182, 212, 0.16);
          font-size: 11px;
          color: rgba(242, 206, 226, 0.80);
        }

        /* --- Luxury Poppin'Party Twilight-Berry & Champagne-Gold Frosted Surfaces --- */
        html.popipa-theme-on [data-pp-app-root="1"],
        html.popipa-theme-on [data-hk-app-root="1"],
        html.popipa-theme-on [data-rs-app-root="1"] {
          position: relative;
          z-index: 1;
        }
        html.popipa-theme-on [data-pp-surface="stage"],
        html.popipa-theme-on [data-hk-surface="stage"],
        html.popipa-theme-on [data-rs-surface="stage"] {
          background: transparent !important;
          background-color: transparent !important;
        }
        html.popipa-theme-on [data-pp-surface="fade"],
        html.popipa-theme-on [data-hk-surface="fade"],
        html.popipa-theme-on [data-rs-surface="fade"] {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
        }
        html.popipa-theme-on [data-pp-surface="chrome"],
        html.popipa-theme-on [data-hk-surface="chrome"],
        html.popipa-theme-on [data-rs-surface="chrome"] {
          background: rgba(24, 13, 42, 0.94) !important;
          background-color: rgba(24, 13, 42, 0.94) !important;
          border-color: rgba(255, 168, 204, 0.18) !important;
        }
        html.popipa-theme-on [data-pp-surface="chrome-btn"],
        html.popipa-theme-on [data-hk-surface="chrome-btn"],
        html.popipa-theme-on [data-rs-surface="chrome-btn"] {
          background: transparent !important;
          background-color: transparent !important;
        }
        html.popipa-theme-on [data-pp-surface="chrome-btn"]:hover,
        html.popipa-theme-on [data-hk-surface="chrome-btn"]:hover,
        html.popipa-theme-on [data-rs-surface="chrome-btn"]:hover {
          background: rgba(255, 108, 168, 0.22) !important;
        }
        html.popipa-theme-on [data-pp-surface="sidebar"],
        html.popipa-theme-on [data-hk-surface="sidebar"],
        html.popipa-theme-on [data-rs-surface="sidebar"] {
          background: linear-gradient(180deg, #170e2a 0%, #201136 58%, #25133c 100%) !important;
          background-color: #190f2e !important;
          border-right: 1px solid rgba(255, 170, 206, 0.18) !important;
        }
        html.popipa-theme-on [data-pp-surface="sidebar-row"],
        html.popipa-theme-on [data-hk-surface="sidebar-row"],
        html.popipa-theme-on [data-rs-surface="sidebar-row"] {
          background: rgba(36, 18, 58, 0.54) !important;
          background-color: rgba(36, 18, 58, 0.54) !important;
        }
        html.popipa-theme-on [data-pp-surface="sidebar-active"],
        html.popipa-theme-on [data-hk-surface="sidebar-active"],
        html.popipa-theme-on [data-rs-surface="sidebar-active"] {
          background: linear-gradient(90deg, rgba(255, 92, 152, 0.34), rgba(182, 114, 240, 0.24)) !important;
          background-color: rgba(210, 86, 146, 0.32) !important;
          border: 1px solid rgba(255, 224, 148, 0.48) !important;
          box-shadow: inset 3px 0 0 #ff7eb0, 0 4px 16px rgba(14, 6, 28, 0.36) !important;
        }
        html.popipa-theme-on [data-pp-surface="pane"],
        html.popipa-theme-on [data-hk-surface="pane"],
        html.popipa-theme-on [data-rs-surface="pane"] {
          background: rgba(24, 13, 42, 0.95) !important;
          background-color: rgba(24, 13, 42, 0.95) !important;
          border-color: rgba(255, 170, 206, 0.18) !important;
        }
        html.popipa-theme-on [data-pp-surface="composer"],
        html.popipa-theme-on [data-hk-surface="composer"],
        html.popipa-theme-on [data-rs-surface="composer"] {
          background: linear-gradient(158deg, rgba(44, 20, 68, 0.86), rgba(26, 14, 46, 0.92)) !important;
          background-color: rgba(36, 18, 58, 0.89) !important;
          backdrop-filter: blur(18px) saturate(1.22);
          border: 1.5px solid rgba(255, 174, 208, 0.48) !important;
          outline: none !important;
          box-shadow:
            0 0 0 1px rgba(255, 110, 168, 0.20),
            0 12px 34px rgba(10, 4, 22, 0.58),
            inset 0 1px 0 rgba(255, 226, 150, 0.24) !important;
          transition: border-color 0.22s ease, box-shadow 0.22s ease;
        }
        html.popipa-theme-on [data-pp-surface="composer"]:focus-within,
        html.popipa-theme-on [data-hk-surface="composer"]:focus-within,
        html.popipa-theme-on [data-rs-surface="composer"]:focus-within {
          border-color: rgba(255, 226, 150, 0.82) !important;
          box-shadow:
            0 0 0 1px rgba(255, 168, 206, 0.36),
            0 0 28px rgba(255, 108, 168, 0.28),
            0 12px 36px rgba(10, 4, 22, 0.64) !important;
        }
        html.popipa-theme-on [data-pp-surface="composer"] > div,
        html.popipa-theme-on [data-hk-surface="composer"] > div,
        html.popipa-theme-on [data-rs-surface="composer"] > div {
          border-color: rgba(255, 174, 208, 0.16) !important;
        }
        html.popipa-theme-on [data-pp-surface="card"],
        html.popipa-theme-on [data-hk-surface="card"],
        html.popipa-theme-on [data-rs-surface="card"] {
          background: rgba(34, 17, 56, 0.88) !important;
          background-color: rgba(34, 17, 56, 0.88) !important;
          border: 1px solid rgba(255, 174, 208, 0.26) !important;
          backdrop-filter: blur(14px) saturate(1.15);
          box-shadow: 0 8px 26px rgba(10, 4, 22, 0.50) !important;
        }
        html.popipa-theme-on [data-pp-surface="bubble"],
        html.popipa-theme-on [data-hk-surface="bubble"],
        html.popipa-theme-on [data-rs-surface="bubble"] {
          background: linear-gradient(145deg, rgba(84, 34, 96, 0.84), rgba(62, 28, 92, 0.84)) !important;
          background-color: rgba(74, 32, 94, 0.84) !important;
          border: 1px solid rgba(255, 186, 214, 0.36) !important;
          backdrop-filter: blur(10px);
        }

        /* Animations */
        #${STAGE_ID} .pp-spin-cw-ultra { transform-box: fill-box; transform-origin: center; animation: pp-rot-cw 250s linear infinite; }
        #${STAGE_ID} .pp-spin-ccw-slow { transform-box: fill-box; transform-origin: center; animation: pp-rot-ccw 170s linear infinite; }
        #${STAGE_ID} .pp-spin-ccw { transform-box: fill-box; transform-origin: center; animation: pp-rot-ccw 112s linear infinite; }
        #${STAGE_ID} .pp-twinkle { animation: pp-star-twinkle var(--dur, 4.2s) ease-in-out var(--delay, 0s) infinite; }
        #${STAGE_ID} .pp-orbit-dash { animation: pp-dash-flow 15s linear infinite; }
        #${STAGE_ID} .pp-orbit-sway { animation: pp-ring-pulse 7.0s ease-in-out infinite; }
        #${STAGE_ID} .pp-hero-aura { animation: pp-aura-pulse 6.0s ease-in-out infinite; }

        @keyframes pp-rot-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pp-rot-ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes pp-hero-float {
          0%, 100% { transform: translate3d(0, 0px, 0) rotate(0deg); }
          50% { transform: translate3d(0, -6px, 0) rotate(-0.45deg); }
        }
        @keyframes pp-bl-breathe {
          0%, 100% { transform: translate3d(0, 0px, 0) scaleY(1); }
          50% { transform: translate3d(0, -3px, 0) scaleY(1.018); }
        }
        @keyframes pp-pendant-sway { 0%, 100% { transform: rotate(-2.2deg); } 50% { transform: rotate(2.2deg); } }
        @keyframes pp-pass-sway { 0%, 100% { transform: rotate(-2.4deg); } 50% { transform: rotate(-0.6deg); } }
        @keyframes pp-star-twinkle { 0%, 100% { opacity: 0.48; } 50% { opacity: 1; } }
        @keyframes pp-dash-flow { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -160; } }
        @keyframes pp-ring-pulse { 0%, 100% { opacity: 0.84; } 50% { opacity: 1; } }
        @keyframes pp-aura-pulse { 0%, 100% { opacity: 0.78; } 50% { opacity: 1; } }
        @keyframes pp-eq-breathe { 0%, 100% { opacity: 0.36; transform: scaleX(0.96); } 50% { opacity: 0.94; transform: scaleX(1); } }
        @keyframes pp-pet-joy {
          0%, 100% { transform: scale(1) rotate(0deg); }
          22% { transform: scale(1.16, 0.88) rotate(-6deg) translateY(-6px); }
          48% { transform: scale(0.93, 1.13) rotate(6deg) translateY(-10px); }
          74% { transform: scale(1.06, 0.96) rotate(-2deg) translateY(-3px); }
        }
        @keyframes pp-logo-pulse {
          0%, 100% { transform: scale(1); }
          30% { transform: scale(1.09) translateY(-3px); }
          65% { transform: scale(0.97); }
        }
        @keyframes pp-bubble-rise {
          0% { opacity: 0; transform: translate(-50%, 6px) scale(0.84); }
          18% { opacity: 1; transform: translate(-50%, -4px) scale(1.03); }
          78% { opacity: 1; transform: translate(-50%, -18px) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -30px) scale(0.94); }
        }
        @keyframes pp-think-bob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-1.5px) rotate(-3deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          #${STAGE_ID} .pp-spin-cw-ultra,
          #${STAGE_ID} .pp-spin-ccw-slow,
          #${STAGE_ID} .pp-spin-ccw,
          #${STAGE_ID} .pp-hero-unit,
          #${STAGE_ID} .pp-bl-companion,
          #${STAGE_ID} .pp-pendant-wrap,
          #${STAGE_ID} .pp-backstage-wrap,
          #${STAGE_ID} .pp-twinkle,
          #${STAGE_ID} .pp-orbit-dash,
          #${STAGE_ID} .pp-orbit-sway,
          #${STAGE_ID} .pp-eq-seg,
          .agy-popipa-thinking-img {
            animation: none !important;
          }
        }
      `;

      if (!style) {
        style = document.createElement('style');
        style.id = STYLE_ID;
        (document.head || document.documentElement).appendChild(style);
      }
      if (style.textContent !== css) style.textContent = css;
      document.documentElement?.style?.setProperty?.('--agy-popipa-think-size', `${config.settings.thinkingIconSize}px`);
      document.documentElement?.style?.setProperty?.('--pp-stage-opacity', String(config.settings.stageIntensity));
    }

    // --- HiDPI Crisp Starlight Lattice & Concert Stardust Canvas ---
    function mulberry32(seed) {
      let a = seed >>> 0;
      return () => {
        a |= 0; a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function drawStar4(ctx, x, y, r, col, thin = 0.28) {
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const ang = (Math.PI / 2) * Math.floor(k / 2) + (k % 2 ? Math.PI / 4 : 0) - Math.PI / 2;
        const rr = k % 2 === 0 ? r : r * thin;
        const px = x + rr * Math.cos(ang);
        const py = y + rr * Math.sin(ang);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    }

    function drawStar5(ctx, x, y, r, col) {
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const ang = (k * Math.PI) / 5 - Math.PI / 2;
        const rr = k % 2 === 0 ? r : r * 0.44;
        const px = x + rr * Math.cos(ang);
        const py = y + rr * Math.sin(ang);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    }

    function renderCrispStarfield(stageW, stageH) {
      if (!starsCanvasEl || stageW < 10 || stageH < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const key = `${stageW}x${stageH}@${dpr}`;
      if (key === lastStarKey) return;
      lastStarKey = key;

      const pw = Math.round(stageW * dpr);
      const ph = Math.round(stageH * dpr);
      starsCanvasEl.width = pw;
      starsCanvasEl.height = ph;
      const ctx = starsCanvasEl.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, pw, ph);

      const W = 1600, H = 1000;
      const scale = Math.max(pw / W, ph / H);
      const offX = (pw - W * scale) * 0.5;
      const offY = (ph - H * scale) * 0.5;

      ctx.save();
      ctx.translate(offX, offY);
      ctx.scale(scale, scale);

      const trCv = document.createElement('canvas');
      trCv.width = pw;
      trCv.height = ph;
      const tctx = trCv.getContext('2d');
      if (tctx) {
        tctx.translate(offX, offY);
        tctx.scale(scale, scale);
        const step = 74;
        tctx.strokeStyle = 'rgba(255, 152, 198, 0.062)';
        tctx.lineWidth = 0.55 / Math.max(1, scale * 0.55);
        tctx.beginPath();
        for (let k = -H; k <= W + H; k += step) {
          tctx.moveTo(k, 0); tctx.lineTo(k + H, H);
          tctx.moveTo(k, 0); tctx.lineTo(k - H, H);
        }
        tctx.stroke();
        tctx.fillStyle = 'rgba(255, 226, 150, 0.14)';
        for (let i = 0; i <= Math.floor(W / step) + 1; i++) {
          for (let j = 0; j <= Math.floor(H / step) + 1; j++) {
            for (const [ox, oy] of [[0, 0], [step / 2, step / 2]]) {
              tctx.beginPath();
              tctx.arc(i * step + ox, j * step + oy, 1.05, 0, Math.PI * 2);
              tctx.fill();
            }
          }
        }
        tctx.globalCompositeOperation = 'destination-out';
        const mg = tctx.createRadialGradient(740, 472, 130, 740, 472, 600);
        mg.addColorStop(0, 'rgba(0,0,0,1)');
        mg.addColorStop(0.45, 'rgba(0,0,0,0.88)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        tctx.fillStyle = mg;
        tctx.fillRect(-200, -200, W + 400, H + 400);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(trCv, 0, 0);
        ctx.restore();
      }

      const rand = mulberry32(20150418);
      const gauss = () => Math.sqrt(-2.0 * Math.log(Math.max(1e-7, rand()))) * Math.cos(2.0 * Math.PI * rand());
      const ax = 85, ay = 82, bx = 1390, by = 520;
      const dist = Math.hypot(bx - ax, by - ay);
      const ux = (bx - ax) / dist, uy = (by - ay) / dist;
      const nx = -uy, ny = ux;
      const cols = [[255, 226, 150], [255, 126, 180], [116, 206, 255], [208, 162, 255]];
      const radii = [0.55, 0.7, 0.92, 1.15, 1.45];

      for (let i = 0; i < 1900; i++) {
        const s = Math.pow(rand(), 0.82);
        const off = gauss() * 58 * (0.6 + 0.6 * Math.sin(s * Math.PI));
        const x = ax + ux * dist * s + nx * off;
        const y = ay + uy * dist * s + ny * off;
        if (x < 0 || x > W || y < 0 || y > H) continue;
        if (x > 420 && x < 1180 && y > 110 && y < 860 && rand() < 0.78) continue;
        const r = radii[Math.floor(rand() * radii.length)];
        const c = cols[Math.floor(rand() * cols.length)];
        const al = (58 + rand() * 138) / 255;
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 200; i++) {
        const x = rand() * W, y = rand() * H;
        ctx.fillStyle = `rgba(255, 232, 198, ${(0.28 + rand() * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.65 + rand() * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }

      const starCols = ['rgba(255,226,150,0.88)', 'rgba(255,140,188,0.86)', 'rgba(122,210,255,0.82)'];
      for (let i = 0; i < 20; i++) {
        const x = 45 + rand() * (W - 90);
        const y = 45 + rand() * (H - 90);
        if (x > 440 && x < 1140 && y > 180 && y < 800) continue;
        drawStar4(ctx, x, y, 4.2 + rand() * 4.8, starCols[Math.floor(rand() * starCols.length)], 0.28);
      }

      ctx.restore();
    }

    // --- Sparkling Golden Stars, Sakura Petals & Musical Notes ---
    function initPetals(w, h) {
      const count = Math.max(12, Math.min(24, Math.round(w / 68)));
      petalParticles = [];
      for (let i = 0; i < count; i++) petalParticles.push(spawnPetal(w, h, true));
    }

    function spawnPetal(w, h, randomY = false) {
      const side = Math.random() < 0.5 ? 0 : 1;
      const x = side === 0
        ? Math.random() * Math.max(240, w * 0.34)
        : w - Math.random() * Math.max(260, w * 0.36);
      const r = Math.random();
      const kind = r < 0.44 ? 'petal' : (r < 0.78 ? 'star' : 'note');
      const palette = ['#ff80b2', '#ffe296', '#72ccff', '#d4a4ff', '#ffb6d2'];
      return {
        x,
        y: randomY ? Math.random() * h : -24 - Math.random() * 60,
        vx: -0.16 - Math.random() * 0.32,
        vy: 0.34 + Math.random() * 0.46,
        size: kind === 'note' ? (11 + Math.random() * 6) : (kind === 'star' ? (5 + Math.random() * 4.2) : (5.5 + Math.random() * 4.8)),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        swayAmp: 0.35 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.26 + Math.random() * 0.40,
        kind,
        glyph: Math.random() < 0.55 ? '♪' : '♫',
        hue: palette[Math.floor(Math.random() * palette.length)]
      };
    }

    function stopPetalLoop() {
      if (petalRafId) { cancelAnimationFrame(petalRafId); petalRafId = 0; }
      if (petalsCanvasEl) {
        const ctx = petalsCanvasEl.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, petalsCanvasEl.width, petalsCanvasEl.height);
      }
    }

    function startPetalLoop() {
      stopPetalLoop();
      if (disposed || !config.settings.enabled || !config.settings.enableStageTheme || !config.settings.enablePetals) return;
      if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (!petalsCanvasEl) return;

      const step = ts => {
        if (disposed || !config.settings.enabled || !config.settings.enableStageTheme || !config.settings.enablePetals) {
          petalRafId = 0;
          return;
        }
        petalRafId = requestAnimationFrame(step);
        if (document.hidden || ts - lastPetalTime < 30) return;
        lastPetalTime = ts;

        const w = lastStageLayout.width, h = lastStageLayout.height;
        if (w < 60 || h < 60) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pw = Math.round(w * dpr), ph = Math.round(h * dpr);
        if (petalsCanvasEl.width !== pw || petalsCanvasEl.height !== ph) {
          petalsCanvasEl.width = pw;
          petalsCanvasEl.height = ph;
          initPetals(w, h);
        }
        if (petalParticles.length === 0) initPetals(w, h);

        const ctx = petalsCanvasEl.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < petalParticles.length; i++) {
          const p = petalParticles[i];
          p.swayPhase += 0.025;
          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
          p.y += p.vy;
          p.rot += p.vrot;
          if (p.y > h + 30 || p.x < -40 || p.x > w + 40) {
            petalParticles[i] = spawnPetal(w, h, false);
            continue;
          }
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.hue;
          if (p.kind === 'note') {
            ctx.font = `${p.size.toFixed(1)}px Georgia, serif`;
            ctx.fillText(p.glyph, 0, 0);
          } else if (p.kind === 'star') {
            drawStar5(ctx, 0, 0, p.size, p.hue);
          } else {
            const s = p.size;
            ctx.beginPath();
            ctx.moveTo(0, -s);
            ctx.bezierCurveTo(s * 0.95, -s * 0.55, s * 0.85, s * 0.72, 0, s);
            ctx.bezierCurveTo(-s * 0.72, s * 0.55, -s * 0.88, -s * 0.45, 0, -s);
            ctx.fill();
          }
          ctx.restore();
        }
      };
      petalRafId = requestAnimationFrame(step);
    }

    // --- Layout Surface Scanner ---
    function parseDarkOpaqueBg(bgStr) {
      if (!bgStr || bgStr === 'transparent' || bgStr === 'rgba(0, 0, 0, 0)') return false;
      const m = bgStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return false;
      const r = +m[1], g = +m[2], b = +m[3], a = m[4] === undefined ? 1 : +m[4];
      return a > 0.70 && r < 72 && g < 64 && b < 96;
    }

    function isDarkGradientFade(bgImg) {
      if (!bgImg || bgImg === 'none' || !bgImg.includes('gradient')) return false;
      return /rgb\(\s*[0-5]?\d\s*,\s*[0-5]?\d\s*,\s*[0-6]?\d/.test(bgImg) ||
             /rgba\(\s*[0-5]?\d\s*,\s*[0-5]?\d\s*,\s*[0-6]?\d/.test(bgImg);
    }

    function elementClassName(el) {
      if (!el) return '';
      if (typeof el.className === 'string') return el.className;
      return el.className?.baseVal || '';
    }

    function isPanelLikeElement(el) {
      if (!el || el.nodeType !== 1) return false;
      if (el.tagName === 'ASIDE') return true;
      if (el.hasAttribute('data-panel') || el.hasAttribute('data-panel-id')) return true;
      const surf = el.getAttribute('data-pp-surface');
      if (surf === 'pane' || surf === 'sidebar') return true;
      return /(?:^|[\s_-])(sidebar|side-bar|pane|panel|drawer|inspector|subagent|right-rail|right-panel)(?:$|[\s_-])/i.test(elementClassName(el));
    }

    function isInsideOverlay(el) {
      let cur = el;
      while (cur && cur !== document.body) {
        const role = cur.getAttribute?.('role');
        if (role && SKIP_ROLES.has(role)) return true;
        if (cur.getAttribute?.('aria-modal') === 'true') return true;
        if (cur.hasAttribute?.('data-radix-popper-content-wrapper') ||
            cur.hasAttribute?.('data-radix-portal') ||
            cur.hasAttribute?.('data-floating-ui-portal')) return true;
        if (cur.parentElement === document.body && !OWN_IDS.has(cur.id)) {
          if (cur.getAttribute('data-pp-surface') === 'pane' || isPanelLikeElement(cur)) {
            cur = cur.parentElement;
            continue;
          }
          if (getComputedStyle(cur).position === 'fixed') {
            const r = cur.getBoundingClientRect();
            const vw = window.innerWidth || 1920;
            const vh = window.innerHeight || 1080;
            if (r.height >= vh * 0.40 && r.left >= vw - 2) { cur = cur.parentElement; continue; }
            return true;
          }
        }
        cur = cur.parentElement;
      }
      return false;
    }

    function isFullscreenModal(el, vw, vh) {
      let cur = el;
      while (cur && cur !== document.body) {
        const role = cur.getAttribute?.('role');
        if (role === 'dialog' || role === 'alertdialog' || cur.getAttribute?.('aria-modal') === 'true') return true;
        if (cur.parentElement === document.body && !OWN_IDS.has(cur.id)) {
          const st = getComputedStyle(cur);
          if (st.position === 'fixed') {
            const r = cur.getBoundingClientRect();
            if (r.width >= vw * 0.5 && r.height >= vh * 0.5) return true;
          }
        }
        cur = cur.parentElement;
      }
      return false;
    }

    function markAppRoot(vw, vh) {
      if (!document.body) return;
      for (const k of document.body.children) {
        if (OWN_IDS.has(k.id)) continue;
        const role = k.getAttribute?.('role');
        const isPortal = (role && SKIP_ROLES.has(role)) ||
          k.getAttribute?.('aria-modal') === 'true' ||
          k.hasAttribute?.('data-radix-portal') ||
          k.hasAttribute?.('data-radix-popper-content-wrapper') ||
          k.hasAttribute?.('data-floating-ui-portal');
        const st = getComputedStyle(k);
        if (isPortal || st.position === 'fixed' || st.position === 'absolute') {
          k.removeAttribute('data-pp-app-root');
          continue;
        }
        const r = k.getBoundingClientRect();
        if (k.id === 'root' || k.id === 'app' || (r.width >= vw * 0.7 && r.height >= vh * 0.7)) {
          if (k.getAttribute('data-pp-app-root') !== '1') k.setAttribute('data-pp-app-root', '1');
        }
      }
    }

    function collectClipAncestors(el) {
      const clips = [];
      let cur = el?.parentElement;
      for (let d = 0; cur && cur !== document.body && cur !== document.documentElement && d < 10; d++, cur = cur.parentElement) {
        const st = getComputedStyle(cur);
        if (st.overflowX === 'hidden' || st.overflowX === 'clip' || st.overflowY === 'hidden' || st.overflowY === 'clip') clips.push(cur);
      }
      return clips;
    }

    function collectLayoutParents(el, maxDepth) {
      const parents = [];
      let cur = el?.parentElement;
      for (let d = 0; cur && cur !== document.body && cur !== document.documentElement && d < maxDepth; d++, cur = cur.parentElement) {
        if (!OWN_IDS.has(cur.id) && !(stageEl && stageEl.contains(cur))) parents.push(cur);
      }
      return parents;
    }

    function makeRightPaneEntry(el) {
      return { el, clipChain: collectClipAncestors(el), wrappers: collectLayoutParents(el, 2) };
    }

    function getPaneVisibleLeft(el, clipChain, vw) {
      if (!el || !el.isConnected) return vw;
      const r = el.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5) return vw;
      let left = r.left, right = r.right, top = r.top, bottom = r.bottom;
      if (clipChain) {
        for (const clipEl of clipChain) {
          if (!clipEl || !clipEl.isConnected) continue;
          const cr = clipEl.getBoundingClientRect();
          if (cr.width <= 0 || cr.height <= 0) return vw;
          if (cr.left > left) left = cr.left;
          if (cr.right < right) right = cr.right;
          if (cr.top > top) top = cr.top;
          if (cr.bottom < bottom) bottom = cr.bottom;
          if (right - left < 0.5 || bottom - top < 0.5) return vw;
        }
      }
      if (left >= vw - 0.5 || right <= 0) return vw;
      return left < 0 ? 0 : left;
    }

    function isBlockingOverlayOrSettingsOpen() {
      try {
        const vw = window.innerWidth || 1920;
        const vh = window.innerHeight || 1080;
        const pathHash = `${globalThis.location?.pathname || ''} ${globalThis.location?.hash || ''}`;
        if (/\/(settings|preferences|customizations|plugins|marketplace)(\/|$|\?)/i.test(pathHash)) {
          return true;
        }
        const isVis = el => {
          if (!el) return false;
          const st = getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
          const r = el.getBoundingClientRect?.();
          return Boolean(r && r.width > 0 && r.height > 0);
        };
        for (const mp of document.querySelectorAll('[data-agy-management-page]')) {
          if (OWN_IDS.has(mp.id)) continue;
          if (isVis(mp)) {
            const r = mp.getBoundingClientRect();
            if (r.width >= 260 && r.height >= 200) return true;
          }
        }
        for (const dlg of document.querySelectorAll('[role="dialog"], [role="alertdialog"], [aria-modal="true"]')) {
          if (OWN_IDS.has(dlg.id) || dlg.closest?.(`#${POPOVER_ID},#${PASS_MODAL_ID}`)) continue;
          if (isVis(dlg)) {
            const r = dlg.getBoundingClientRect();
            if (r.width >= 380 && r.height >= 260) return true;
          }
        }
        if (document.body) {
          for (const k of document.body.children) {
            if (!k || OWN_IDS.has(k.id)) continue;
            if (k.id === 'root' || k.id === 'app' || /-theme-stage$/i.test(k.id || '')) continue;
            if (k.getAttribute?.('data-pp-app-root') === '1' || k.getAttribute?.('data-rs-app-root') === '1' || k.getAttribute?.('data-mt-app-root') === '1') continue;
            const st = getComputedStyle(k);
            if (st.position === 'fixed' && st.display !== 'none' && st.visibility !== 'hidden' && st.pointerEvents !== 'none') {
              const r = k.getBoundingClientRect?.();
              if (r && r.width >= vw * 0.45 && r.height >= vh * 0.45) return true;
            }
          }
        }
        if (findNativeSettingsRightPanes().length > 0) return true;
        for (const nav of document.querySelectorAll('nav, aside, [role="tablist"], [role="navigation"]')) {
          if (OWN_IDS.has(nav.id) || nav.closest?.(`#${POPOVER_ID},#${STAGE_ID},.agy-sidebar-row`)) continue;
          if (!isVis(nav)) continue;
          const r = nav.getBoundingClientRect();
          if (r.width >= 60 && r.width <= 440 && r.height >= 100 && countSettingsKeywords(String(nav.textContent || '')) >= 4) {
            return true;
          }
        }
      } catch {}
      return false;
    }

    function syncPetPosition() {
      const stageLeft = lastStageLayout.left >= 0 ? lastStageLayout.left : 0;
      const stageTop = lastStageLayout.top >= 0 ? lastStageLayout.top : 36;
      const stageW = lastStageLayout.width >= 0 ? lastStageLayout.width : window.innerWidth;
      const stageH = lastStageLayout.height >= 0 ? lastStageLayout.height : window.innerHeight;

      const dock = document.getElementById(DOCK_ID);
      if (dock) {
        const showDock = !overlayOpenNow && config.settings.enabled && config.settings.enableStageTheme && config.settings.enableMemberDock && stageW >= 580;
        dock.style.display = showDock ? 'flex' : 'none';
        if (showDock) {
          dock.style.left = `${stageLeft + 18}px`;
          dock.style.top = `${Math.round(stageTop + stageH * 0.19)}px`;
        }
      }

      const pet = document.getElementById(PET_ID);
      if (!pet) return;
      if (overlayOpenNow || !config.settings.enabled || !config.settings.enableKasumiGif || !config.assets.kasumiPetGifDataUrl) {
        pet.style.display = 'none';
        return;
      }
      const size = config.settings.gifSize;
      pet.style.width = `${size}px`;
      pet.style.height = `${size}px`;

      if (config.settings.gifPlacement === 'composer' && currentComposerEl && currentComposerEl.isConnected) {
        const cr = currentComposerEl.getBoundingClientRect();
        if (cr.width >= 200 && cr.height >= 40 && cr.top > 70 && cr.bottom <= window.innerHeight + 10) {
          const left = Math.min(window.innerWidth - size - 14, cr.right - size - 18);
          const top = Math.max(46, cr.top - Math.round(size * 0.78));
          pet.style.display = 'inline-flex';
          pet.style.left = `${Math.round(left)}px`;
          pet.style.top = `${Math.round(top)}px`;
          pet.style.bottom = 'auto';
          pet.style.right = 'auto';
          return;
        }
      }

      pet.style.display = 'inline-flex';
      pet.style.left = `${stageLeft + 18}px`;
      pet.style.top = 'auto';
      pet.style.bottom = '18px';
      pet.style.right = 'auto';
    }

    function syncStageGeometry(runStarfield) {
      if (!document.documentElement.classList.contains('popipa-theme-on') || !stageEl) {
        syncPetPosition();
        return false;
      }
      const vw = window.innerWidth || 1920;
      const vh = window.innerHeight || 1080;

      let stageLeft = 0;
      if (layoutAnchors.sidebarEl?.isConnected) {
        const sr = layoutAnchors.sidebarEl.getBoundingClientRect();
        if (sr.width >= 1 && sr.height >= 1) stageLeft = Math.max(0, Math.round(sr.right));
        else layoutAnchors.sidebarEl = null;
      }

      let stageTop = 34;
      if (layoutAnchors.topChromeEl?.isConnected) {
        const tr = layoutAnchors.topChromeEl.getBoundingClientRect();
        if (tr.height >= 20 && tr.bottom <= 90) stageTop = Math.max(24, Math.round(tr.bottom));
      }

      let rightPaneLeft = vw;
      for (const entry of layoutAnchors.rightPanes) {
        if (!entry?.el?.isConnected) continue;
        const left = getPaneVisibleLeft(entry.el, entry.clipChain, vw);
        if (left < rightPaneLeft) rightPaneLeft = left;
      }
      for (const sep of layoutAnchors.separators) {
        if (!sep?.isConnected) continue;
        const sr = sep.getBoundingClientRect();
        if (sr.width >= 1 && sr.width <= 20 && sr.height >= vh * 0.40 && sr.left < rightPaneLeft) rightPaneLeft = sr.left;
      }
      rightPaneLeft = Math.min(vw, Math.max(0, Math.round(rightPaneLeft)));

      const stageW = Math.max(300, rightPaneLeft - stageLeft);
      const stageH = Math.max(300, vh - stageTop);
      const rightOpen = rightPaneLeft < vw - 1;
      const openW = Math.max(0, vw - rightPaneLeft);
      const refW = Math.min(460, Math.max(260, vw * 0.22));
      const rightOpenP = rightOpen ? Math.round(Math.min(1, openW / refW) * 1000) / 1000 : 0;

      const changed = (
        stageLeft !== lastStageLayout.left ||
        stageTop !== lastStageLayout.top ||
        stageW !== lastStageLayout.width ||
        stageH !== lastStageLayout.height ||
        rightOpenP !== lastStageLayout.rightOpenP
      );
      if (changed) {
        stageEl.style.left = `${stageLeft}px`;
        stageEl.style.top = `${stageTop}px`;
        stageEl.style.width = `${stageW}px`;
        stageEl.style.height = `${stageH}px`;
        stageEl.style.setProperty('--pp-right-open-p', String(rightOpenP));
        stageEl.setAttribute('data-pp-right-open', rightOpen ? '1' : '0');
        stageEl.setAttribute('data-pp-narrow', stageW < 820 ? '1' : '0');
        stageEl.setAttribute('data-pp-tiny', stageW < 580 ? '1' : '0');
        lastStageLayout.left = stageLeft;
        lastStageLayout.top = stageTop;
        lastStageLayout.width = stageW;
        lastStageLayout.height = stageH;
        lastStageLayout.rightOpenP = rightOpenP;
      }
      if (runStarfield) renderCrispStarfield(stageW, stageH);
      syncPetPosition();
      return changed;
    }

    function syncLayoutObserver(targets) {
      if (typeof ResizeObserver !== 'function') return;
      if (!layoutRO) {
        layoutRO = new ResizeObserver(() => {
          syncStageGeometry(false);
          scheduleScan();
        });
      }
      const nextSet = new Set(targets.filter(Boolean));
      roTargets.forEach(el => { if (!nextSet.has(el)) { try { layoutRO.unobserve(el); } catch {} } });
      nextSet.forEach(el => { if (!roTargets.has(el)) { try { layoutRO.observe(el); } catch {} } });
      roTargets = nextSet;
    }

    function clearSurfaceMarks() {
      for (const el of document.querySelectorAll('[data-pp-surface]')) el.removeAttribute('data-pp-surface');
      for (const el of document.querySelectorAll('[data-pp-app-root]')) el.removeAttribute('data-pp-app-root');
    }

    function scanAndLayout() {
      overlayOpenNow = isBlockingOverlayOrSettingsOpen();
      document.documentElement.classList.toggle('pp-overlay-open', overlayOpenNow);
      const stageOn = config.settings.enabled && config.settings.enableStageTheme && !overlayOpenNow;
      document.documentElement.classList.toggle('popipa-theme-on', stageOn);

      const vw = window.innerWidth || 1920;
      const vh = window.innerHeight || 1080;
      currentComposerEl = null;
      const inputs = document.body ? document.body.querySelectorAll('textarea, [contenteditable="true"]') : [];
      for (const inp of inputs) {
        if (inp.classList?.contains('xterm-helper-textarea')) continue;
        let cur = inp.parentElement;
        for (let depth = 0; depth < 6 && cur && cur !== document.body; depth++, cur = cur.parentElement) {
          const cr = cur.getBoundingClientRect();
          const cst = getComputedStyle(cur);
          const hasBorder = parseFloat(cst.borderTopWidth) > 0 || parseFloat(cst.borderRadius) >= 10;
          if (hasBorder && cr.height >= 48 && cr.height <= 360 && cr.width >= 220 && cr.width <= 980 && cr.bottom > vh * 0.52) {
            currentComposerEl = cur;
            if (stageOn && cur.getAttribute('data-pp-surface') !== 'composer') cur.setAttribute('data-pp-surface', 'composer');
            break;
          }
        }
        if (currentComposerEl) break;
      }

      if (!stageOn || !stageEl) {
        clearSurfaceMarks();
        syncPetPosition();
        return;
      }

      markAppRoot(vw, vh);

      let sidebarRight = 0, topChromeBottom = 34, rightPaneLeft = vw;
      let sidebarEl = null, topChromeEl = null;
      const rightPaneEls = [], separatorEls = [];

      const nodes = document.body ? document.body.querySelectorAll('div, main, section, aside, nav, header, footer, article, button, form') : [];
      const maxSidebarWidth = Math.min(vw * 0.48, Math.max(540, vw * 0.45));
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (OWN_IDS.has(el.id) || stageEl.contains(el)) continue;
        if (isFullscreenModal(el, vw, vh)) {
          if (el.hasAttribute('data-pp-surface')) el.removeAttribute('data-pp-surface');
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width < 18 || rect.height < 8) continue;

        const curSurf = el.getAttribute('data-pp-surface');
        const st = getComputedStyle(el);

        if (
          rect.left <= 16 && rect.width >= 160 && rect.width <= maxSidebarWidth &&
          rect.height >= vh * 0.58 && rect.right < vw - 140 &&
          !el.querySelector('[data-pp-surface="composer"], textarea:not(.xterm-helper-textarea)')
        ) {
          const isSidebarLike = curSurf === 'sidebar' || el.tagName === 'ASIDE' || el.tagName === 'NAV' || parseDarkOpaqueBg(st.backgroundColor);
          if (isSidebarLike) {
            if (curSurf !== 'sidebar') el.setAttribute('data-pp-surface', 'sidebar');
            sidebarRight = Math.max(sidebarRight, Math.round(rect.right));
            sidebarEl = el;
            continue;
          }
        }

        if (rect.top <= 4 && rect.left <= 30 && rect.width >= vw * 0.72 && rect.height >= 24 && rect.height <= 80) {
          if (curSurf === 'chrome' || parseDarkOpaqueBg(st.backgroundColor)) {
            if (curSurf !== 'chrome') el.setAttribute('data-pp-surface', 'chrome');
            if (Math.round(rect.bottom) >= topChromeBottom) { topChromeBottom = Math.round(rect.bottom); topChromeEl = el; }
            continue;
          }
        }

        const minRightLeft = Math.max(vw * 0.25, sidebarRight + 220);
        if (
          curSurf !== 'stage' && curSurf !== 'bubble' && curSurf !== 'card' &&
          curSurf !== 'composer' && curSurf !== 'sidebar' &&
          rect.left >= minRightLeft && (sidebarRight === 0 || rect.left > sidebarRight + 40) &&
          rect.height >= vh * 0.45 && rect.width >= 180 && rect.width <= vw * 0.72 &&
          (el.querySelector('iframe, webview') || (rect.right >= vw - 24 && !el.querySelector('[data-pp-surface="composer"], textarea:not(.xterm-helper-textarea)') &&
            (curSurf === 'pane' || el.tagName === 'ASIDE' || el.hasAttribute('data-panel') || el.hasAttribute('data-panel-id') || parseDarkOpaqueBg(st.backgroundColor))))
        ) {
          if (el.querySelector('iframe, webview') && curSurf !== 'pane') el.setAttribute('data-pp-surface', 'pane');
          if (!rightPaneEls.some(p => p === el || p.contains(el))) rightPaneEls.push(el);
          continue;
        }

        if (isInsideOverlay(el)) {
          if (parseDarkOpaqueBg(st.backgroundColor) && rect.width >= 100 && rect.height >= 28 && curSurf !== 'card') el.setAttribute('data-pp-surface', 'card');
          continue;
        }

        if (rect.width >= vw * 0.18 && rect.height <= 160 && isDarkGradientFade(st.backgroundImage)) {
          if (curSurf !== 'fade') el.setAttribute('data-pp-surface', 'fade');
          continue;
        }

        if (rect.top <= 72 && rect.height <= 46 && rect.width <= 180 && parseDarkOpaqueBg(st.backgroundColor)) {
          if (curSurf !== 'chrome-btn') el.setAttribute('data-pp-surface', 'chrome-btn');
          continue;
        }

        if (!parseDarkOpaqueBg(st.backgroundColor)) continue;

        if (rect.top <= 90 && rect.height >= 22 && rect.height <= 64 && rect.width >= 160) {
          if (curSurf !== 'chrome') el.setAttribute('data-pp-surface', 'chrome');
          continue;
        }

        if (rect.height >= 32 && rect.height <= 260 && rect.width >= 44 && rect.width <= 960 && parseFloat(st.borderRadius) >= 8) {
          if (!el.querySelector('textarea, [contenteditable="true"], iframe, webview')) {
            if (rect.width <= 460 && parseFloat(st.borderRadius) >= 14 && rect.height <= 120) {
              if (curSurf !== 'bubble') el.setAttribute('data-pp-surface', 'bubble');
            } else if (curSurf !== 'card') {
              el.setAttribute('data-pp-surface', 'card');
            }
            continue;
          }
        }

        if (rect.height >= vh * 0.45 && rect.width >= 260 && curSurf !== 'stage') el.setAttribute('data-pp-surface', 'stage');
      }

      if (sidebarEl) {
        for (const se of sidebarEl.querySelectorAll('div, button, a, li, section, header')) {
          const sr = se.getBoundingClientRect();
          if (sr.height < 18 || sr.height > 72 || sr.width < 40) continue;
          const sst = getComputedStyle(se);
          const rad = parseFloat(sst.borderRadius) || 0;
          const hasBorder = parseFloat(sst.borderTopWidth) > 0 && sst.borderTopColor !== 'rgba(0, 0, 0, 0)';
          const bgM = sst.backgroundColor?.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
          const bgAlpha = bgM ? (bgM[4] === undefined ? 1 : +bgM[4]) : 0;
          const isNeutralBg = bgM && bgAlpha > 0.04 && Math.abs(+bgM[3] - +bgM[1]) < 18;
          const isActiveHint = se.getAttribute('aria-selected') === 'true' || se.getAttribute('aria-current') === 'page' || (rad >= 6 && hasBorder && isNeutralBg);
          if (isActiveHint) {
            if (se.getAttribute('data-pp-surface') !== 'sidebar-active') se.setAttribute('data-pp-surface', 'sidebar-active');
          } else if (parseDarkOpaqueBg(sst.backgroundColor)) {
            if (se.getAttribute('data-pp-surface') !== 'sidebar-row') se.setAttribute('data-pp-surface', 'sidebar-row');
          }
        }
      }

      const minSepLeft = Math.max(vw * 0.25, sidebarRight + 220);
      for (const sep of document.querySelectorAll('[data-panel-resize-handle-id], [role="separator"], [data-resize-handle], [class*="resize-handle" i], [class*="resizer" i]')) {
        if (OWN_IDS.has(sep.id) || stageEl.contains(sep)) continue;
        const sr = sep.getBoundingClientRect();
        if (sr.left <= sidebarRight + 40) continue;
        if (sr.height >= vh * 0.40 && sr.width >= 1 && sr.width <= 20 && sr.left >= minSepLeft && sr.right < vw - 160) {
          separatorEls.push(sep);
          rightPaneLeft = Math.min(rightPaneLeft, Math.round(sr.left));
        }
      }

      const rightPaneRoots = rightPaneEls
        .filter(el => !rightPaneEls.some(other => other !== el && other.contains(el)))
        .map(el => makeRightPaneEntry(el));

      layoutAnchors.sidebarEl = sidebarEl;
      layoutAnchors.topChromeEl = topChromeEl;
      layoutAnchors.rightPanes = rightPaneRoots;
      layoutAnchors.separators = separatorEls;

      const observedTargets = [sidebarEl, currentComposerEl, ...separatorEls];
      for (const rp of rightPaneRoots) observedTargets.push(rp.el, ...rp.wrappers);
      syncLayoutObserver(observedTargets);
      syncStageGeometry(true);
    }

    function scheduleScan() {
      if (disposed || scanTimer) return;
      scanTimer = setTimeout(() => { scanTimer = null; requestAnimationFrame(scanAndLayout); }, 140);
    }

    // --- Stage Mounting & Ensemble Sync ---
    function ensureStageDom() {
      if (!document.body) return;
      if (!stageEl || !stageEl.isConnected) {
        stageEl = document.getElementById(STAGE_ID) || document.createElement('div');
        stageEl.id = STAGE_ID;
        stageEl.innerHTML =
          `<img class="pp-bg-img" alt="" src="${config.assets.backdropDataUrl || ''}" />` +
          `<canvas class="pp-stars-canvas"></canvas>` +
          (config.svgs.compass || '') +
          `<div class="pp-props-layer">` +
          `  ${config.svgs.cornerRibbon || ''}` +
          `  <div class="pp-pendant-wrap">${config.svgs.pendant || ''}</div>` +
          `  <div class="pp-backstage-wrap">` +
          `    <div class="pp-pass-thread"></div>` +
          `    <div class="pp-pass-card">` +
          `      <div class="pp-pass-pin"></div>` +
          `      <div class="pp-pass-top"><span>POPPIN'PARTY</span><span>PASS</span></div>` +
          `      <div class="pp-pass-photo"><img src="${config.assets.stageSceneDataUrl || ''}" alt="Poppin'Party Stage" /></div>` +
          `      <div class="pp-pass-foot">` +
          `        <span>STAR BEAT!</span>` +
          `        <span class="pp-pass-dots">` +
          `          <i style="background:#ff5588"></i><i style="background:#38b6ff"></i>` +
          `          <i style="background:#ff6bc8"></i><i style="background:#ffc94d"></i>` +
          `          <i style="background:#b482ff"></i>` +
          `        </span>` +
          `      </div>` +
          `    </div>` +
          `  </div>` +
          `  <div class="pp-bl-companion">` +
          `    <img class="pp-bl-companion-img" alt="Poppin'Party Chibis" />` +
          `  </div>` +
          `  <div class="pp-hero-unit">` +
          `    ${config.svgs.heroHaloBack || ''}` +
          `    <div class="pp-hero-img-wrap">` +
          `      <img class="pp-hero-img" alt="Poppin'Party Performer" />` +
          `    </div>` +
          `    ${config.svgs.heroHaloFront || ''}` +
          `  </div>` +
          `</div>` +
          `<canvas class="pp-petals-canvas"></canvas>` +
          `<div class="pp-reading-veil"></div>` +
          `<div class="pp-eq-bar">` +
          `  <div class="pp-eq-seg" style="background:linear-gradient(90deg,transparent,#ff5588,transparent);--dur:3.8s;--delay:0s"></div>` +
          `  <div class="pp-eq-seg" style="background:linear-gradient(90deg,transparent,#38b6ff,transparent);--dur:4.4s;--delay:0.45s"></div>` +
          `  <div class="pp-eq-seg" style="background:linear-gradient(90deg,transparent,#ff6bc8,transparent);--dur:4.0s;--delay:0.9s"></div>` +
          `  <div class="pp-eq-seg" style="background:linear-gradient(90deg,transparent,#ffc94d,transparent);--dur:4.6s;--delay:1.35s"></div>` +
          `  <div class="pp-eq-seg" style="background:linear-gradient(90deg,transparent,#b482ff,transparent);--dur:4.2s;--delay:1.8s"></div>` +
          `</div>` +
          (config.svgs.frame || '');

        document.body.prepend(stageEl);
        starsCanvasEl = stageEl.querySelector('.pp-stars-canvas');
        petalsCanvasEl = stageEl.querySelector('.pp-petals-canvas');
      }

      // Fixed Interactive 5-Member Jewel Cameo Dock
      let dock = document.getElementById(DOCK_ID);
      if (!dock) {
        dock = document.createElement('div');
        dock.id = DOCK_ID;
        dock.setAttribute('aria-label', "Poppin'Party 成员快捷切换");
        if (Array.isArray(config.assets.memberIcons)) {
          for (const m of MEMBER_DOCK_ITEMS) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pp-member-btn';
            btn.setAttribute('data-hero', m.hero);
            btn.style.setProperty('--m-col', m.color);
            btn.title = `点击切换舞台主立绘：${m.name}`;
            const img = document.createElement('img');
            img.src = config.assets.memberIcons[m.iconIdx] || '';
            img.alt = m.name;
            btn.appendChild(img);
            btn.addEventListener('click', ev => {
              ev.stopPropagation();
              config.settings.heroStyle = m.hero;
              config.settings.enableHeroMascot = true;
              sendHostPatch({ heroStyle: m.hero, enableHeroMascot: true });
              void playPopipaSound('stage');
              showMemberStampToast(STAGE_QUOTES[m.quoteIdx]);
            });
            btn.addEventListener('contextmenu', ev => {
              ev.preventDefault();
              ev.stopPropagation();
              openPopover(btn, ev);
            });
            dock.appendChild(btn);
          }
        }
        document.body.appendChild(dock);
      }

      for (const b of dock.querySelectorAll('.pp-member-btn')) {
        const h = b.getAttribute('data-hero');
        const active = h === config.settings.heroStyle || (h === 'kasumi-live' && config.settings.heroStyle === 'kasumi-star');
        b.classList.toggle('is-active', active);
      }

      // Bottom-Left Companion Alcove
      const blWrap = stageEl.querySelector('.pp-bl-companion');
      const blImg = stageEl.querySelector('.pp-bl-companion-img');
      if (blWrap && blImg) {
        const showBl = config.settings.enabled && config.settings.enableStageTheme && config.settings.enableLeftCompanion;
        blWrap.style.display = showBl ? '' : 'none';
        const blSrc = config.assets.activeLeftDataUrl || config.assets.ensembleDataUrl || '';
        if (blSrc && blImg.src !== blSrc) blImg.src = blSrc;
      }

      // Bottom-Right Full-Art Hero
      const heroUnit = stageEl.querySelector('.pp-hero-unit');
      const heroImg = stageEl.querySelector('.pp-hero-img');
      if (heroUnit && heroImg) {
        const showHero = config.settings.enabled && config.settings.enableStageTheme && config.settings.enableHeroMascot;
        heroUnit.style.display = showHero ? '' : 'none';
        const nextSrc = config.assets.activeHeroDataUrl || '';
        if (nextSrc && heroImg.src !== nextSrc) {
          heroImg.style.opacity = '0.2';
          heroImg.src = nextSrc;
          requestAnimationFrame(() => { heroImg.style.opacity = '1'; });
        }
      }

      const passWrap = stageEl.querySelector('.pp-backstage-wrap');
      if (passWrap) {
        const showPass = config.settings.enabled && config.settings.enableStageTheme && config.settings.enableBackstagePass;
        passWrap.style.display = showPass ? '' : 'none';
        passWrap.style.left = config.settings.enableMemberDock ? 'clamp(68px, 5.8cqw, 86px)' : '2.0cqw';
      }

      // Animated Kasumi Random-Star GIF Pet
      let pet = document.getElementById(PET_ID);
      if (!pet) {
        pet = document.createElement('button');
        pet.id = PET_ID;
        pet.type = 'button';
        pet.title = '左键与香澄互动（キラキラ和弦） · 右键打开 Popipa 快捷开关';
        const img = document.createElement('img');
        img.alt = 'Kasumi playing Random Star';
        pet.appendChild(img);

        pet.addEventListener('click', ev => {
          ev.stopPropagation();
          pet.classList.remove('is-happy');
          void pet.offsetWidth;
          pet.classList.add('is-happy');
          setTimeout(() => pet.classList.remove('is-happy'), 650);
          void playPopipaSound('pet');
          const lines = PET_LINES_BY_STYLE[config.settings.gifStyle] || PET_LINES_BY_STYLE['kasumi-guitar'];
          const pop = document.createElement('span');
          pop.className = 'pp-float-bubble';
          pop.textContent = lines[Math.floor(Math.random() * lines.length)];
          pet.appendChild(pop);
          setTimeout(() => pop.remove(), 1550);
        });

        pet.addEventListener('contextmenu', ev => {
          ev.preventDefault();
          ev.stopPropagation();
          openPopover(pet, ev);
        });
        document.body.appendChild(pet);
      }
      const petImg = pet.querySelector('img');
      if (petImg && config.assets.kasumiPetGifDataUrl && petImg.src !== config.assets.kasumiPetGifDataUrl) {
        petImg.src = config.assets.kasumiPetGifDataUrl;
      }

      // Top-Right Toggle Pill
      let toggle = document.getElementById(TOGGLE_ID);
      if (!toggle) {
        toggle = document.createElement('button');
        toggle.id = TOGGLE_ID;
        toggle.type = 'button';
        toggle.title = "左键一键切换 Poppin'Party 主题 · 右键打开详细快捷开关";
        toggle.addEventListener('click', () => {
          const next = !config.settings.enabled;
          config.settings.enabled = next;
          syncAll();
          sendHostPatch({ enabled: next });
        });
        toggle.addEventListener('contextmenu', ev => {
          ev.preventDefault();
          ev.stopPropagation();
          openPopover(toggle, ev);
        });
        document.body.appendChild(toggle);
      }
      toggle.textContent = config.settings.enabled ? '⭐ Popipa' : '✧ Popipa 关';
    }

    // --- New Chat Page Logo Replacement ---
    function isExcludedLogoContext(el) {
      if (!el || typeof el.closest !== 'function') return true;
      if (el.closest(`[${LOGO_BTN_ATTR}],[${THINKING_IMG_ATTR}],#${POPOVER_ID},#${STAGE_ID},#${PET_ID},#${DOCK_ID}`)) return true;
      if (el.closest('.agy-sidebar-row,[data-testid="subagent-node"],.pt-run-item,nav,aside,header,footer')) return true;
      if (el.closest('[data-testid="user-input-step"],[data-testid="agent-response"],[data-testid="planner-response-text"],.surface-composer-card,[data-agy-powertools-root],[data-agy-management-page]')) return true;
      if (el.closest('button,a,[role="button"],[role="menuitem"]')) return true;
      return false;
    }

    function isOfficialLogoSvg(svg, hasMessages) {
      if (!svg || isExcludedLogoContext(svg)) return false;
      const viewBox = String(svg.getAttribute('viewBox') || '').trim();
      const paths = [...(svg.querySelectorAll('path') || [])];
      const hasAntigravityPath = paths.some(p => {
        const d = String(p.getAttribute('d') || '');
        return d.includes('144.248') || d.includes('151.748') || d.includes('128.31 28.125') || d.includes('89.8727');
      });
      const rect = svg.getBoundingClientRect?.();
      const w = rect && rect.width ? rect.width : Number(svg.getAttribute('width')) || 0;
      const h = rect && rect.height ? rect.height : Number(svg.getAttribute('height')) || 0;

      if ((hasAntigravityPath || viewBox === '0 0 180 180') && w >= 28 && h >= 28) return true;
      if (!hasMessages && w >= 40 && w <= 180 && h >= 40 && h <= 180 && paths.length >= 1 && paths.length <= 4) {
        let cur = svg.parentElement;
        for (let depth = 0; depth < 4 && cur && cur !== document.body; depth++) {
          const text = String(cur.textContent || '');
          if (/(?:build today|what should we|what can we|what are we|hey\b|今天|你好)/i.test(text) ||
              cur.querySelector('.surface-composer-card,[data-testid="agent-input-box"]')) return true;
          cur = cur.parentElement;
        }
      }
      return false;
    }

    function clearLogoPairs() {
      for (const [orig, btn] of logoPairs.entries()) {
        try { orig.removeAttribute(LOGO_HIDDEN_ATTR); } catch {}
        try { btn.remove(); } catch {}
      }
      logoPairs.clear();
    }

    function syncLogos() {
      if (!config.settings.enabled || !config.settings.replaceNewChatLogo || !config.assets.popipaLogoDataUrl) {
        clearLogoPairs();
        return;
      }
      for (const [orig, btn] of logoPairs.entries()) {
        if (!orig.isConnected || !btn.isConnected) {
          try { orig.removeAttribute(LOGO_HIDDEN_ATTR); } catch {}
          try { btn.remove(); } catch {}
          logoPairs.delete(orig);
        }
      }

      const hasMessages = Boolean(document.querySelector('[data-testid="user-input-step"],[data-testid="agent-response"]'));
      for (const svg of document.querySelectorAll('svg')) {
        if (logoPairs.has(svg)) continue;
        if (!isOfficialLogoSvg(svg, hasMessages)) continue;

        svg.setAttribute(LOGO_HIDDEN_ATTR, 'true');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'agy-popipa-logo-btn';
        btn.setAttribute(LOGO_BTN_ATTR, 'true');
        btn.title = "左键演奏 Poppin'Party 星光和弦与随机成员贴纸 · 右键打开快捷设置";

        const img = document.createElement('img');
        img.src = config.assets.popipaLogoDataUrl;
        img.alt = "Poppin'Party";
        const sub = document.createElement('span');
        sub.className = 'agy-popipa-logo-sub';
        sub.textContent = 'KIRAKIRA · DOKIDOKI · STAR BEAT!';

        btn.appendChild(img);
        btn.appendChild(sub);

        btn.addEventListener('click', ev => {
          ev.stopPropagation();
          btn.classList.remove('is-ringing');
          void btn.offsetWidth;
          btn.classList.add('is-ringing');
          setTimeout(() => btn.classList.remove('is-ringing'), 660);
          void playPopipaSound('stage');
          showMemberStampToast();
        });

        btn.addEventListener('contextmenu', ev => {
          ev.preventDefault();
          ev.stopPropagation();
          openPopover(btn, ev);
        });

        svg.insertAdjacentElement('afterend', btn);
        logoPairs.set(svg, btn);
      }
    }

    // --- Sidebar 4-Dot Thinking Indicator Replacement ---
    function isInteractiveEl(el, root) {
      if (!el) return false;
      if (el.matches?.('button,[role="button"],a[href]')) return true;
      if (root) {
        for (let cur = el.parentElement; cur && cur !== root; cur = cur.parentElement) {
          if (cur.matches?.('button,[role="button"],a[href]')) return true;
        }
        return false;
      }
      return Boolean(el.closest?.('button,[role="button"],a[href]'));
    }

    function findRowSpinners(row) {
      if (!row || typeof row.querySelectorAll !== 'function') return [];
      const matches = [];
      const hasRelated = el => matches.some(m => m === el || m.contains?.(el) || el.contains?.(m));
      const candidates = [...row.querySelectorAll('*')];

      for (let i = candidates.length - 1; i >= 0; i--) {
        const el = candidates[i];
        if (!el || el === row) continue;
        if (el.closest?.(`[${THINKING_IMG_ATTR}],[${LOGO_BTN_ATTR}],#${POPOVER_ID}`)) continue;
        if (el.matches?.('.pt-run-spinner')) {
          if (!hasRelated(el)) matches.push(el);
          continue;
        }
        if (el.closest?.('[data-agy-powertools-root]')) continue;
        const nearestRow = el.closest?.('.agy-sidebar-row,[data-testid="subagent-node"],.pt-run-item');
        if (nearestRow && nearestRow !== row) continue;
        if (isInteractiveEl(el, row)) continue;
        if (hasRelated(el)) continue;

        const tag = String(el.tagName || '').toUpperCase();
        if (['A', 'PATH', 'CIRCLE', 'RECT', 'ELLIPSE', 'G', 'DEFS', 'IMG'].includes(tag)) continue;
        if (el.querySelector?.('button,[role="button"],a[href]')) continue;
        if (String(el.textContent || '').trim()) continue;

        if (tag === 'SVG') {
          const dots = el.querySelectorAll?.('circle,rect,ellipse') || [];
          if (dots.length >= 4) {
            const rect = el.getBoundingClientRect?.();
            if (!rect || (rect.width <= 32 && rect.height <= 32)) { matches.push(el); continue; }
          }
        } else {
          const kids = el.children ? [...el.children] : [];
          if (kids.length === 4 && kids.every(k => !String(k.textContent || '').trim() && !isInteractiveEl(k, row))) {
            const rect = el.getBoundingClientRect?.();
            if (!rect || (rect.width <= 32 && rect.height <= 32)) { matches.push(el); continue; }
          }
        }

        const cls = elementClassName(el);
        const marker = `${el.getAttribute?.('data-testid') || ''} ${el.getAttribute?.('aria-label') || ''} ${cls}`;
        if (/(?:dot[-_ ]?spinner|loading[-_ ]?dots|running[-_ ]?indicator|status[-_ ]?spinner|four[-_ ]?dots)/i.test(marker)) {
          const rect = el.getBoundingClientRect?.();
          if (!rect || (rect.width <= 32 && rect.height <= 32)) matches.push(el);
        }
      }
      return matches;
    }

    function clearSpinnerPairs() {
      for (const [orig, img] of spinnerPairs.entries()) {
        try { orig.removeAttribute(SPINNER_HIDDEN_ATTR); } catch {}
        try { img.remove(); } catch {}
      }
      spinnerPairs.clear();
    }

    function pickThinkingAsset() {
      const style = config.settings.thinkingStyle;
      if (style === 'star' && config.assets.starIconDataUrl) {
        return { src: config.assets.starIconDataUrl, cls: 'is-star', alt: "Poppin'Party 思考中" };
      }
      if (style === 'members' && Array.isArray(config.assets.memberIcons) && config.assets.memberIcons.length > 0) {
        const src = config.assets.memberIcons[memberIconIdx % config.assets.memberIcons.length];
        memberIconIdx = (memberIconIdx + 1) % config.assets.memberIcons.length;
        return { src, cls: 'is-member', alt: 'Popipa 成员思考中' };
      }
      return {
        src: config.assets.kasumiThinkingGifDataUrl || config.assets.starIconDataUrl || '',
        cls: 'is-gif',
        alt: '香澄弹吉他思考中'
      };
    }

    function syncThinkingIndicators() {
      if (!config.settings.enabled || !config.settings.replaceThinkingIndicator) {
        clearSpinnerPairs();
        return;
      }
      const wantedStyle = `${config.settings.thinkingStyle}:${config.settings.gifStyle}:${config.settings.customGifFile || ''}`;
      for (const [orig, img] of spinnerPairs.entries()) {
        if (!orig.isConnected || !img.isConnected || img.getAttribute('data-pp-think-style') !== wantedStyle) {
          try { orig.removeAttribute(SPINNER_HIDDEN_ATTR); } catch {}
          try { img.remove(); } catch {}
          spinnerPairs.delete(orig);
        }
      }

      const rows = document.querySelectorAll('.agy-sidebar-row,[data-testid="subagent-node"],.pt-run-item');
      for (const row of rows) {
        for (const spinner of findRowSpinners(row)) {
          if (spinnerPairs.has(spinner)) continue;
          const picked = pickThinkingAsset();
          if (!picked.src) continue;
          spinner.setAttribute(SPINNER_HIDDEN_ATTR, 'true');
          const img = document.createElement('img');
          img.className = `agy-popipa-thinking-img ${picked.cls}`;
          img.setAttribute(THINKING_IMG_ATTR, 'true');
          img.setAttribute('data-pp-think-style', wantedStyle);
          img.alt = picked.alt;
          img.src = picked.src;
          spinner.insertAdjacentElement('afterend', img);
          spinnerPairs.set(spinner, img);
        }
      }
    }

    // --- Native Settings Bottom-Right Decoration ---
    function countSettingsKeywords(text) {
      let c = 0;
      for (const re of SETTINGS_NAV_PATTERNS) if (re.test(text)) c++;
      return c;
    }

    function isOpaqueBg(el) {
      try {
        const bg = String(getComputedStyle(el)?.backgroundColor || '').trim();
        if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') return false;
        const m = bg.match(/rgba\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([\d.]+)\s*\)$/i);
        if (m) return Number(m[1]) > 0.35;
        return true;
      } catch { return false; }
    }

    function descendOpaqueHost(pane) {
      let host = pane;
      for (let d = 0; d < 6 && host; d++) {
        const hr = host.getBoundingClientRect?.();
        const cover = [...(host.children || [])].find(child => {
          if (!isOpaqueBg(child)) return false;
          const r = child.getBoundingClientRect?.();
          if (!r || !hr || hr.width <= 0 || hr.height <= 0) return true;
          return r.right >= hr.right - 28 && r.bottom >= hr.bottom - 28 && r.width >= hr.width * 0.65 && r.height >= hr.height * 0.65;
        });
        if (!cover) break;
        host = cover;
      }
      return host;
    }

    function findNativeSettingsRightPanes() {
      const candidates = [...document.querySelectorAll('nav,aside,div')];
      const matched = candidates.filter(el => {
        if (!el || OWN_IDS.has(el.id) || el.closest(`#${POPOVER_ID},#${STAGE_ID},.agy-sidebar-row`)) return false;
        const rect = el.getBoundingClientRect?.();
        if (rect && (rect.width < 80 || rect.width > 360 || rect.height < 120)) return false;
        return countSettingsKeywords(String(el.textContent || '')) >= 4;
      });
      const innermost = matched.filter(el => !matched.some(other => other !== el && el.contains(other)));
      const hosts = new Set();
      for (const sb of innermost) {
        let cur = sb;
        for (let up = 0; up < 8 && cur?.parentElement && cur.parentElement !== document.body; up++, cur = cur.parentElement) {
          const curRect = cur.getBoundingClientRect?.();
          const rightPane = [...cur.parentElement.children].find(sib => {
            if (sib === cur) return false;
            const r = sib.getBoundingClientRect?.();
            return r && curRect && r.left >= curRect.right - 24 && r.width >= 280 && r.height >= 240;
          });
          if (rightPane) { hosts.add(descendOpaqueHost(rightPane)); break; }
        }
      }
      return [...hosts];
    }

    function clearSettingsHosts() {
      for (const h of settingsHosts) { try { h.removeAttribute(SETTINGS_HOST_ATTR); } catch {} }
      settingsHosts.clear();
    }

    function syncSettingsCorner() {
      if (!config.settings.enabled || !config.settings.enableSettingsCorner || !config.assets.ensembleDataUrl) {
        clearSettingsHosts();
        return;
      }
      const nextHosts = new Set(findNativeSettingsRightPanes());
      for (const h of [...settingsHosts]) {
        if (!h.isConnected || !nextHosts.has(h)) {
          try { h.removeAttribute(SETTINGS_HOST_ATTR); } catch {}
          settingsHosts.delete(h);
        }
      }
      for (const h of nextHosts) {
        if (h.getAttribute(SETTINGS_HOST_ATTR) !== 'true') h.setAttribute(SETTINGS_HOST_ATTR, 'true');
        settingsHosts.add(h);
      }
    }

    function syncAll() {
      if (disposed) return;
      ensureStyle();
      ensureStageDom();
      scanAndLayout();
      syncLogos();
      syncThinkingIndicators();
      syncSettingsCorner();
      if (config.settings.enabled && config.settings.enableStageTheme && config.settings.enablePetals) {
        if (!petalRafId) startPetalLoop();
      } else {
        stopPetalLoop();
      }
    }

    function scheduleSync() {
      if (disposed) return;
      if (!syncTimer) syncTimer = setTimeout(() => { syncTimer = null; syncAll(); }, 85);
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(() => { settleTimer = null; syncAll(); }, 340);
    }

    const onResize = () => { syncStageGeometry(true); scheduleScan(); };
    window.addEventListener('resize', onResize, { passive: true });

    function startObserver() {
      if (observer || typeof MutationObserver !== 'function' || !document.documentElement) return;
      observer = new MutationObserver(muts => {
        for (const m of muts) {
          if (m.target === document.documentElement && m.attributeName === 'class') continue;
          if (m.target && (OWN_IDS.has(m.target.id) || (stageEl && stageEl.contains(m.target)))) continue;
          scheduleSync();
          return;
        }
      });
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-agy-sb-running', 'data-status', 'class']
      });
    }

    syncAll();
    startObserver();

    globalThis[NS] = {
      applyConfig(nextPayload) {
        config = normalizePayload(nextPayload);
        decodedAudioBuffer = null;
        decodedAudioKey = '';
        syncAll();
      },
      syncNow() { syncAll(); },
      triggerPreview(kind = 'stage') {
        void playPopipaSound(kind);
        showMemberStampToast();
      },
      getStats() {
        return {
          enabled: config.settings.enabled,
          stageOn: document.documentElement.classList.contains('popipa-theme-on'),
          logos: logoPairs.size,
          spinners: spinnerPairs.size,
          settingsBgs: settingsHosts.size,
          petVisible: document.getElementById(PET_ID)?.style?.display !== 'none'
        };
      },
      dispose() {
        disposed = true;
        stopPetalLoop();
        if (syncTimer) { clearTimeout(syncTimer); syncTimer = null; }
        if (settleTimer) { clearTimeout(settleTimer); settleTimer = null; }
        if (scanTimer) { clearTimeout(scanTimer); scanTimer = null; }
        if (stampTimer) { clearTimeout(stampTimer); stampTimer = null; }
        if (observer) { try { observer.disconnect(); } catch {} observer = null; }
        if (layoutRO) { try { layoutRO.disconnect(); } catch {} layoutRO = null; }
        window.removeEventListener('resize', onResize);
        document.documentElement.classList.remove('popipa-theme-on', 'pp-overlay-open');
        clearSurfaceMarks();
        clearLogoPairs();
        clearSpinnerPairs();
        clearSettingsHosts();
        closePopover();
        for (const id of OWN_IDS) { try { document.getElementById(id)?.remove(); } catch {} }
        try { document.getElementById(STYLE_ID)?.remove(); } catch {}
        try { if (audioCtx && audioCtx.state !== 'closed') void audioCtx.close().catch(() => {}); } catch {}
        delete globalThis[NS];
      }
    };
  };

  return `(${fnSource.toString()})(${JSON.stringify(initialPayload)});`;
}

// Browser-side UI engine injected into Antigravity Hub renderer windows via CDP.
// Combines full-stage Gothic Roselia Velvet aesthetics + frosted glass surfaces +
// animated Yukina-cat GIF pet + interactive Roselia stage logo + sidebar thinking icons.
// 100% non-destructive: never removes React-owned DOM nodes; cleans up completely on dispose().

export function buildInjectedScript(initialPayload) {
  const fnSource = function initAgyRoselia(payload) {
    const NS = '__agyRoselia';
    if (globalThis[NS] && typeof globalThis[NS].dispose === 'function') {
      try { globalThis[NS].dispose(); } catch {}
    }

    const STYLE_ID = 'agy-roselia-style';
    const STAGE_ID = 'roselia-theme-stage';
    const TOGGLE_ID = 'roselia-theme-toggle';
    const PET_ID = 'roselia-yukina-pet';
    const DOCK_ID = 'roselia-member-dock';
    const POPOVER_ID = 'agy-roselia-popover';
    const STAMP_TOAST_ID = 'roselia-stamp-toast';
    const PASS_MODAL_ID = 'roselia-pass-lightbox';

    const LOGO_HIDDEN_ATTR = 'data-agy-roselia-hidden-logo';
    const SPINNER_HIDDEN_ATTR = 'data-agy-roselia-hidden-spinner';
    const LOGO_BTN_ATTR = 'data-agy-roselia-logo';
    const THINKING_IMG_ATTR = 'data-agy-roselia-thinking-icon';
    const SETTINGS_HOST_ATTR = 'data-agy-roselia-settings-host';

    const OWN_IDS = new Set([STAGE_ID, TOGGLE_ID, PET_ID, DOCK_ID, POPOVER_ID, STAMP_TOAST_ID, PASS_MODAL_ID]);
    const SKIP_ROLES = new Set(['dialog', 'alertdialog', 'menu', 'menubar', 'listbox', 'tooltip', 'combobox']);
    const VALID_HERO_STYLES = ['yukina-live', 'yukina-rock', 'sayo', 'lisa', 'ako', 'rinko', 'stage', 'rose', 'band'];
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
    let geoTrackToken = 0;
    let currentComposerEl = null;

    const lastStageLayout = { left: -1, top: -1, width: -1, height: -1, rightOpenP: -1 };
    const layoutAnchors = {
      sidebarEl: null,
      topChromeEl: null,
      mainChatColEl: null,
      rightPanes: [],
      dynamicRightPanes: [],
      separators: []
    };

    const logoPairs = new Map();
    const spinnerPairs = new Map();
    const settingsHosts = new Set();

    const YUKINA_PET_LINES = [
      'にゃん……♪',
      '猫ちゃん……可愛い……（小声）',
      'フフ……少しだけよ',
      '頂点へ狂い咲け、Roselia！',
      '練習の合間の癒やしね……♪'
    ];

    const STAGE_QUOTES = [
      { key: 'yukina-live', who: '湊 友希那 · Vo.', text: '全てを賭ける覚悟はある？', stampKey: 'yukina2' },
      { key: 'yukina-rock', who: '湊 友希那 · Vo.', text: 'やるわね……悪くないわ', stampKey: 'yukina' },
      { key: 'sayo', who: '氷川 紗夜 · Gt.', text: 'お疲れ様でした。次の曲へ参りましょう', stampKey: 'sayo' },
      { key: 'lisa', who: '今井 リサ · Ba.', text: '次でラストね！みんな盛り上がっていこー！', stampKey: 'lisa' },
      { key: 'ako', who: '宇田川 あこ · Dr.', text: 'もう1回！闇のドラムが唸るぜっ！', stampKey: 'ako' },
      { key: 'rinko', who: '白金 燐子 · Key.', text: 'ふふ……優しい音色が響いています……♪', stampKey: 'rinko' }
    ];

    const MEMBER_DOCK_ITEMS = [
      { hero: 'yukina-live', iconIdx: 0, name: '湊 友希那 (Vo.)', color: '#b184ff', quoteIdx: 0 },
      { hero: 'sayo', iconIdx: 1, name: '氷川 紗夜 (Gt.)', color: '#48dce8', quoteIdx: 2 },
      { hero: 'lisa', iconIdx: 2, name: '今井 リサ (Ba.)', color: '#f26a5a', quoteIdx: 3 },
      { hero: 'ako', iconIdx: 3, name: '宇田川 あこ (Dr.)', color: '#f25cb8', quoteIdx: 4 },
      { hero: 'rinko', iconIdx: 4, name: '白金 燐子 (Key.)', color: '#e6ecff', quoteIdx: 5 }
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
          heroStyle: VALID_HERO_STYLES.includes(s.heroStyle) ? s.heroStyle : 'yukina-live',
          enableLeftCompanion: s.enableLeftCompanion !== false,
          leftCompanionStyle: ['band', 'rose', 'stage'].includes(s.leftCompanionStyle) ? s.leftCompanionStyle : 'band',
          enableMemberDock: s.enableMemberDock !== false,
          enableYukinaGif: s.enableYukinaGif !== false,
          gifPlacement: ['composer', 'bottom-left'].includes(s.gifPlacement) ? s.gifPlacement : 'composer',
          gifSize: typeof s.gifSize === 'number' && Number.isFinite(s.gifSize)
            ? Math.min(136, Math.max(60, Math.round(s.gifSize))) : 92,
          enableBackstagePass: s.enableBackstagePass !== false,
          replaceNewChatLogo: s.replaceNewChatLogo !== false,
          enableClickSound: s.enableClickSound !== false,
          soundVolume: typeof s.soundVolume === 'number' && Number.isFinite(s.soundVolume)
            ? Math.min(1, Math.max(0, s.soundVolume)) : 0.72,
          replaceThinkingIndicator: s.replaceThinkingIndicator !== false,
          thinkingStyle: ['gif', 'rose', 'members'].includes(s.thinkingStyle) ? s.thinkingStyle : 'gif',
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
        if (typeof globalThis.__agyRoseliaHost === 'function') {
          globalThis.__agyRoseliaHost(JSON.stringify({ type: 'updateSettings', patch }));
        }
      } catch {}
    }

    // --- Web Audio: Roselia Gothic Piano Arpeggio / Music-Box Chime + Custom Audio ---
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

    function playSynthRoseliaChord(kind = 'stage') {
      const vol = config.settings.soundVolume;
      if (!config.settings.enableClickSound || vol <= 0) return;
      try {
        const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
        const now = audioCtx.currentTime + 0.01;

        // Roselia Em9 gothic symphonic piano/harp arpeggio OR gentle cat music-box chime!
        const notes = kind === 'pet'
          ? [659.25, 783.99, 987.77, 1318.51] // E5 G5 B5 E6 — delicate crystalline celesta
          : [329.63, 493.88, 587.33, 739.99, 987.77]; // E4 B4 D5 F#5 B5 — Roselia Em9 gothic grandeur
        const spacing = kind === 'pet' ? 0.055 : 0.068;

        const master = audioCtx.createGain();
        master.gain.setValueAtTime(vol * 0.24, now);
        master.connect(audioCtx.destination);

        notes.forEach((freq, idx) => {
          const t0 = now + idx * spacing;
          const osc = audioCtx.createOscillator();
          const osc2 = audioCtx.createOscillator();
          const filter = audioCtx.createBiquadFilter();
          const gain = audioCtx.createGain();

          osc.type = kind === 'pet' ? 'sine' : 'triangle';
          osc2.type = 'sine';
          osc.frequency.setValueAtTime(freq, t0);
          osc2.frequency.setValueAtTime(freq * 2, t0);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(kind === 'pet' ? 3200 : 2200, t0);
          filter.frequency.exponentialRampToValueAtTime(680, t0 + 1.15);

          gain.gain.setValueAtTime(0.0001, t0);
          gain.gain.linearRampToValueAtTime(0.45 / Math.sqrt(idx + 1), t0 + 0.016);
          gain.gain.exponentialRampToValueAtTime(0.0008, t0 + (kind === 'pet' ? 0.85 : 1.35));

          const harmGain = audioCtx.createGain();
          harmGain.gain.setValueAtTime(0.16, t0);

          osc.connect(filter);
          osc2.connect(harmGain);
          harmGain.connect(filter);
          filter.connect(gain);
          gain.connect(master);

          osc.start(t0);
          osc2.start(t0);
          osc.stop(t0 + 1.5);
          osc2.stop(t0 + 1.5);
        });
      } catch {}
    }

    async function playRoseliaSound(kind = 'stage') {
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
      playSynthRoseliaChord(kind);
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
      body.className = 'rs-toast-text';
      const name = document.createElement('div');
      name.className = 'rs-toast-who';
      name.textContent = `✦ ${q.who}`;
      const line = document.createElement('div');
      line.className = 'rs-toast-line';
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

    function openPassLightbox() {
      const old = document.getElementById(PASS_MODAL_ID);
      if (old) { old.remove(); return; }
      const src = config.assets.cafeSceneDataUrl;
      if (!src) return;
      const mask = document.createElement('div');
      mask.id = PASS_MODAL_ID;
      mask.innerHTML = `
        <div class="rs-pass-dialog">
          <div class="rs-pass-dialog-head">
            <span>✦ ROSELIA · GARUPA PICO BACKSTAGE</span>
            <button type="button" class="rs-pass-close">×</button>
          </div>
          <img src="${src}" alt="Roselia Family Restaurant" />
          <div class="rs-pass-caption">「練習の後のファミレスタイム——紗夜、ポテト食べすぎよ……」</div>
        </div>`;
      mask.addEventListener('click', e => {
        if (e.target === mask || e.target.closest('.rs-pass-close')) mask.remove();
      });
      document.body.appendChild(mask);
    }

    // --- Quick Popover (right-click logo / pet / toggle pill) ---
    function closePopover() {
      document.getElementById(POPOVER_ID)?.remove();
    }

    function openPopover(anchorEl, event) {
      closePopover();
      const pop = document.createElement('div');
      pop.id = POPOVER_ID;

      const head = document.createElement('div');
      head.className = 'rs-pop-head';
      head.textContent = '🌹 Roselia 主题快捷开关';
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.textContent = '×';
      closeBtn.addEventListener('click', closePopover);
      head.appendChild(closeBtn);
      pop.appendChild(head);

      const items = [
        ['enabled', '启用 Roselia 主题（总开关）'],
        ['enableStageTheme', '苍蓝蔷薇舞台背景与质感 UI'],
        ['enableHeroMascot', '右下角舞台主立绘与彩窗光环'],
        ['enableLeftCompanion', '左下角常驻角色角落（猫猫乐队）'],
        ['enableMemberDock', '左侧五人成员快捷切人徽章'],
        ['enableYukinaGif', '可动友希那抱猫 GIF 挂件'],
        ['enableBackstagePass', '左侧家庭餐厅后台通行证小卡'],
        ['enablePetals', '飘落蓝玫瑰花瓣与音符'],
        ['replaceNewChatLogo', '新建会话页 Roselia 徽标'],
        ['replaceThinkingIndicator', '侧边栏动态思考图标']
      ];

      for (const [key, label] of items) {
        const row = document.createElement('label');
        row.className = 'rs-pop-row';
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
      hint.className = 'rs-pop-hint';
      hint.textContent = '点击立绘/抱猫动图可触发互动，更多精调在右侧「苍蓝蔷薇」面板';
      pop.appendChild(hint);

      document.body.appendChild(pop);
      const rect = anchorEl?.getBoundingClientRect?.() || { right: window.innerWidth - 280, top: 44 };
      const x = Math.min(window.innerWidth - 278, Math.max(12, event?.clientX || rect.right - 260));
      const y = Math.min(window.innerHeight - 310, Math.max(12, event?.clientY || rect.bottom + 8));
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

    // --- Complete Luxury Gothic CSS ---
    function ensureStyle() {
      if (typeof document === 'undefined') return;
      let style = document.getElementById(STYLE_ID);
      const bandCornerBg = config.assets.heroBandDataUrl
        ? `background-image: url("${config.assets.heroBandDataUrl}") !important;`
        : '';
      const hasHakimiToggle = Boolean(document.getElementById('hakimi-theme-toggle'));
      const toggleRight = hasHakimiToggle ? 256 : 148;

      const css = `
        [${LOGO_HIDDEN_ATTR}="true"] { display: none !important; }
        [${SPINNER_HIDDEN_ATTR}="true"] { display: none !important; }

        /* Coexist seamlessly when Hakimi, Popipa, or Mewtype theme is also installed */
        html.roselia-theme-on #hakimi-theme-stage,
        html.roselia-theme-on #popipa-theme-stage,
        html.roselia-theme-on #popipa-member-dock,
        html.roselia-theme-on #popipa-kasumi-pet,
        html.roselia-theme-on #mewtype-theme-stage,
        html.roselia-theme-on #mewtype-member-dock,
        html.roselia-theme-on #mewtype-member-pet {
          opacity: 0 !important;
          display: none !important;
          pointer-events: none !important;
        }

        html.roselia-theme-on,
        html.roselia-theme-on body {
          background: #0b0c1f !important;
          background-color: #0b0c1f !important;
        }

        /* Main Gothic Velvet Stage */
        #${STAGE_ID} {
          position: fixed !important;
          z-index: 0 !important;
          pointer-events: none !important;
          overflow: hidden !important;
          container-type: size;
          background: #0b0c1f;
          opacity: 0;
          transition: opacity 0.36s cubic-bezier(0.22, 1, 0.36, 1);
        }
        html.roselia-theme-on #${STAGE_ID} {
          opacity: var(--rs-stage-opacity, 0.92);
        }

        #${STAGE_ID} .rs-bg-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          z-index: 0;
        }
        #${STAGE_ID} .rs-stars-canvas,
        #${STAGE_ID} .rs-petals-canvas {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          pointer-events: none;
        }
        #${STAGE_ID} .rs-stars-canvas { z-index: 1; }
        #${STAGE_ID} .rs-svg-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 2;
        }
        #${STAGE_ID} .rs-props-layer {
          position: absolute;
          inset: 0;
          z-index: 3;
          pointer-events: none;
        }
        #${STAGE_ID} .rs-petals-canvas { z-index: 4; }

        /* Calm feathered reading veil for effortless long-session readability */
        #${STAGE_ID} .rs-reading-veil {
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
            rgba(10, 11, 28, 0.38) 12%,
            rgba(10, 11, 28, 0.48) 50%,
            rgba(10, 11, 28, 0.38) 88%,
            transparent 100%
          );
          -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 5%, #000 94%, transparent 100%);
          mask-image: linear-gradient(180deg, transparent 0%, #000 5%, #000 94%, transparent 100%);
        }
        #${STAGE_ID} .rs-svg-frame {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          z-index: 5;
          pointer-events: none;
        }

        /* Top-left gothic filigree */
        #${STAGE_ID} .rs-corner-filigree {
          position: absolute;
          left: 1.1cqw;
          top: 1.2cqh;
          height: min(18.5cqh, 13.8cqw);
          width: auto;
          filter: drop-shadow(0 0 10px rgba(96, 128, 255, 0.28));
        }

        /* Top-right swaying Rose & Treble-Clef Pendant */
        #${STAGE_ID} .rs-pendant-wrap {
          position: absolute;
          right: 1.9cqw;
          top: 0.6cqh;
          transform-origin: 50% 0%;
          animation: rs-pendant-sway 7.2s ease-in-out infinite;
          will-change: transform;
        }
        #${STAGE_ID} .rs-pendant-svg {
          height: min(23cqh, 15.2cqw);
          width: auto;
          display: block;
          filter: drop-shadow(0 0 10px rgba(132, 152, 255, 0.28));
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
          background: linear-gradient(180deg, rgba(16, 19, 46, 0.78), rgba(22, 18, 52, 0.82));
          border: 1px solid rgba(172, 194, 255, 0.28);
          box-shadow: 0 8px 24px rgba(4, 6, 20, 0.48), inset 0 1px 0 rgba(232, 216, 184, 0.18);
          backdrop-filter: blur(12px);
          pointer-events: auto;
          transition: opacity 220ms ease;
        }
        #${DOCK_ID} .rs-member-btn {
          position: relative;
          width: 34px;
          height: 34px;
          padding: 2px;
          border-radius: 50%;
          border: 1.5px solid var(--m-col, rgba(176, 198, 255, 0.55));
          background: #121534;
          cursor: pointer;
          transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease, border-color 200ms ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        #${DOCK_ID} .rs-member-btn:hover {
          transform: scale(1.16) translateX(2px);
          box-shadow: 0 0 14px var(--m-col, rgba(132, 160, 255, 0.65));
        }
        #${DOCK_ID} .rs-member-btn.is-active {
          border-color: #f0e2c2;
          box-shadow: 0 0 0 2px rgba(232, 216, 184, 0.34), 0 0 16px var(--m-col, rgba(132, 160, 255, 0.75));
          transform: scale(1.08);
        }
        #${DOCK_ID} .rs-member-btn img {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          object-fit: cover;
          display: block;
          pointer-events: none;
        }

        /* Left-Middle Collector's Backstage Pass (Garupa Pico 275) */
        #${STAGE_ID} .rs-backstage-wrap {
          position: absolute;
          left: clamp(68px, 5.8cqw, 86px);
          top: 30cqh;
          width: clamp(122px, 11.4cqw, 168px);
          transform-origin: 50% -18px;
          animation: rs-pass-sway 8.4s ease-in-out infinite;
          pointer-events: auto;
          cursor: pointer;
          z-index: 4;
          transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), filter 240ms ease, opacity 240ms ease;
        }
        #${STAGE_ID}[data-rs-narrow="1"] .rs-backstage-wrap {
          opacity: 0;
          pointer-events: none;
        }
        #${STAGE_ID} .rs-backstage-wrap:hover {
          filter: drop-shadow(0 10px 24px rgba(102, 132, 255, 0.36));
        }

        /* Bottom-Left Velvet Character Alcove (Roselia 5-Member Cat Band 280 / Chibi Rose Yukina 279) */
        #${STAGE_ID} .rs-bl-companion {
          position: absolute;
          left: 1.6cqw;
          bottom: 1.8cqh;
          z-index: 4;
          width: min(calc(24cqw - 4cqw * var(--rs-right-open-p, 0)), calc(34cqh - 6cqh * var(--rs-right-open-p, 0)));
          max-width: 280px;
          min-width: 136px;
          pointer-events: auto;
          background: transparent;
          border: none;
          padding: 0;
          margin: 0;
          cursor: pointer;
          display: flex;
          align-items: flex-end;
          justify-content: flex-start;
          transform-origin: 40% 90%;
          animation: rs-bl-breathe 6.2s ease-in-out infinite;
          transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1), filter 240ms ease, opacity 240ms ease;
        }
        #${STAGE_ID}[data-rs-tiny="1"] .rs-bl-companion {
          opacity: 0;
          pointer-events: none;
        }
        #${STAGE_ID} .rs-bl-companion::before {
          content: "";
          position: absolute;
          left: 6%;
          right: 6%;
          bottom: 2%;
          height: 54%;
          border-radius: 50%;
          background: radial-gradient(ellipse at center, rgba(110, 138, 255, 0.24) 0%, rgba(164, 118, 255, 0.10) 52%, transparent 76%);
          pointer-events: none;
          z-index: 0;
        }
        #${STAGE_ID} .rs-bl-companion:hover {
          filter: drop-shadow(0 8px 22px rgba(142, 166, 255, 0.42));
        }
        #${STAGE_ID} .rs-bl-companion img {
          position: relative;
          z-index: 1;
          width: 100%;
          height: auto;
          object-fit: contain;
          display: block;
          pointer-events: none;
          filter: saturate(1.05) drop-shadow(0 6px 16px rgba(6, 8, 24, 0.48));
        }
        #${STAGE_ID} .rs-pass-thread {
          position: absolute;
          left: 50%;
          bottom: 100%;
          width: 1px;
          height: min(10cqh, 76px);
          margin-left: -0.5px;
          background: linear-gradient(180deg, rgba(232, 216, 184, 0.14), rgba(232, 216, 184, 0.70));
        }
        #${STAGE_ID} .rs-pass-card {
          position: relative;
          border-radius: 10px;
          padding: 7px 7px 9px;
          background: linear-gradient(160deg, rgba(22, 24, 58, 0.88), rgba(14, 15, 38, 0.94));
          border: 1px solid rgba(196, 208, 255, 0.32);
          box-shadow: 0 12px 28px rgba(4, 5, 18, 0.56), inset 0 1px 0 rgba(232, 216, 184, 0.22);
          backdrop-filter: blur(10px);
        }
        #${STAGE_ID} .rs-pass-pin {
          position: absolute;
          left: 50%;
          top: -6px;
          width: 11px;
          height: 11px;
          transform: translateX(-50%) rotate(45deg);
          background: linear-gradient(135deg, #f0e2c6, #7f9aff);
          border: 1px solid rgba(15, 16, 36, 0.8);
          box-shadow: 0 0 8px rgba(127, 154, 255, 0.65);
        }
        #${STAGE_ID} .rs-pass-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font: 600 8.5px/1 "Segoe UI", system-ui, sans-serif;
          letter-spacing: 0.14em;
          color: rgba(232, 216, 184, 0.86);
          margin-bottom: 5px;
          padding: 0 2px;
        }
        #${STAGE_ID} .rs-pass-photo {
          width: 100%;
          aspect-ratio: 16 / 9.2;
          border-radius: 6px;
          overflow: hidden;
          border: 1px solid rgba(164, 186, 255, 0.24);
          background: #101228;
        }
        #${STAGE_ID} .rs-pass-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
          filter: contrast(1.03) saturate(1.04);
        }
        #${STAGE_ID} .rs-pass-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 6px;
          padding: 0 2px;
          font: 500 9px/1 "Segoe UI", system-ui, sans-serif;
          color: rgba(196, 208, 255, 0.78);
        }
        #${STAGE_ID} .rs-pass-dots {
          display: inline-flex;
          gap: 3px;
        }
        #${STAGE_ID} .rs-pass-dots i {
          width: 4.5px;
          height: 4.5px;
          border-radius: 50%;
          display: block;
        }

        /* Bottom-Right Unified Stage Hero (Full-Art Roselia Member + Concentric Stained-Glass Rose Halo) */
        #${STAGE_ID} .rs-hero-unit {
          position: absolute;
          right: calc(-0.8cqw + 1.0cqw * var(--rs-right-open-p, 0));
          bottom: 0;
          height: min(calc(68cqh - 10cqh * var(--rs-right-open-p, 0)), calc(44cqw - 6cqw * var(--rs-right-open-p, 0)));
          aspect-ratio: 740 / 860;
          z-index: 3;
          overflow: visible;
          transform-origin: 60% 90%;
          animation: rs-hero-float 6.8s ease-in-out infinite;
          pointer-events: none;
          will-change: transform;
        }
        #${STAGE_ID} .rs-hero-unit.is-fullart {
          height: min(calc(72cqh - 11cqh * var(--rs-right-open-p, 0)), calc(46cqw - 6cqw * var(--rs-right-open-p, 0)));
          right: calc(-1.2cqw + 0.8cqw * var(--rs-right-open-p, 0));
        }
        #${STAGE_ID} .rs-hero-unit.is-band {
          aspect-ratio: 920 / 680;
          height: min(calc(42cqh - 8cqh * var(--rs-right-open-p, 0)), calc(35cqw - 5cqw * var(--rs-right-open-p, 0)));
          bottom: 1.4cqh;
          right: 1.4cqw;
        }
        #${STAGE_ID} .rs-hero-unit > svg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          display: block;
          overflow: visible;
          pointer-events: none;
        }
        #${STAGE_ID} .rs-halo-back { z-index: 1; }
        #${STAGE_ID} .rs-hero-img-btn {
          position: absolute;
          inset: 6% 3% 0% 3%;
          z-index: 2;
          background: transparent;
          border: none;
          padding: 0;
          margin: 0;
          cursor: pointer;
          pointer-events: auto;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1), filter 240ms ease;
        }
        #${STAGE_ID} .rs-hero-img-btn:hover {
          transform: scale(1.03) translateY(-4px);
          filter: drop-shadow(0 8px 24px rgba(124, 150, 255, 0.36));
        }
        #${STAGE_ID} .rs-hero-img-btn img {
          max-width: 100%;
          max-height: 100%;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
          pointer-events: none;
          transition: opacity 220ms ease;
          filter: saturate(1.06) contrast(1.03) drop-shadow(0 6px 20px rgba(8, 10, 30, 0.50));
        }
        #${STAGE_ID} .rs-halo-front { z-index: 3; }

        /* Bottom-Left Stage Lounge Anchor (used when gifPlacement === 'bottom-left') */
        #${STAGE_ID} .rs-bl-lounge {
          position: absolute;
          left: 1.8cqw;
          bottom: 1.8cqh;
          z-index: 4;
          display: flex;
          align-items: flex-end;
          gap: 8px;
          pointer-events: none;
        }

        /* Subtle 5-Member Ambient Concert Equalizer Strip along bottom hairline */
        #${STAGE_ID} .rs-eq-bar {
          position: absolute;
          left: 24px;
          right: 24px;
          bottom: 11px;
          height: 3px;
          z-index: 5;
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 10px;
          opacity: 0.44;
          pointer-events: none;
        }
        #${STAGE_ID} .rs-eq-seg {
          border-radius: 999px;
          animation: rs-eq-breathe var(--dur, 4.4s) ease-in-out var(--delay, 0s) infinite;
        }

        /* Animated Yukina-Cat GIF Pet (Fixed interactive desk-pet, stays below Settings/Modals) */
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
          filter: drop-shadow(0 6px 14px rgba(8, 10, 28, 0.56)) drop-shadow(0 0 12px rgba(142, 162, 255, 0.22));
          transition: transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), filter 220ms ease, opacity 220ms ease;
        }
        #${PET_ID}:hover {
          transform: translateY(-4px) scale(1.06);
          filter: drop-shadow(0 10px 20px rgba(8, 10, 28, 0.65)) drop-shadow(0 0 18px rgba(196, 168, 255, 0.42));
        }
        #${PET_ID}:active {
          transform: scale(0.94);
        }
        #${PET_ID}.is-happy {
          animation: rs-pet-joy 620ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        #${PET_ID} img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          pointer-events: none;
        }
        .rs-float-bubble {
          position: absolute;
          left: 50%;
          bottom: calc(100% + 2px);
          transform: translateX(-50%);
          pointer-events: none;
          white-space: nowrap;
          font: 600 11.5px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          padding: 4px 11px;
          border-radius: 999px;
          background: linear-gradient(135deg, rgba(24, 27, 68, 0.94), rgba(44, 34, 88, 0.94));
          color: #f4eeff;
          border: 1px solid rgba(204, 214, 255, 0.45);
          box-shadow: 0 6px 18px rgba(6, 7, 22, 0.52);
          backdrop-filter: blur(10px);
          animation: rs-bubble-rise 1500ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          z-index: 10;
        }

        /* New Chat Page Roselia Luminous Stage Logo */
        .agy-roselia-logo-btn {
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
        .agy-roselia-logo-btn:hover {
          transform: scale(1.045) translateY(-2px);
          filter: drop-shadow(0 0 22px rgba(120, 152, 255, 0.45));
        }
        .agy-roselia-logo-btn:active {
          transform: scale(0.96);
        }
        .agy-roselia-logo-btn.is-ringing {
          animation: rs-logo-pulse 640ms cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .agy-roselia-logo-btn img {
          display: block;
          width: clamp(168px, 22vw, 248px);
          height: auto;
          object-fit: contain;
          pointer-events: none;
          filter: drop-shadow(0 4px 16px rgba(82, 114, 255, 0.38));
        }
        .agy-roselia-logo-sub {
          font: 500 9.5px/1.2 "Georgia", "Times New Roman", serif;
          letter-spacing: 0.28em;
          color: rgba(232, 216, 184, 0.78);
          text-transform: uppercase;
          text-shadow: 0 1px 8px rgba(8, 10, 30, 0.8);
          pointer-events: none;
        }

        /* Sidebar Thinking Indicator */
        .agy-roselia-thinking-img {
          width: var(--agy-roselia-think-size, 24px);
          height: var(--agy-roselia-think-size, 24px);
          object-fit: contain;
          display: inline-block;
          vertical-align: middle;
          flex-shrink: 0;
          pointer-events: none;
          user-select: none;
          -webkit-user-select: none;
          filter: drop-shadow(0 0 5px rgba(132, 160, 255, 0.35));
        }
        .agy-roselia-thinking-img.is-rose {
          animation: rs-rot-cw 7s linear infinite;
        }
        .agy-roselia-thinking-img.is-member {
          border-radius: 50%;
          border: 1px solid rgba(204, 218, 255, 0.45);
          animation: rs-think-bob 2.2s ease-in-out infinite;
        }

        /* Native Settings Bottom-Right Roselia Band Corner */
        [${SETTINGS_HOST_ATTR}="true"] {
          ${bandCornerBg}
          background-repeat: no-repeat !important;
          background-position: right 16px bottom 6px !important;
          background-size: 205px auto !important;
          background-attachment: scroll !important;
        }

        /* Hide floating dock, pet, and stage props cleanly when Settings / Management / Modal is open */
        html.rs-overlay-open #${DOCK_ID},
        html.rs-overlay-open #${PET_ID},
        html.rs-overlay-open #${STAGE_ID} .rs-backstage-wrap,
        html.rs-overlay-open #${STAGE_ID} .rs-bl-companion,
        html.rs-overlay-open #${STAGE_ID} .rs-hero-unit,
        html.rs-overlay-open #${STAGE_ID} .rs-pendant-wrap,
        html.rs-overlay-open #${STAGE_ID} .rs-corner-ribbon {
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
          max-width: 340px;
          padding: 10px 14px;
          border-radius: 14px;
          background: linear-gradient(155deg, rgba(20, 23, 56, 0.94), rgba(14, 15, 38, 0.96));
          border: 1px solid rgba(196, 210, 255, 0.38);
          box-shadow: 0 14px 36px rgba(4, 6, 20, 0.65), 0 0 24px rgba(102, 134, 255, 0.22);
          backdrop-filter: blur(16px);
          color: #f2f4ff;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          pointer-events: none;
          opacity: 0;
          transform: translateY(14px) scale(0.95);
          transition: opacity 240ms ease, transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        #${STAMP_TOAST_ID}.show {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        #${STAMP_TOAST_ID} img {
          width: 68px;
          height: auto;
          object-fit: contain;
          flex-shrink: 0;
          filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.4));
        }
        #${STAMP_TOAST_ID} .rs-toast-who {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: #e8d8b8;
          margin-bottom: 3px;
        }
        #${STAMP_TOAST_ID} .rs-toast-line {
          font-size: 12.5px;
          line-height: 1.4;
          color: rgba(240, 244, 255, 0.95);
        }

        /* Backstage Pass Lightbox */
        #${PASS_MODAL_ID} {
          position: fixed;
          inset: 0;
          z-index: 2147483200;
          background: rgba(6, 7, 18, 0.72);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }
        #${PASS_MODAL_ID} .rs-pass-dialog {
          max-width: min(760px, 90vw);
          border-radius: 14px;
          overflow: hidden;
          background: linear-gradient(160deg, #171a3e, #10112a);
          border: 1px solid rgba(196, 212, 255, 0.38);
          box-shadow: 0 24px 64px rgba(2, 4, 16, 0.78);
        }
        #${PASS_MODAL_ID} .rs-pass-dialog-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          font: 600 11.5px/1 "Segoe UI", sans-serif;
          letter-spacing: 0.14em;
          color: #e8d8b8;
          border-bottom: 1px solid rgba(180, 198, 255, 0.16);
        }
        #${PASS_MODAL_ID} .rs-pass-close {
          background: none;
          border: none;
          color: #d6e0ff;
          font-size: 18px;
          cursor: pointer;
          line-height: 1;
        }
        #${PASS_MODAL_ID} img {
          display: block;
          width: 100%;
          height: auto;
        }
        #${PASS_MODAL_ID} .rs-pass-caption {
          padding: 10px 14px;
          font: 12px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          color: rgba(226, 232, 255, 0.88);
          text-align: center;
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
          border: 1px solid rgba(164, 186, 255, 0.36);
          background: rgba(16, 19, 46, 0.72);
          color: rgba(232, 238, 255, 0.92);
          font: 500 11px/1 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          cursor: pointer;
          opacity: 0.56;
          transition: opacity 0.2s ease, background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
          backdrop-filter: blur(8px);
          user-select: none;
          -webkit-app-region: no-drag;
        }
        #${TOGGLE_ID}:hover {
          opacity: 1;
          background: rgba(24, 30, 72, 0.95);
          border-color: rgba(232, 216, 184, 0.72);
          box-shadow: 0 0 12px rgba(102, 134, 255, 0.32);
        }

        /* Quick Popover */
        #${POPOVER_ID} {
          position: fixed;
          z-index: 2147483100;
          width: 266px;
          padding: 11px 13px;
          border-radius: 13px;
          background: linear-gradient(160deg, rgba(20, 23, 56, 0.96), rgba(13, 14, 36, 0.98));
          color: #eef2ff;
          border: 1px solid rgba(176, 196, 255, 0.32);
          box-shadow: 0 16px 40px rgba(3, 4, 16, 0.68);
          font: 12px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          backdrop-filter: blur(16px);
        }
        #${POPOVER_ID} .rs-pop-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-weight: 600;
          font-size: 12.5px;
          color: #e8d8b8;
          margin-bottom: 8px;
          padding-bottom: 7px;
          border-bottom: 1px solid rgba(176, 196, 255, 0.16);
        }
        #${POPOVER_ID} .rs-pop-head button {
          background: none;
          border: none;
          color: inherit;
          cursor: pointer;
          font-size: 16px;
          line-height: 1;
        }
        #${POPOVER_ID} .rs-pop-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 4.5px 0;
          gap: 8px;
          cursor: pointer;
        }
        #${POPOVER_ID} .rs-pop-row input[type="checkbox"] {
          accent-color: #6b84ff;
          cursor: pointer;
          width: 15px;
          height: 15px;
        }
        #${POPOVER_ID} .rs-pop-hint {
          margin-top: 7px;
          padding-top: 7px;
          border-top: 1px solid rgba(176, 196, 255, 0.14);
          font-size: 11px;
          color: rgba(196, 208, 255, 0.72);
        }

        /* --- Luxury Roselia Midnight-Sapphire Glassmorphic UI Surfaces --- */
        html.roselia-theme-on [data-rs-app-root="1"],
        html.roselia-theme-on [data-hk-app-root="1"] {
          position: relative;
          z-index: 1;
        }
        html.roselia-theme-on [data-rs-surface="stage"],
        html.roselia-theme-on [data-hk-surface="stage"] {
          background: transparent !important;
          background-color: transparent !important;
        }
        html.roselia-theme-on [data-rs-surface="fade"],
        html.roselia-theme-on [data-hk-surface="fade"] {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
        }
        html.roselia-theme-on [data-rs-surface="chrome"],
        html.roselia-theme-on [data-hk-surface="chrome"] {
          background: rgba(13, 15, 36, 0.94) !important;
          background-color: rgba(13, 15, 36, 0.94) !important;
          border-color: rgba(154, 176, 255, 0.16) !important;
        }
        html.roselia-theme-on [data-rs-surface="chrome-btn"],
        html.roselia-theme-on [data-hk-surface="chrome-btn"] {
          background: transparent !important;
          background-color: transparent !important;
        }
        html.roselia-theme-on [data-rs-surface="chrome-btn"]:hover,
        html.roselia-theme-on [data-hk-surface="chrome-btn"]:hover {
          background: rgba(102, 132, 255, 0.22) !important;
        }
        html.roselia-theme-on [data-rs-surface="sidebar"],
        html.roselia-theme-on [data-hk-surface="sidebar"] {
          background: linear-gradient(180deg, #0d0f26 0%, #121232 58%, #161338 100%) !important;
          background-color: #0e1028 !important;
          border-right: 1px solid rgba(158, 178, 255, 0.18) !important;
        }
        html.roselia-theme-on [data-rs-surface="sidebar-row"],
        html.roselia-theme-on [data-hk-surface="sidebar-row"] {
          background: rgba(20, 23, 54, 0.52) !important;
          background-color: rgba(20, 23, 54, 0.52) !important;
        }
        html.roselia-theme-on [data-rs-surface="sidebar-active"],
        html.roselia-theme-on [data-hk-surface="sidebar-active"] {
          background: linear-gradient(90deg, rgba(72, 102, 236, 0.38), rgba(138, 96, 236, 0.24)) !important;
          background-color: rgba(76, 104, 224, 0.34) !important;
          border: 1px solid rgba(196, 212, 255, 0.44) !important;
          box-shadow: inset 3px 0 0 #8eaaff, 0 4px 16px rgba(6, 8, 26, 0.34) !important;
        }
        html.roselia-theme-on [data-rs-surface="pane"],
        html.roselia-theme-on [data-hk-surface="pane"] {
          background: rgba(13, 15, 36, 0.95) !important;
          background-color: rgba(13, 15, 36, 0.95) !important;
          border-color: rgba(158, 178, 255, 0.18) !important;
        }
        html.roselia-theme-on [data-rs-surface="composer"],
        html.roselia-theme-on [data-hk-surface="composer"] {
          background: linear-gradient(158deg, rgba(22, 26, 66, 0.86), rgba(14, 16, 44, 0.91)) !important;
          background-color: rgba(18, 22, 56, 0.88) !important;
          backdrop-filter: blur(18px) saturate(1.22);
          border: 1.5px solid rgba(172, 194, 255, 0.46) !important;
          outline: none !important;
          box-shadow:
            0 0 0 1px rgba(102, 134, 255, 0.22),
            0 12px 34px rgba(4, 6, 20, 0.58),
            inset 0 1px 0 rgba(232, 216, 184, 0.22) !important;
          transition: border-color 0.22s ease, box-shadow 0.22s ease;
        }
        html.roselia-theme-on [data-rs-surface="composer"]:focus-within,
        html.roselia-theme-on [data-hk-surface="composer"]:focus-within {
          border-color: rgba(232, 216, 184, 0.78) !important;
          box-shadow:
            0 0 0 1px rgba(154, 182, 255, 0.34),
            0 0 28px rgba(96, 128, 255, 0.28),
            0 12px 36px rgba(4, 6, 20, 0.64) !important;
        }
        html.roselia-theme-on [data-rs-surface="composer"] > div,
        html.roselia-theme-on [data-hk-surface="composer"] > div {
          border-color: rgba(164, 186, 255, 0.16) !important;
        }
        html.roselia-theme-on [data-rs-surface="card"],
        html.roselia-theme-on [data-hk-surface="card"] {
          background: rgba(18, 21, 52, 0.88) !important;
          background-color: rgba(18, 21, 52, 0.88) !important;
          border: 1px solid rgba(166, 188, 255, 0.24) !important;
          backdrop-filter: blur(14px) saturate(1.15);
          box-shadow: 0 8px 26px rgba(4, 6, 20, 0.50) !important;
        }
        html.roselia-theme-on [data-rs-surface="bubble"],
        html.roselia-theme-on [data-hk-surface="bubble"] {
          background: linear-gradient(145deg, rgba(38, 46, 108, 0.84), rgba(50, 38, 102, 0.82)) !important;
          background-color: rgba(42, 44, 104, 0.84) !important;
          border: 1px solid rgba(182, 200, 255, 0.34) !important;
          backdrop-filter: blur(10px);
        }

        /* Animations */
        #${STAGE_ID} .rs-spin-cw-ultra { transform-box: fill-box; transform-origin: center; animation: rs-rot-cw 260s linear infinite; }
        #${STAGE_ID} .rs-spin-ccw-slow { transform-box: fill-box; transform-origin: center; animation: rs-rot-ccw 175s linear infinite; }
        #${STAGE_ID} .rs-spin-ccw { transform-box: fill-box; transform-origin: center; animation: rs-rot-ccw 118s linear infinite; }
        #${STAGE_ID} .rs-twinkle { animation: rs-star-twinkle var(--dur, 4.6s) ease-in-out var(--delay, 0s) infinite; }
        #${STAGE_ID} .rs-orbit-dash { animation: rs-dash-flow 16s linear infinite; }
        #${STAGE_ID} .rs-orbit-sway { animation: rs-ring-pulse 7.4s ease-in-out infinite; }
        #${STAGE_ID} .rs-hero-aura { animation: rs-aura-pulse 6.4s ease-in-out infinite; }

        @keyframes rs-rot-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes rs-rot-ccw { from { transform: rotate(360deg); } to { transform: rotate(0deg); } }
        @keyframes rs-hero-float {
          0%, 100% { transform: translate3d(0, 0px, 0) rotate(0deg); }
          50% { transform: translate3d(0, -6px, 0) rotate(-0.45deg); }
        }
        @keyframes rs-bl-breathe {
          0%, 100% { transform: translate3d(0, 0px, 0) scaleY(1); }
          50% { transform: translate3d(0, -3px, 0) scaleY(1.018); }
        }
        @keyframes rs-pendant-sway {
          0%, 100% { transform: rotate(-2.1deg); }
          50% { transform: rotate(2.1deg); }
        }
        @keyframes rs-pass-sway {
          0%, 100% { transform: rotate(-2.6deg); }
          50% { transform: rotate(-0.8deg); }
        }
        @keyframes rs-star-twinkle {
          0%, 100% { opacity: 0.48; }
          50% { opacity: 0.98; }
        }
        @keyframes rs-dash-flow { from { stroke-dashoffset: 0; } to { stroke-dashoffset: -160; } }
        @keyframes rs-ring-pulse { 0%, 100% { opacity: 0.84; } 50% { opacity: 1; } }
        @keyframes rs-aura-pulse { 0%, 100% { opacity: 0.78; } 50% { opacity: 1; } }
        @keyframes rs-eq-breathe { 0%, 100% { opacity: 0.35; transform: scaleX(0.96); } 50% { opacity: 0.92; transform: scaleX(1); } }
        @keyframes rs-pet-joy {
          0%, 100% { transform: scale(1) rotate(0deg); }
          22% { transform: scale(1.16, 0.88) rotate(-5deg) translateY(-6px); }
          48% { transform: scale(0.93, 1.12) rotate(5deg) translateY(-10px); }
          74% { transform: scale(1.06, 0.96) rotate(-2deg) translateY(-3px); }
        }
        @keyframes rs-logo-pulse {
          0%, 100% { transform: scale(1); }
          30% { transform: scale(1.09) translateY(-3px); }
          65% { transform: scale(0.97); }
        }
        @keyframes rs-bubble-rise {
          0% { opacity: 0; transform: translate(-50%, 6px) scale(0.84); }
          18% { opacity: 1; transform: translate(-50%, -4px) scale(1.03); }
          78% { opacity: 1; transform: translate(-50%, -18px) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -30px) scale(0.94); }
        }
        @keyframes rs-think-bob {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-1.5px) rotate(-3deg); }
        }

        @media (prefers-reduced-motion: reduce) {
          #${STAGE_ID} .rs-spin-cw-ultra,
          #${STAGE_ID} .rs-spin-ccw-slow,
          #${STAGE_ID} .rs-spin-ccw,
          #${STAGE_ID} .rs-hero-unit,
          #${STAGE_ID} .rs-pendant-wrap,
          #${STAGE_ID} .rs-backstage-wrap,
          #${STAGE_ID} .rs-twinkle,
          #${STAGE_ID} .rs-orbit-dash,
          #${STAGE_ID} .rs-orbit-sway,
          #${STAGE_ID} .rs-eq-seg,
          .agy-roselia-thinking-img {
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
      document.documentElement?.style?.setProperty?.('--agy-roselia-think-size', `${config.settings.thinkingIconSize}px`);
      document.documentElement?.style?.setProperty?.('--rs-stage-opacity', String(config.settings.stageIntensity));
    }

    // --- HiDPI Crisp Gothic Lattice + Arena Stardust Canvas ---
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

      // 1. Delicate 45-deg Gothic Diamond Trellis faded smoothly from central reading zone
      const trCv = document.createElement('canvas');
      trCv.width = pw;
      trCv.height = ph;
      const tctx = trCv.getContext('2d');
      if (tctx) {
        tctx.translate(offX, offY);
        tctx.scale(scale, scale);
        const step = 74;
        tctx.strokeStyle = 'rgba(132, 158, 255, 0.062)';
        tctx.lineWidth = 0.55 / Math.max(1, scale * 0.55);
        tctx.beginPath();
        for (let k = -H; k <= W + H; k += step) {
          tctx.moveTo(k, 0); tctx.lineTo(k + H, H);
          tctx.moveTo(k, 0); tctx.lineTo(k - H, H);
        }
        tctx.stroke();
        tctx.fillStyle = 'rgba(232, 216, 184, 0.13)';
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

      // 2. Arena light-dust & Roselia sapphire-silver stardust ribbon
      const rand = mulberry32(20170316);
      const gauss = () => Math.sqrt(-2.0 * Math.log(Math.max(1e-7, rand()))) * Math.cos(2.0 * Math.PI * rand());
      const ax = 85, ay = 82, bx = 1390, by = 520;
      const dist = Math.hypot(bx - ax, by - ay);
      const ux = (bx - ax) / dist, uy = (by - ay) / dist;
      const nx = -uy, ny = ux;
      const cols = [[232, 216, 184], [128, 158, 255], [186, 154, 255], [198, 224, 255]];
      const radii = [0.55, 0.7, 0.9, 1.15, 1.45];

      for (let i = 0; i < 1900; i++) {
        const s = Math.pow(rand(), 0.82);
        const off = gauss() * 58 * (0.6 + 0.6 * Math.sin(s * Math.PI));
        const x = ax + ux * dist * s + nx * off;
        const y = ay + uy * dist * s + ny * off;
        if (x < 0 || x > W || y < 0 || y > H) continue;
        if (x > 420 && x < 1180 && y > 110 && y < 860 && rand() < 0.78) continue;
        const r = radii[Math.floor(rand() * radii.length)];
        const c = cols[Math.floor(rand() * cols.length)];
        const al = (55 + rand() * 135) / 255;
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 200; i++) {
        const x = rand() * W, y = rand() * H;
        const r = 0.65 + rand() * 0.6;
        ctx.fillStyle = `rgba(218, 230, 255, ${(0.28 + rand() * 0.45).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      const starCols = ['rgba(232,216,184,0.84)', 'rgba(154,182,255,0.86)', 'rgba(204,174,255,0.82)'];
      for (let i = 0; i < 18; i++) {
        const x = 45 + rand() * (W - 90);
        const y = 45 + rand() * (H - 90);
        if (x > 440 && x < 1140 && y > 180 && y < 800) continue;
        drawStar4(ctx, x, y, 4.0 + rand() * 4.6, starCols[Math.floor(rand() * starCols.length)], 0.27);
      }

      ctx.restore();
    }

    // --- Poetic Drifting Blue Rose Petals & Musical Notes (Canvas) ---
    function initPetals(w, h) {
      const count = Math.max(10, Math.min(22, Math.round(w / 72)));
      petalParticles = [];
      for (let i = 0; i < count; i++) {
        petalParticles.push(spawnPetal(w, h, true));
      }
    }

    function spawnPetal(w, h, randomY = false) {
      // Favor outer left/right atmospheric margins so center text stays calm!
      const side = Math.random() < 0.5 ? 0 : 1;
      const x = side === 0
        ? Math.random() * Math.max(240, w * 0.34)
        : w - Math.random() * Math.max(260, w * 0.36);
      const isNote = Math.random() < 0.24;
      return {
        x,
        y: randomY ? Math.random() * h : -24 - Math.random() * 60,
        vx: -0.18 - Math.random() * 0.34,
        vy: 0.32 + Math.random() * 0.46,
        size: isNote ? (11 + Math.random() * 6) : (5.5 + Math.random() * 5.2),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.022,
        swayAmp: 0.35 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.22 + Math.random() * 0.36,
        isNote,
        glyph: Math.random() < 0.65 ? '♪' : '♫',
        hue: Math.random() < 0.65 ? '#7c9eff' : (Math.random() < 0.5 ? '#b996ff' : '#e8d8b8')
      };
    }

    function stopPetalLoop() {
      if (petalRafId) {
        cancelAnimationFrame(petalRafId);
        petalRafId = 0;
      }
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
        if (document.hidden) return;
        if (ts - lastPetalTime < 30) return; // gentle ~33fps, ultra-low CPU
        lastPetalTime = ts;

        const w = lastStageLayout.width;
        const h = lastStageLayout.height;
        if (w < 60 || h < 60) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pw = Math.round(w * dpr);
        const ph = Math.round(h * dpr);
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
          if (p.isNote) {
            ctx.font = `${p.size.toFixed(1)}px Georgia, serif`;
            ctx.fillText(p.glyph, 0, 0);
          } else {
            // Elegant curved blue rose petal shape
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

    // --- Antigravity Layout Surface Scanner (modal/lightbox-safe, ResizeObserver tracked) ---
    function parseDarkOpaqueBg(bgStr) {
      if (!bgStr || bgStr === 'transparent' || bgStr === 'rgba(0, 0, 0, 0)') return false;
      const m = bgStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return false;
      const r = +m[1], g = +m[2], b = +m[3], a = m[4] === undefined ? 1 : +m[4];
      return a > 0.70 && r < 64 && g < 64 && b < 92 && (b - r < 45);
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
      const surf = el.getAttribute('data-rs-surface');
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
          if (cur.getAttribute('data-rs-surface') === 'pane' || isPanelLikeElement(cur)) {
            cur = cur.parentElement;
            continue;
          }
          if (getComputedStyle(cur).position === 'fixed') {
            const r = cur.getBoundingClientRect();
            const vw = window.innerWidth || 1920;
            const vh = window.innerHeight || 1080;
            if (r.height >= vh * 0.40 && r.left >= vw - 2) {
              cur = cur.parentElement;
              continue;
            }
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
          k.removeAttribute('data-rs-app-root');
          continue;
        }
        const r = k.getBoundingClientRect();
        if (k.id === 'root' || k.id === 'app' || (r.width >= vw * 0.7 && r.height >= vh * 0.7)) {
          if (k.getAttribute('data-rs-app-root') !== '1') k.setAttribute('data-rs-app-root', '1');
        }
      }
    }

    function collectClipAncestors(el) {
      const clips = [];
      let cur = el?.parentElement;
      for (let d = 0; cur && cur !== document.body && cur !== document.documentElement && d < 10; d++, cur = cur.parentElement) {
        const st = getComputedStyle(cur);
        if (st.overflowX === 'hidden' || st.overflowX === 'clip' || st.overflowY === 'hidden' || st.overflowY === 'clip') {
          clips.push(cur);
        }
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
            if (k.getAttribute?.('data-rs-app-root') === '1' || k.getAttribute?.('data-pp-app-root') === '1' || k.getAttribute?.('data-mt-app-root') === '1') continue;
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
      const pet = document.getElementById(PET_ID);
      const stageLeft = lastStageLayout.left >= 0 ? lastStageLayout.left : 0;
      const stageTop = lastStageLayout.top >= 0 ? lastStageLayout.top : 36;
      const stageW = lastStageLayout.width >= 0 ? lastStageLayout.width : window.innerWidth;
      const stageH = lastStageLayout.height >= 0 ? lastStageLayout.height : window.innerHeight;

      // Sync Fixed 5-Member Dock position cleanly inside left stage margin
      const dock = document.getElementById(DOCK_ID);
      if (dock) {
        const showDock = !overlayOpenNow && config.settings.enabled && config.settings.enableStageTheme && config.settings.enableMemberDock && stageW >= 580;
        dock.style.display = showDock ? 'flex' : 'none';
        if (showDock) {
          dock.style.left = `${stageLeft + 18}px`;
          dock.style.top = `${Math.round(stageTop + stageH * 0.19)}px`;
        }
      }

      if (!pet) return;
      if (overlayOpenNow || !config.settings.enabled || !config.settings.enableYukinaGif || !config.assets.yukinaPetGifDataUrl) {
        pet.style.display = 'none';
        return;
      }
      const size = config.settings.gifSize;
      pet.style.width = `${size}px`;
      pet.style.height = `${size}px`;

      if (config.settings.gifPlacement === 'composer' && currentComposerEl && currentComposerEl.isConnected) {
        const cr = currentComposerEl.getBoundingClientRect();
        if (cr.width >= 200 && cr.height >= 40 && cr.top > 70 && cr.bottom <= window.innerHeight + 10) {
          // Perched delicately right on top-right rim of the chat composer!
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

      // Fallback or 'bottom-left' placement: seated cleanly in bottom-left stage lounge!
      pet.style.display = 'inline-flex';
      pet.style.left = `${stageLeft + 18}px`;
      pet.style.top = 'auto';
      pet.style.bottom = '18px';
      pet.style.right = 'auto';
    }

    function syncStageGeometry(runStarfield) {
      if (!document.documentElement.classList.contains('roselia-theme-on') || !stageEl) {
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
        if (sr.width >= 1 && sr.width <= 20 && sr.height >= vh * 0.40 && sr.left < rightPaneLeft) {
          rightPaneLeft = sr.left;
        }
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
        stageEl.style.setProperty('--rs-right-open-p', String(rightOpenP));
        stageEl.setAttribute('data-rs-right-open', rightOpen ? '1' : '0');
        stageEl.setAttribute('data-rs-narrow', stageW < 820 ? '1' : '0');
        stageEl.setAttribute('data-rs-tiny', stageW < 580 ? '1' : '0');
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
      roTargets.forEach(el => {
        if (!nextSet.has(el)) { try { layoutRO.unobserve(el); } catch {} }
      });
      nextSet.forEach(el => {
        if (!roTargets.has(el)) { try { layoutRO.observe(el); } catch {} }
      });
      roTargets = nextSet;
    }

    function clearSurfaceMarks() {
      for (const el of document.querySelectorAll('[data-rs-surface]')) {
        el.removeAttribute('data-rs-surface');
      }
      for (const el of document.querySelectorAll('[data-rs-app-root]')) {
        el.removeAttribute('data-rs-app-root');
      }
    }

    function scanAndLayout() {
      overlayOpenNow = isBlockingOverlayOrSettingsOpen();
      document.documentElement.classList.toggle('rs-overlay-open', overlayOpenNow);
      const stageOn = config.settings.enabled && config.settings.enableStageTheme && !overlayOpenNow;
      document.documentElement.classList.toggle('roselia-theme-on', stageOn);

      // Always locate composer for animated Yukina-cat pet placement even if backdrop is off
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
            if (stageOn && cur.getAttribute('data-rs-surface') !== 'composer') {
              cur.setAttribute('data-rs-surface', 'composer');
            }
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

      let sidebarRight = 0;
      let topChromeBottom = 34;
      let rightPaneLeft = vw;
      let sidebarEl = null;
      let topChromeEl = null;
      const rightPaneEls = [];
      const separatorEls = [];

      const nodes = document.body ? document.body.querySelectorAll('div, main, section, aside, nav, header, footer, article, button, form') : [];
      const maxSidebarWidth = Math.min(vw * 0.48, Math.max(540, vw * 0.45));
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (OWN_IDS.has(el.id) || stageEl.contains(el)) continue;
        if (isFullscreenModal(el, vw, vh)) {
          if (el.hasAttribute('data-rs-surface')) el.removeAttribute('data-rs-surface');
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.width < 18 || rect.height < 8) continue;

        const curSurf = el.getAttribute('data-rs-surface');
        const st = getComputedStyle(el);

        if (
          rect.left <= 16 && rect.width >= 160 && rect.width <= maxSidebarWidth &&
          rect.height >= vh * 0.58 && rect.right < vw - 140 &&
          !el.querySelector('[data-rs-surface="composer"], textarea:not(.xterm-helper-textarea)')
        ) {
          const isSidebarLike = curSurf === 'sidebar' || el.tagName === 'ASIDE' || el.tagName === 'NAV' || parseDarkOpaqueBg(st.backgroundColor);
          if (isSidebarLike) {
            if (curSurf !== 'sidebar') el.setAttribute('data-rs-surface', 'sidebar');
            sidebarRight = Math.max(sidebarRight, Math.round(rect.right));
            sidebarEl = el;
            continue;
          }
        }

        if (rect.top <= 4 && rect.left <= 30 && rect.width >= vw * 0.72 && rect.height >= 24 && rect.height <= 80) {
          if (curSurf === 'chrome' || parseDarkOpaqueBg(st.backgroundColor)) {
            if (curSurf !== 'chrome') el.setAttribute('data-rs-surface', 'chrome');
            if (Math.round(rect.bottom) >= topChromeBottom) {
              topChromeBottom = Math.round(rect.bottom);
              topChromeEl = el;
            }
            continue;
          }
        }

        const minRightLeft = Math.max(vw * 0.25, sidebarRight + 220);
        if (
          curSurf !== 'stage' && curSurf !== 'bubble' && curSurf !== 'card' &&
          curSurf !== 'composer' && curSurf !== 'sidebar' &&
          rect.left >= minRightLeft && (sidebarRight === 0 || rect.left > sidebarRight + 40) &&
          rect.height >= vh * 0.45 && rect.width >= 180 && rect.width <= vw * 0.72 &&
          (el.querySelector('iframe, webview') || (rect.right >= vw - 24 && !el.querySelector('[data-rs-surface="composer"], textarea:not(.xterm-helper-textarea)') &&
            (curSurf === 'pane' || el.tagName === 'ASIDE' || el.hasAttribute('data-panel') || el.hasAttribute('data-panel-id') || parseDarkOpaqueBg(st.backgroundColor))))
        ) {
          if (el.querySelector('iframe, webview') && curSurf !== 'pane') el.setAttribute('data-rs-surface', 'pane');
          if (!rightPaneEls.some(p => p === el || p.contains(el))) rightPaneEls.push(el);
          continue;
        }

        if (isInsideOverlay(el)) {
          if (parseDarkOpaqueBg(st.backgroundColor) && rect.width >= 100 && rect.height >= 28 && curSurf !== 'card') {
            el.setAttribute('data-rs-surface', 'card');
          }
          continue;
        }

        if (rect.width >= vw * 0.18 && rect.height <= 160 && isDarkGradientFade(st.backgroundImage)) {
          if (curSurf !== 'fade') el.setAttribute('data-rs-surface', 'fade');
          continue;
        }

        if (rect.top <= 72 && rect.height <= 46 && rect.width <= 180 && parseDarkOpaqueBg(st.backgroundColor)) {
          if (curSurf !== 'chrome-btn') el.setAttribute('data-rs-surface', 'chrome-btn');
          continue;
        }

        if (!parseDarkOpaqueBg(st.backgroundColor)) continue;

        if (rect.top <= 90 && rect.height >= 22 && rect.height <= 64 && rect.width >= 160) {
          if (curSurf !== 'chrome') el.setAttribute('data-rs-surface', 'chrome');
          continue;
        }

        if (rect.height >= 32 && rect.height <= 260 && rect.width >= 44 && rect.width <= 960 && parseFloat(st.borderRadius) >= 8) {
          if (!el.querySelector('textarea, [contenteditable="true"], iframe, webview')) {
            if (rect.width <= 460 && parseFloat(st.borderRadius) >= 14 && rect.height <= 120) {
              if (curSurf !== 'bubble') el.setAttribute('data-rs-surface', 'bubble');
            } else if (curSurf !== 'card') {
              el.setAttribute('data-rs-surface', 'card');
            }
            continue;
          }
        }

        if (rect.height >= vh * 0.45 && rect.width >= 260 && curSurf !== 'stage') {
          el.setAttribute('data-rs-surface', 'stage');
        }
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
            if (se.getAttribute('data-rs-surface') !== 'sidebar-active') se.setAttribute('data-rs-surface', 'sidebar-active');
          } else if (parseDarkOpaqueBg(sst.backgroundColor)) {
            if (se.getAttribute('data-rs-surface') !== 'sidebar-row') se.setAttribute('data-rs-surface', 'sidebar-row');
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
      scanTimer = setTimeout(() => {
        scanTimer = null;
        requestAnimationFrame(scanAndLayout);
      }, 140);
    }

    // --- Stage Mounting & Dynamic Hero / Ensemble Props Sync ---
    function getHeroAssetUrl() {
      const a = config.assets;
      return a.activeHeroDataUrl || a.artYukinaLiveDataUrl || a.heroStageDataUrl || '';
    }

    function getLeftCompanionUrl() {
      const a = config.assets;
      return a.activeLeftDataUrl || a.heroBandDataUrl || a.heroRoseDataUrl || '';
    }

    function ensureStageDom() {
      if (!document.body) return;
      if (!stageEl || !stageEl.isConnected) {
        stageEl = document.getElementById(STAGE_ID) || document.createElement('div');
        stageEl.id = STAGE_ID;
        stageEl.innerHTML =
          `<img class="rs-bg-img" alt="" src="${config.assets.backdropDataUrl || ''}" />` +
          `<canvas class="rs-stars-canvas"></canvas>` +
          (config.svgs.roseWindow || '') +
          `<div class="rs-props-layer">` +
          `  ${config.svgs.cornerFiligree || ''}` +
          `  <div class="rs-pendant-wrap">${config.svgs.pendant || ''}</div>` +
          `  <div class="rs-backstage-wrap" title="Roselia 家庭餐厅后台纪念卡">` +
          `    <div class="rs-pass-thread"></div>` +
          `    <div class="rs-pass-card">` +
          `      <div class="rs-pass-pin"></div>` +
          `      <div class="rs-pass-top"><span>ROSELIA</span><span>PASS</span></div>` +
          `      <div class="rs-pass-photo"><img src="${config.assets.cafeSceneDataUrl || ''}" alt="Roselia Backstage" /></div>` +
          `      <div class="rs-pass-foot">` +
          `        <span>BACKSTAGE</span>` +
          `        <span class="rs-pass-dots">` +
          `          <i style="background:#b184ff"></i><i style="background:#48dce8"></i>` +
          `          <i style="background:#f26a5a"></i><i style="background:#f25cb8"></i>` +
          `          <i style="background:#e6ecff"></i>` +
          `        </span>` +
          `      </div>` +
          `    </div>` +
          `  </div>` +
          `  <div class="rs-bl-companion">` +
          `    <img class="rs-bl-companion-img" alt="Roselia Companions" />` +
          `  </div>` +
          `  <div class="rs-hero-unit">` +
          `    ${config.svgs.heroHaloBack || ''}` +
          `    <div class="rs-hero-img-btn">` +
          `      <img class="rs-hero-img" alt="Roselia Performer" />` +
          `    </div>` +
          `    ${config.svgs.heroHaloFront || ''}` +
          `  </div>` +
          `</div>` +
          `<canvas class="rs-petals-canvas"></canvas>` +
          `<div class="rs-reading-veil"></div>` +
          `<div class="rs-eq-bar">` +
          `  <div class="rs-eq-seg" style="background:linear-gradient(90deg,transparent,#9c5cff,transparent);--dur:4.1s;--delay:0s"></div>` +
          `  <div class="rs-eq-seg" style="background:linear-gradient(90deg,transparent,#22c8d8,transparent);--dur:4.7s;--delay:0.5s"></div>` +
          `  <div class="rs-eq-seg" style="background:linear-gradient(90deg,transparent,#e85444,transparent);--dur:3.9s;--delay:1.1s"></div>` +
          `  <div class="rs-eq-seg" style="background:linear-gradient(90deg,transparent,#ea44a4,transparent);--dur:4.4s;--delay:1.6s"></div>` +
          `  <div class="rs-eq-seg" style="background:linear-gradient(90deg,transparent,#d4dcf0,transparent);--dur:5.0s;--delay:2.1s"></div>` +
          `</div>` +
          (config.svgs.frame || '');

        document.body.prepend(stageEl);
        starsCanvasEl = stageEl.querySelector('.rs-stars-canvas');
        petalsCanvasEl = stageEl.querySelector('.rs-petals-canvas');
      }

      // Build Fixed Interactive 5-Member Jewel Cameo Dock (above app-root so always 100% clickable!)
      let dock = document.getElementById(DOCK_ID);
      if (!dock) {
        dock = document.createElement('div');
        dock.id = DOCK_ID;
        dock.setAttribute('aria-label', 'Roselia 成员快捷切换');
        if (Array.isArray(config.assets.memberIcons)) {
          for (const m of MEMBER_DOCK_ITEMS) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'rs-member-btn';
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
              void playRoseliaSound('stage');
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

      // Sync active ring on 5-Member Dock
      for (const b of dock.querySelectorAll('.rs-member-btn')) {
        const h = b.getAttribute('data-hero');
        const active = h === config.settings.heroStyle || (h === 'yukina-live' && ['yukina-rock', 'stage', 'rose'].includes(config.settings.heroStyle));
        b.classList.toggle('is-active', active);
      }

      // Sync Bottom-Left Companion Alcove
      const blBtn = stageEl.querySelector('.rs-bl-companion');
      const blImg = stageEl.querySelector('.rs-bl-companion-img');
      if (blBtn && blImg) {
        const showBl = config.settings.enabled && config.settings.enableStageTheme && config.settings.enableLeftCompanion;
        blBtn.style.display = showBl ? '' : 'none';
        const blSrc = getLeftCompanionUrl();
        if (blSrc && blImg.src !== blSrc) blImg.src = blSrc;
      }

      // Update dynamic hero & pass visibility
      const heroUnit = stageEl.querySelector('.rs-hero-unit');
      const heroImg = stageEl.querySelector('.rs-hero-img');
      if (heroUnit && heroImg) {
        const showHero = config.settings.enabled && config.settings.enableStageTheme && config.settings.enableHeroMascot;
        heroUnit.style.display = showHero ? '' : 'none';
        const isFullArt = ['yukina-live', 'yukina-rock', 'sayo', 'lisa', 'ako', 'rinko'].includes(config.settings.heroStyle);
        heroUnit.classList.toggle('is-fullart', isFullArt);
        heroUnit.classList.toggle('is-band', config.settings.heroStyle === 'band');
        const nextSrc = getHeroAssetUrl();
        if (nextSrc && heroImg.src !== nextSrc) {
          heroImg.style.opacity = '0.2';
          heroImg.src = nextSrc;
          requestAnimationFrame(() => { heroImg.style.opacity = '1'; });
        }
      }

      const passWrap = stageEl.querySelector('.rs-backstage-wrap');
      if (passWrap) {
        const showPass = config.settings.enabled && config.settings.enableStageTheme && config.settings.enableBackstagePass;
        passWrap.style.display = showPass ? '' : 'none';
        passWrap.style.left = config.settings.enableMemberDock ? 'clamp(68px, 5.8cqw, 86px)' : '2.0cqw';
      }

      // Ensure interactive Animated Yukina-Cat GIF Pet
      let pet = document.getElementById(PET_ID);
      if (!pet) {
        pet = document.createElement('button');
        pet.id = PET_ID;
        pet.type = 'button';
        pet.title = '左键摸摸友希那与猫猫 · 右键打开 Roselia 快捷开关';
        const img = document.createElement('img');
        img.alt = 'Yukina hugging cat';
        pet.appendChild(img);

        pet.addEventListener('click', ev => {
          ev.stopPropagation();
          pet.classList.remove('is-happy');
          void pet.offsetWidth;
          pet.classList.add('is-happy');
          setTimeout(() => pet.classList.remove('is-happy'), 650);
          void playRoseliaSound('pet');
          const pop = document.createElement('span');
          pop.className = 'rs-float-bubble';
          pop.textContent = YUKINA_PET_LINES[Math.floor(Math.random() * YUKINA_PET_LINES.length)];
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
      if (petImg && config.assets.yukinaPetGifDataUrl && petImg.src !== config.assets.yukinaPetGifDataUrl) {
        petImg.src = config.assets.yukinaPetGifDataUrl;
      }

      // Ensure Top-Right Toggle Pill
      let toggle = document.getElementById(TOGGLE_ID);
      if (!toggle) {
        toggle = document.createElement('button');
        toggle.id = TOGGLE_ID;
        toggle.type = 'button';
        toggle.title = '左键一键切换 Roselia 主题 · 右键打开详细快捷开关';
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
      toggle.textContent = config.settings.enabled ? '🌹 Roselia' : '✧ Roselia 关';
    }

    // --- New Chat Page Logo Replacement ---
    function isExcludedLogoContext(el) {
      if (!el || typeof el.closest !== 'function') return true;
      if (el.closest(`[${LOGO_BTN_ATTR}],[${THINKING_IMG_ATTR}],#${POPOVER_ID},#${STAGE_ID},#${PET_ID}`)) return true;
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
              cur.querySelector('.surface-composer-card,[data-testid="agent-input-box"]')) {
            return true;
          }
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
      if (!config.settings.enabled || !config.settings.replaceNewChatLogo || !config.assets.roseliaLogoDataUrl) {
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
        btn.className = 'agy-roselia-logo-btn';
        btn.setAttribute(LOGO_BTN_ATTR, 'true');
        btn.title = '左键演奏 Roselia 和弦与随机成员贴纸 · 右键打开快捷设置';

        const img = document.createElement('img');
        img.src = config.assets.roseliaLogoDataUrl;
        img.alt = 'Roselia';
        const sub = document.createElement('span');
        sub.className = 'agy-roselia-logo-sub';
        sub.textContent = 'DEVOTION IN BLUE ROSE';

        btn.appendChild(img);
        btn.appendChild(sub);

        btn.addEventListener('click', ev => {
          ev.stopPropagation();
          btn.classList.remove('is-ringing');
          void btn.offsetWidth;
          btn.classList.add('is-ringing');
          setTimeout(() => btn.classList.remove('is-ringing'), 660);
          void playRoseliaSound('stage');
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
            if (!rect || (rect.width <= 32 && rect.height <= 32)) {
              matches.push(el);
              continue;
            }
          }
        } else {
          const kids = el.children ? [...el.children] : [];
          if (kids.length === 4 && kids.every(k => !String(k.textContent || '').trim() && !isInteractiveEl(k, row))) {
            const rect = el.getBoundingClientRect?.();
            if (!rect || (rect.width <= 32 && rect.height <= 32)) {
              matches.push(el);
              continue;
            }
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
      if (style === 'rose' && config.assets.roseIconDataUrl) {
        return { src: config.assets.roseIconDataUrl, cls: 'is-rose', alt: 'Roselia 思考中' };
      }
      if (style === 'members' && Array.isArray(config.assets.memberIcons) && config.assets.memberIcons.length > 0) {
        const src = config.assets.memberIcons[memberIconIdx % config.assets.memberIcons.length];
        memberIconIdx = (memberIconIdx + 1) % config.assets.memberIcons.length;
        return { src, cls: 'is-member', alt: 'Roselia 成员思考中' };
      }
      return {
        src: config.assets.yukinaThinkingGifDataUrl || config.assets.roseIconDataUrl || '',
        cls: 'is-gif',
        alt: '友希那抱猫思考中'
      };
    }

    function syncThinkingIndicators() {
      if (!config.settings.enabled || !config.settings.replaceThinkingIndicator) {
        clearSpinnerPairs();
        return;
      }
      const wantedStyle = config.settings.thinkingStyle;
      for (const [orig, img] of spinnerPairs.entries()) {
        if (!orig.isConnected || !img.isConnected || img.getAttribute('data-rs-think-style') !== wantedStyle) {
          try { orig.removeAttribute(SPINNER_HIDDEN_ATTR); } catch {}
          try { img.remove(); } catch {}
          spinnerPairs.delete(orig);
        }
      }

      const rows = document.querySelectorAll('.agy-sidebar-row,[data-testid="subagent-node"],.pt-run-item');
      for (const row of rows) {
        const spinners = findRowSpinners(row);
        for (const spinner of spinners) {
          if (spinnerPairs.has(spinner)) continue;
          const picked = pickThinkingAsset();
          if (!picked.src) continue;
          spinner.setAttribute(SPINNER_HIDDEN_ATTR, 'true');
          const img = document.createElement('img');
          img.className = `agy-roselia-thinking-img ${picked.cls}`;
          img.setAttribute(THINKING_IMG_ATTR, 'true');
          img.setAttribute('data-rs-think-style', wantedStyle);
          img.alt = picked.alt;
          img.src = picked.src;
          spinner.insertAdjacentElement('afterend', img);
          spinnerPairs.set(spinner, img);
        }
      }
    }

    // --- Native Settings Pane Bottom-Right Roselia Band Decoration ---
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
      if (!config.settings.enabled || !config.settings.enableSettingsCorner || !config.assets.heroBandDataUrl) {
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
      if (!syncTimer) {
        syncTimer = setTimeout(() => { syncTimer = null; syncAll(); }, 85);
      }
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
        void playRoseliaSound(kind);
        showMemberStampToast();
      },
      getStats() {
        return {
          enabled: config.settings.enabled,
          stageOn: document.documentElement.classList.contains('roselia-theme-on'),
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
        document.documentElement.classList.remove('roselia-theme-on', 'rs-overlay-open');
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

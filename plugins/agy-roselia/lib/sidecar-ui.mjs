import { createServer } from 'node:http';
import { timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

function findPreloadJs(env = process.env) {
  const candidates = [
    env.ANTIGRAVITY_APP_DATA_DIR && join(env.ANTIGRAVITY_APP_DATA_DIR, 'lib', 'node_modules', 'sidecar_sdk', 'preload.js'),
    join(homedir(), '.gemini', 'antigravity', 'lib', 'node_modules', 'sidecar_sdk', 'preload.js')
  ].filter(Boolean);
  for (const p of candidates) {
    if (existsSync(p)) {
      try { return readFileSync(p, 'utf8'); } catch {}
    }
  }
  return '';
}

function readJsonBody(req, maxBytes = 3 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('请求体过大（上限 3 MB）'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const text = Buffer.concat(chunks).toString('utf8');
      if (!text.trim()) { resolve({}); return; }
      try { resolve(JSON.parse(text)); }
      catch { reject(new Error('JSON 格式无效')); }
    });
    req.on('error', reject);
  });
}

function renderPanelHtml() {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>苍蓝蔷薇 · Agy Roselia</title>
  <script src="/preload.js"></script>
  <style>
    :root {
      color-scheme: dark;
      --rs-bg: #0c0e22;
      --rs-bg2: #131636;
      --rs-fg: #f1f4ff;
      --rs-muted: #b4c2e6;
      --rs-card: rgba(20, 24, 58, 0.84);
      --rs-border: rgba(168, 190, 255, 0.28);
      --rs-accent: #6884ff;
      --rs-accent-soft: rgba(104, 132, 255, 0.18);
      --rs-gold: #eedfb8;
      --rs-violet: #b184ff;
      --rs-danger: #ff7b80;
      --rs-ok: #34d399;
      --rs-warn: #f5b942;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body {
      margin: 0;
      padding: 14px 14px 48px;
      background:
        radial-gradient(ellipse at 12% 4%, rgba(62, 92, 224, 0.22), transparent 52%),
        radial-gradient(ellipse at 92% 16%, rgba(138, 92, 224, 0.20), transparent 50%),
        linear-gradient(180deg, #0b0d20 0%, #10122c 100%);
      color: var(--rs-fg);
      font: 13px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      min-height: 100vh;
    }
    .wrap {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 560px;
      margin: 0 auto;
    }
    .card {
      background: var(--rs-card);
      border: 1px solid var(--rs-border);
      border-radius: 14px;
      padding: 14px;
      backdrop-filter: blur(14px);
      box-shadow: 0 10px 28px rgba(4, 5, 18, 0.42), inset 0 1px 0 rgba(232, 216, 184, 0.12);
    }
    .hero-banner {
      position: relative;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid rgba(176, 196, 255, 0.24);
      margin-bottom: 12px;
      background: #10122b;
    }
    .hero-banner img.cafe-bg {
      display: block;
      width: 100%;
      height: 118px;
      object-fit: cover;
      object-position: center 26%;
      filter: brightness(0.62) saturate(1.06);
    }
    .hero-banner-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(11, 13, 32, 0.24) 0%, rgba(11, 13, 32, 0.88) 100%);
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      padding: 10px 12px;
      gap: 10px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .brand img {
      width: 40px;
      height: 40px;
      object-fit: contain;
      filter: drop-shadow(0 2px 10px rgba(104, 132, 255, 0.45));
    }
    .brand h1 {
      margin: 0;
      font-size: 15px;
      font-weight: 650;
      letter-spacing: 0.03em;
      color: #f4f6ff;
    }
    .brand p {
      margin: 1px 0 0;
      font-size: 11px;
      color: var(--rs-gold);
      letter-spacing: 0.06em;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(14, 17, 42, 0.82);
      border: 1px solid var(--rs-border);
      white-space: nowrap;
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--rs-warn);
    }
    .dot.ok { background: var(--rs-ok); box-shadow: 0 0 8px rgba(52, 211, 153, 0.65); }

    .member-strip {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 6px;
      margin-bottom: 12px;
    }
    .member-chip {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 4px 6px;
      border-radius: 999px;
      background: rgba(14, 17, 42, 0.56);
      border: 1px solid rgba(164, 186, 255, 0.16);
      font-size: 10.5px;
      color: rgba(232, 238, 255, 0.88);
    }
    .member-chip img {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      object-fit: cover;
    }

    .stage-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    .stage-box {
      border: 1px dashed rgba(164, 186, 255, 0.28);
      border-radius: 11px;
      padding: 10px 8px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 106px;
      text-align: center;
      background: rgba(11, 13, 32, 0.45);
    }
    .stage-box span.lbl {
      font-size: 10.5px;
      color: var(--rs-muted);
    }
    .test-btn {
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1);
    }
    .test-btn:hover { transform: scale(1.07); }
    .test-btn:active { transform: scale(0.93); }

    .sec-title {
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--rs-gold);
      margin: 0 0 10px;
    }
    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-bottom: 1px solid rgba(154, 178, 255, 0.13);
    }
    .row:last-child { border-bottom: none; padding-bottom: 0; }
    .row:first-of-type { padding-top: 0; }
    .row-info { flex: 1; min-width: 0; }
    .row-title { font-weight: 600; font-size: 13px; color: #f4f6ff; }
    .row-desc { font-size: 11.5px; color: var(--rs-muted); margin-top: 2px; }

    .switch {
      position: relative;
      display: inline-block;
      width: 40px;
      height: 22px;
      flex-shrink: 0;
    }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
      position: absolute;
      inset: 0;
      cursor: pointer;
      background: rgba(154, 178, 255, 0.24);
      border-radius: 999px;
      transition: background 180ms ease;
    }
    .slider::before {
      content: "";
      position: absolute;
      width: 16px;
      height: 16px;
      left: 3px;
      top: 3px;
      border-radius: 50%;
      background: #f6f8ff;
      transition: transform 180ms ease;
    }
    .switch input:checked + .slider {
      background: linear-gradient(135deg, #5672ff, #9b6eff);
    }
    .switch input:checked + .slider::before { transform: translateX(18px); }

    .seg-group {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 8px;
    }
    .seg-btn {
      appearance: none;
      border: 1px solid rgba(154, 178, 255, 0.24);
      background: rgba(16, 19, 46, 0.65);
      color: var(--rs-muted);
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 11.5px;
      cursor: pointer;
      transition: all 160ms ease;
    }
    .seg-btn:hover { color: var(--rs-fg); border-color: rgba(186, 206, 255, 0.45); }
    .seg-btn.active {
      background: linear-gradient(135deg, rgba(84, 114, 255, 0.36), rgba(148, 102, 255, 0.32));
      border-color: rgba(232, 216, 184, 0.68);
      color: #fff;
      font-weight: 600;
    }

    .sub-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
      font-size: 11.5px;
      color: var(--rs-muted);
    }
    .btn {
      appearance: none;
      border: 1px solid var(--rs-border);
      background: rgba(104, 132, 255, 0.14);
      color: var(--rs-fg);
      padding: 5px 11px;
      border-radius: 8px;
      font-size: 12px;
      cursor: pointer;
    }
    .btn:hover { background: rgba(104, 132, 255, 0.24); }
    .btn.danger {
      color: #ff9ea2;
      background: rgba(240, 101, 106, 0.10);
      border-color: rgba(240, 101, 106, 0.38);
    }
    .btn.danger:hover { background: rgba(240, 101, 106, 0.20); }
    input[type="range"] {
      accent-color: #7c96ff;
      vertical-align: middle;
    }
    .notice {
      font-size: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(245, 185, 66, 0.12);
      border: 1px solid rgba(245, 185, 66, 0.32);
      color: #fde4a8;
    }
    .footer-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .toast {
      font-size: 12px;
      color: var(--rs-gold);
      min-height: 18px;
    }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="card">
      <div class="hero-banner">
        <img id="cafe-banner" class="cafe-bg" alt="Roselia Backstage" />
        <div class="hero-banner-overlay">
          <div class="brand">
            <img id="brand-logo" alt="Roselia" />
            <div>
              <h1>苍蓝蔷薇 · Agy Roselia</h1>
              <p>BAN G DREAM! GOTHIC STAGE THEME</p>
            </div>
          </div>
          <div class="pill" id="cdp-pill"><span class="dot" id="cdp-dot"></span><span id="cdp-text">检测连接中…</span></div>
        </div>
      </div>

      <div class="member-strip" id="member-strip"></div>

      <div class="stage-grid">
        <div class="stage-box">
          <button type="button" class="test-btn" id="btn-test-logo" title="点击试听 Roselia 哥特和弦并弹出贴纸">
            <img id="preview-logo" style="max-width:118px;max-height:54px;object-fit:contain" alt="Roselia Logo" />
          </button>
          <span class="lbl">点击试听和弦 / 贴纸</span>
        </div>
        <div class="stage-box">
          <button type="button" class="test-btn" id="btn-test-pet" title="点击试听摸猫音效">
            <img id="preview-pet" style="width:66px;height:66px;object-fit:contain" alt="Yukina Cat GIF" />
          </button>
          <span class="lbl">可动友希那抱猫 GIF</span>
        </div>
        <div class="stage-box">
          <img id="preview-hero" style="width:64px;height:66px;object-fit:contain" alt="Stage Hero" />
          <span class="lbl">当前舞台立绘预览</span>
        </div>
      </div>
    </section>

    <div class="notice" id="cdp-notice" hidden></div>

    <section class="card">
      <div class="sec-title">✦ 核心视觉与舞台</div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">启用 Roselia 主题（总开关）</div>
          <div class="row-desc">关闭后立即完整还原 Antigravity 原生界面，零残留。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-enabled" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">哥特丝绒蓝玫瑰舞台 &amp; 磨砂质感 UI</div>
          <div class="row-desc">深夜皇家蓝丝绒底图、旋转哥特玫瑰花窗、阅读柔光幕与蓝宝石磨砂玻璃输入框。</div>
          <div class="sub-controls">
            <span>舞台氛围浓度</span>
            <input type="range" id="rng-intensity" min="35" max="100" step="1" />
            <span id="lbl-intensity">92%</span>
          </div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-stage" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">飘落苍蓝玫瑰花瓣与音符</div>
          <div class="row-desc">在左右边缘缓缓飘落半透明蓝玫瑰花瓣与 ♪ 音符，避开正文阅读区。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-petals" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">右下角舞台主立绘 &amp; 玫瑰彩窗光环</div>
          <div class="row-desc">全员 4× 动漫超分精绘 + Q版可选，亦可在画面左侧五人徽章栏一键切人！</div>
          <div class="seg-group" id="seg-hero">
            <button type="button" class="seg-btn" data-val="yukina-live">🌟 友希那·舞台精绘</button>
            <button type="button" class="seg-btn" data-val="yukina-rock">🖤 友希那·暗夜摇滚</button>
            <button type="button" class="seg-btn" data-val="sayo">🎸 纱夜·紫藤蔷薇</button>
            <button type="button" class="seg-btn" data-val="lisa">🌹 莉莎·薰衣草哥特</button>
            <button type="button" class="seg-btn" data-val="ako">🥁 亚子·暗夜羽帽</button>
            <button type="button" class="seg-btn" data-val="rinko">🎹 燐子·蔷薇礼服</button>
            <button type="button" class="seg-btn" data-val="stage">🎤 Q版友希那(头顶猫)</button>
            <button type="button" class="seg-btn" data-val="rose">🧡 Q版友希那(抱橘猫)</button>
          </div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-hero" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">左下角常驻角色角落（与右下角对称呼应）</div>
          <div class="row-desc">常驻展示 Roselia 全员猫猫乐队或 Q 版友希那，点击可触发成员贴纸互动。</div>
          <div class="seg-group" id="seg-left-comp">
            <button type="button" class="seg-btn" data-val="band">🎸 全员猫猫乐队</button>
            <button type="button" class="seg-btn" data-val="rose">🌹 Q版友希那(抱橘猫)</button>
            <button type="button" class="seg-btn" data-val="stage">🎤 Q版友希那(头顶猫)</button>
          </div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-left-comp" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">左侧五人成员快捷切人徽章栏</div>
          <div class="row-desc">左上侧边镶嵌 Roselia 五人宝石头像，点谁即刻切谁登台主唱位并弹出专属贴纸。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-member-dock" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">左侧「家庭餐厅」后台通行证挂卡</div>
          <div class="row-desc">宽屏时左侧悬挂高质感 Roselia Backstage Pass，点击可放大欣赏剧照。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-pass" /><span class="slider"></span></label>
      </div>
    </section>

    <section class="card">
      <div class="sec-title">✦ 可爱动图挂件 &amp; 互动彩蛋</div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">可动友希那抱猫 GIF 挂件</div>
          <div class="row-desc">超分精修自然眨眼 + 摇晃撸猫 + 飘浮爱心动图，左键可摸头互动。</div>
          <div class="seg-group" id="seg-gif-pos">
            <button type="button" class="seg-btn" data-val="composer">💬 趴在输入框顶边</button>
            <button type="button" class="seg-btn" data-val="bottom-left">🌙 左下角舞台常驻</button>
          </div>
          <div class="sub-controls">
            <span>挂件尺寸</span>
            <input type="range" id="rng-gif-size" min="60" max="136" step="2" />
            <span id="lbl-gif-size">88px</span>
          </div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-gif" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">新建会话页 Roselia 丝绒蓝金徽标</div>
          <div class="row-desc">无损替换空白新会话页官方 Logo，左键演奏和弦并弹出随机成员官方贴纸。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-logo" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">点击互动音效</div>
          <div class="row-desc">内置 Roselia Em9 哥特钢琴和弦与摸猫八音盒音效，亦支持上传自定义 MP3/WAV。</div>
          <div class="sub-controls">
            <span>音量</span>
            <input type="range" id="rng-vol" min="0" max="100" step="1" />
            <span id="lbl-vol">72%</span>
            <button type="button" class="btn" id="btn-upload-audio">上传音效</button>
            <button type="button" class="btn" id="btn-reset-audio" hidden>恢复内置和弦</button>
            <input type="file" id="file-audio" accept="audio/*" hidden />
          </div>
          <div class="row-desc" id="audio-meta"></div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-sound" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">侧边栏思考动画替换</div>
          <div class="row-desc">将会话列表与子代理运行时的四点加载标志替换为 Roselia 动态图标。</div>
          <div class="seg-group" id="seg-think">
            <button type="button" class="seg-btn" data-val="gif">🐱 友希那抱猫动图</button>
            <button type="button" class="seg-btn" data-val="rose">🌹 旋转蓝玫瑰徽章</button>
            <button type="button" class="seg-btn" data-val="members">✨ 五人成员头像</button>
          </div>
          <div class="sub-controls">
            <span>图标尺寸</span>
            <input type="range" id="rng-think-size" min="16" max="32" step="1" />
            <span id="lbl-think-size">24px</span>
          </div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-think" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">原生设置页右下角全员乐队装饰</div>
          <div class="row-desc">打开 Antigravity 原生设置页时，在右下角展示超分全员猫猫乐队涂鸦。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-settings-corner" /><span class="slider"></span></label>
      </div>
    </section>

    <section class="card">
      <div class="footer-actions">
        <div class="toast" id="toast">已就绪 · 所有改动实时同步</div>
        <button type="button" class="btn danger" id="btn-reset-all">一键关闭并恢复原版</button>
      </div>
    </section>
  </div>

  <script>
    (function () {
      const $ = id => document.getElementById(id);
      const token = new URLSearchParams(location.search).get('token') || '';
      const authUrl = path => token ? (path + (path.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(token)) : path;
      const headers = json => {
        const h = {};
        if (token) h['x-sidecar-token'] = token;
        if (json) h['Content-Type'] = 'application/json';
        return h;
      };

      let state = null;
      const setToast = msg => { $('toast').textContent = msg; };

      const MEMBERS = [
        { name: '友希那', key: 0, color: '#b184ff' },
        { name: '纱夜', key: 1, color: '#48dce8' },
        { name: '莉莎', key: 2, color: '#f26a5a' },
        { name: '亚子', key: 3, color: '#f25cb8' },
        { name: '燐子', key: 4, color: '#e6ecff' }
      ];

      function renderMembers(icons) {
        const host = $('member-strip');
        if (host.childElementCount > 0 || !Array.isArray(icons) || icons.length === 0) return;
        for (const m of MEMBERS) {
          const div = document.createElement('div');
          div.className = 'member-chip';
          div.style.borderColor = m.color + '44';
          const img = document.createElement('img');
          img.src = icons[m.key] || '';
          img.alt = m.name;
          const sp = document.createElement('span');
          sp.textContent = m.name;
          div.appendChild(img);
          div.appendChild(sp);
          host.appendChild(div);
        }
      }

      function setSegActive(groupId, val) {
        const grp = $(groupId);
        if (!grp) return;
        for (const b of grp.querySelectorAll('.seg-btn')) {
          b.classList.toggle('active', b.getAttribute('data-val') === val);
        }
      }

      function renderStatus(data) {
        state = data;
        const s = data.settings || {};
        const u = data.assetUrls || {};
        const cdp = data.cdp || {};

        if (u.cafeScene && !$('cafe-banner').getAttribute('src')) $('cafe-banner').src = u.cafeScene;
        if (u.pluginLogo && !$('brand-logo').getAttribute('src')) $('brand-logo').src = u.pluginLogo;
        if (u.roseliaLogo && !$('preview-logo').getAttribute('src')) $('preview-logo').src = u.roseliaLogo;
        if (u.yukinaPetGif && !$('preview-pet').getAttribute('src')) $('preview-pet').src = u.yukinaPetGif;
        if (u.activeHero && $('preview-hero').getAttribute('src') !== u.activeHero) {
          $('preview-hero').src = u.activeHero;
        }
        renderMembers(u.memberIcons);

        $('sw-enabled').checked = Boolean(s.enabled);
        $('sw-stage').checked = Boolean(s.enableStageTheme);
        $('sw-petals').checked = Boolean(s.enablePetals);
        $('sw-hero').checked = Boolean(s.enableHeroMascot);
        $('sw-left-comp').checked = Boolean(s.enableLeftCompanion);
        $('sw-member-dock').checked = Boolean(s.enableMemberDock);
        $('sw-pass').checked = Boolean(s.enableBackstagePass);
        $('sw-gif').checked = Boolean(s.enableYukinaGif);
        $('sw-logo').checked = Boolean(s.replaceNewChatLogo);
        $('sw-sound').checked = Boolean(s.enableClickSound);
        $('sw-think').checked = Boolean(s.replaceThinkingIndicator);
        $('sw-settings-corner').checked = Boolean(s.enableSettingsCorner);

        const inten = Math.round((s.stageIntensity ?? 0.92) * 100);
        $('rng-intensity').value = String(inten);
        $('lbl-intensity').textContent = inten + '%';

        const gsz = s.gifSize ?? 88;
        $('rng-gif-size').value = String(gsz);
        $('lbl-gif-size').textContent = gsz + 'px';

        const vol = Math.round((s.soundVolume ?? 0.72) * 100);
        $('rng-vol').value = String(vol);
        $('lbl-vol').textContent = vol + '%';

        const tsz = s.thinkingIconSize ?? 24;
        $('rng-think-size').value = String(tsz);
        $('lbl-think-size').textContent = tsz + 'px';

        setSegActive('seg-hero', s.heroStyle || 'yukina-live');
        setSegActive('seg-left-comp', s.leftCompanionStyle || 'band');
        setSegActive('seg-gif-pos', s.gifPlacement || 'composer');
        setSegActive('seg-think', s.thinkingStyle || 'gif');

        $('btn-reset-audio').hidden = !data.audio?.isCustom;
        $('audio-meta').textContent = '当前音效：' + (data.audio?.fileName || '内置 Roselia 和弦');

        const connected = Number(cdp.connectedWindows || 0);
        const ok = Boolean(cdp.debugPortFound && connected > 0);
        $('cdp-dot').classList.toggle('ok', ok);
        $('cdp-text').textContent = ok
          ? ('已接入 ' + connected + ' 个窗口')
          : (cdp.debugPortFound ? '已发现调试端口，等待窗口' : '未检测到调试端口');
        const notice = $('cdp-notice');
        if (!ok && cdp.lastError) {
          notice.hidden = false;
          notice.textContent = cdp.lastError;
        } else {
          notice.hidden = true;
        }
      }

      async function patchSettings(patch, toastMsg) {
        try {
          const res = await fetch(authUrl('/api/settings'), {
            method: 'POST',
            headers: headers(true),
            body: JSON.stringify(patch)
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || '更新失败');
          renderStatus(data);
          if (toastMsg) setToast(toastMsg);
        } catch (err) {
          setToast('保存失败：' + (err.message || '未知错误'));
        }
      }

      async function loadStatus() {
        try {
          const res = await fetch(authUrl('/api/status'), { headers: headers(false) });
          if (res.ok) renderStatus(await res.json());
        } catch {}
      }

      const bindSwitch = (id, key, label) => {
        $(id).addEventListener('change', e => patchSettings({ [key]: e.target.checked }, '已更新「' + label + '」'));
      };
      bindSwitch('sw-enabled', 'enabled', '总开关');
      bindSwitch('sw-stage', 'enableStageTheme', '哥特蓝玫瑰舞台');
      bindSwitch('sw-petals', 'enablePetals', '花瓣与音符');
      bindSwitch('sw-hero', 'enableHeroMascot', '右下角舞台立绘');
      bindSwitch('sw-left-comp', 'enableLeftCompanion', '左下角角色角落');
      bindSwitch('sw-member-dock', 'enableMemberDock', '五人成员快捷切人栏');
      bindSwitch('sw-pass', 'enableBackstagePass', '后台通行证');
      bindSwitch('sw-gif', 'enableYukinaGif', '抱猫动图挂件');
      bindSwitch('sw-logo', 'replaceNewChatLogo', '新会话徽标');
      bindSwitch('sw-sound', 'enableClickSound', '点击音效');
      bindSwitch('sw-think', 'replaceThinkingIndicator', '思考动画');
      bindSwitch('sw-settings-corner', 'enableSettingsCorner', '设置页装饰');

      const bindSeg = (groupId, key, label) => {
        $(groupId).addEventListener('click', e => {
          const btn = e.target.closest('.seg-btn');
          if (!btn) return;
          const val = btn.getAttribute('data-val');
          patchSettings({ [key]: val }, '已切换' + label);
        });
      };
      bindSeg('seg-hero', 'heroStyle', '舞台主立绘');
      bindSeg('seg-left-comp', 'leftCompanionStyle', '左下角常驻角色');
      bindSeg('seg-gif-pos', 'gifPlacement', '抱猫动图位置');
      bindSeg('seg-think', 'thinkingStyle', '思考动画样式');

      $('rng-intensity').addEventListener('input', e => { $('lbl-intensity').textContent = e.target.value + '%'; });
      $('rng-intensity').addEventListener('change', e => patchSettings({ stageIntensity: Number(e.target.value) / 100 }, '已调整舞台氛围浓度'));

      $('rng-gif-size').addEventListener('input', e => { $('lbl-gif-size').textContent = e.target.value + 'px'; });
      $('rng-gif-size').addEventListener('change', e => patchSettings({ gifSize: Number(e.target.value) }, '已调整抱猫动图尺寸'));

      $('rng-vol').addEventListener('input', e => { $('lbl-vol').textContent = e.target.value + '%'; });
      $('rng-vol').addEventListener('change', e => patchSettings({ soundVolume: Number(e.target.value) / 100 }, '已调整音效音量'));

      $('rng-think-size').addEventListener('input', e => { $('lbl-think-size').textContent = e.target.value + 'px'; });
      $('rng-think-size').addEventListener('change', e => patchSettings({ thinkingIconSize: Number(e.target.value) }, '已调整思考图标尺寸'));

      $('btn-test-logo').addEventListener('click', async () => {
        await fetch(authUrl('/api/preview'), { method: 'POST', headers: headers(true), body: JSON.stringify({ kind: 'stage' }) });
        setToast('✦ 已在主窗口触发 Roselia 哥特和弦与随机成员贴纸');
      });
      $('btn-test-pet').addEventListener('click', async () => {
        await fetch(authUrl('/api/preview'), { method: 'POST', headers: headers(true), body: JSON.stringify({ kind: 'pet' }) });
        setToast('♪ にゃん……已触发八音盒摸猫音效');
      });

      $('btn-upload-audio').addEventListener('click', () => $('file-audio').click());
      $('file-audio').addEventListener('change', async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { setToast('音频不能超过 2 MB'); return; }
        setToast('正在上传自定义音效…');
        const bytes = new Uint8Array(await file.arrayBuffer());
        let bin = '';
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        try {
          const res = await fetch(authUrl('/api/audio'), {
            method: 'POST',
            headers: headers(true),
            body: JSON.stringify({ fileName: file.name, base64: btoa(bin) })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || '上传失败');
          renderStatus(data);
          setToast('已切换为自定义音效：' + file.name);
        } catch (err) {
          setToast('上传失败：' + (err.message || '未知错误'));
        }
        e.target.value = '';
      });

      $('btn-reset-audio').addEventListener('click', async () => {
        const res = await fetch(authUrl('/api/audio'), { method: 'DELETE', headers: headers(false) });
        if (res.ok) {
          renderStatus(await res.json());
          setToast('已恢复内置 Roselia 哥特和弦');
        }
      });

      $('btn-reset-all').addEventListener('click', async () => {
        const res = await fetch(authUrl('/api/reset-all'), { method: 'POST', headers: headers(false) });
        if (res.ok) {
          renderStatus(await res.json());
          setToast('已一键关闭所有修改并恢复原版界面');
        }
      });

      void loadStatus();
      setInterval(loadStatus, 4500);
    })();
  </script>
</body>
</html>`;
}

const ASSET_MIME = {
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

export function createSidecarRequestHandler({
  port = 0,
  token = '',
  assetsDir = '',
  getStatusPayload,
  onPatchSettings,
  onUploadAudio,
  onClearAudio,
  onPreview,
  onResetAll,
  env = process.env
} = {}) {
  const preloadJs = findPreloadJs(env);
  const cleanToken = typeof token === 'string' ? token.trim() : '';

  const authorized = (req, url) => {
    if (url.pathname === '/preload.js' || url.pathname.startsWith('/assets/')) return true;
    if (!cleanToken) return false;
    const rawHeader = req.headers?.['x-sidecar-token'];
    const provided = String((Array.isArray(rawHeader) ? rawHeader[0] : rawHeader) || url.searchParams.get('token') || '');
    const a = Buffer.from(provided, 'utf8');
    const b = Buffer.from(cleanToken, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  };

  const sendJson = (res, statusCode, obj) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(obj));
  };

  return async (req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port || 80}`);
    if (req.method === 'GET' && url.pathname === '/preload.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end(preloadJs);
      return;
    }
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(renderPanelHtml());
      return;
    }
    if (req.method === 'GET' && url.pathname.startsWith('/assets/') && assetsDir) {
      const name = url.pathname.slice('/assets/'.length);
      if (/^[a-zA-Z0-9._-]+$/.test(name)) {
        const fp = join(assetsDir, name);
        if (existsSync(fp)) {
          const ext = name.slice(name.lastIndexOf('.')).toLowerCase();
          res.writeHead(200, {
            'Content-Type': ASSET_MIME[ext] || 'application/octet-stream',
            'Cache-Control': 'public, max-age=3600'
          });
          res.end(readFileSync(fp));
          return;
        }
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    if (!authorized(req, url)) {
      sendJson(res, 401, { error: 'unauthorized' });
      return;
    }

    try {
      if (req.method === 'GET' && url.pathname === '/api/status') {
        sendJson(res, 200, await getStatusPayload());
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/settings') {
        sendJson(res, 200, await onPatchSettings(await readJsonBody(req)));
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/audio') {
        sendJson(res, 200, await onUploadAudio(await readJsonBody(req)));
        return;
      }
      if (req.method === 'DELETE' && url.pathname === '/api/audio') {
        sendJson(res, 200, await onClearAudio());
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/preview') {
        const body = await readJsonBody(req);
        sendJson(res, 200, await onPreview(body?.kind || 'stage'));
        return;
      }
      if (req.method === 'POST' && url.pathname === '/api/reset-all') {
        sendJson(res, 200, await onResetAll());
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
    } catch (err) {
      sendJson(res, 500, { error: err?.message || '服务器内部错误' });
    }
  };
}

export function startSidecarWebUi({
  port = Number(process.env.ANTIGRAVITY_SIDECAR_WEB_PORT || 0),
  token = process.env.ANTIGRAVITY_SIDECAR_UI_TOKEN || '',
  assetsDir = '',
  getStatusPayload,
  onPatchSettings,
  onUploadAudio,
  onClearAudio,
  onPreview,
  onResetAll,
  env = process.env
} = {}) {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return Promise.resolve({ port: 0, close: async () => {} });
  }
  const handler = createSidecarRequestHandler({
    port, token, assetsDir, getStatusPayload, onPatchSettings, onUploadAudio, onClearAudio, onPreview, onResetAll, env
  });
  const server = createServer(handler);
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        port: typeof addr === 'object' && addr ? addr.port : port,
        close: () => new Promise(done => server.close(() => done()))
      });
    });
  });
}

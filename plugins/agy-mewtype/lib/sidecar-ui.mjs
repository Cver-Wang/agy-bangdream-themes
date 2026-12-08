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

function readJsonBody(req, maxBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', chunk => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('请求体过大（上限 5 MB）'));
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
  <title>梦限大霓虹 · Agy Mewtype</title>
  <script src="/preload.js"></script>
  <style>
    :root {
      color-scheme: dark;
      --mt-bg: #0c0a20;
      --mt-fg: #f4f7ff;
      --mt-muted: #b8c6e8;
      --mt-card: rgba(20, 16, 46, 0.86);
      --mt-border: rgba(82, 214, 255, 0.28);
      --mt-cyan: #32d8ff;
      --mt-pink: #ff5d94;
      --mt-lemon: #ffe655;
      --mt-ok: #34d399;
      --mt-warn: #f5b942;
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    body {
      margin: 0;
      padding: 14px 14px 48px;
      background:
        radial-gradient(ellipse at 12% 4%, rgba(50, 216, 255, 0.22), transparent 52%),
        radial-gradient(ellipse at 92% 16%, rgba(255, 93, 148, 0.22), transparent 50%),
        linear-gradient(180deg, #0b091e 0%, #151034 100%);
      color: var(--mt-fg);
      font: 13px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      min-height: 100vh;
    }
    .wrap {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-width: 580px;
      margin: 0 auto;
    }
    .card {
      background: var(--mt-card);
      border: 1px solid var(--mt-border);
      border-radius: 14px;
      padding: 14px;
      backdrop-filter: blur(14px);
      box-shadow: 0 10px 28px rgba(4, 4, 18, 0.52), inset 0 1px 0 rgba(50, 216, 255, 0.16);
    }
    .hero-banner {
      position: relative;
      border-radius: 10px;
      overflow: hidden;
      border: 1px solid rgba(50, 216, 255, 0.34);
      margin-bottom: 12px;
      background: #120d2e;
    }
    .hero-banner img.stage-bg {
      display: block;
      width: 100%;
      height: 120px;
      object-fit: cover;
      object-position: center 24%;
      filter: brightness(0.64) saturate(1.10);
    }
    .hero-banner-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(12, 10, 32, 0.18) 0%, rgba(12, 10, 32, 0.92) 100%);
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      padding: 10px 12px;
      gap: 10px;
    }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand img {
      width: 40px;
      height: 40px;
      object-fit: contain;
      filter: drop-shadow(0 2px 10px rgba(50, 216, 255, 0.55));
    }
    .brand h1 { margin: 0; font-size: 15px; font-weight: 650; letter-spacing: 0.02em; color: #f6fbff; }
    .brand p { margin: 1px 0 0; font-size: 11px; color: var(--mt-cyan); letter-spacing: 0.08em; }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(14, 12, 38, 0.88);
      border: 1px solid var(--mt-border);
      white-space: nowrap;
      color: var(--mt-fg);
    }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--mt-warn); }
    .dot.ok { background: var(--mt-ok); box-shadow: 0 0 8px rgba(52, 211, 153, 0.65); }

    .member-strip {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 6px;
      margin-bottom: 12px;
    }
    .member-chip {
      appearance: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      padding: 5px 6px;
      border-radius: 999px;
      background: rgba(16, 14, 42, 0.72);
      border: 1px solid rgba(82, 214, 255, 0.24);
      font-size: 10.5px;
      color: #eef6ff;
      cursor: pointer;
      transition: transform 150ms ease, background 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
    }
    .member-chip:hover { transform: translateY(-1px); background: rgba(50, 216, 255, 0.20); }
    .member-chip.active {
      background: linear-gradient(135deg, rgba(50, 216, 255, 0.34), rgba(255, 93, 148, 0.36));
      border-color: rgba(255, 230, 85, 0.88) !important;
      box-shadow: 0 0 12px rgba(50, 216, 255, 0.34);
      font-weight: 600;
    }
    .member-chip img { width: 18px; height: 18px; border-radius: 50%; object-fit: cover; }

    .stage-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
    .stage-box {
      border: 1px dashed rgba(82, 214, 255, 0.34);
      border-radius: 11px;
      padding: 8px 8px 7px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 98px;
      text-align: center;
      background: rgba(12, 10, 32, 0.62);
    }
    .stage-box span.lbl { font-size: 10.5px; color: var(--mt-muted); }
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

    .visual-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px; }
    .vis-card {
      appearance: none;
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      padding: 7px 6px 6px;
      border-radius: 11px;
      border: 1px solid rgba(82, 214, 255, 0.24);
      background: rgba(14, 12, 38, 0.72);
      color: var(--mt-muted);
      cursor: pointer;
      text-align: center;
      transition: transform 160ms ease, border-color 160ms ease, background 160ms ease, box-shadow 160ms ease;
      overflow: hidden;
    }
    .vis-card:hover {
      transform: translateY(-2px);
      border-color: rgba(50, 216, 255, 0.68);
      color: var(--mt-fg);
      background: rgba(24, 18, 58, 0.84);
    }
    .vis-card.active {
      background: linear-gradient(150deg, rgba(50, 216, 255, 0.28), rgba(255, 93, 148, 0.28));
      border-color: rgba(255, 230, 85, 0.90);
      box-shadow: 0 0 16px rgba(50, 216, 255, 0.30), inset 0 1px 0 rgba(255, 240, 180, 0.30);
      color: #fff;
    }
    .vis-card.active::after {
      content: "∞";
      position: absolute;
      top: 3px;
      right: 6px;
      font-size: 13px;
      font-weight: 700;
      color: var(--mt-lemon);
      text-shadow: 0 0 8px rgba(50, 216, 255, 0.8);
    }
    .vis-thumb {
      width: 100%;
      height: 68px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      background: radial-gradient(circle at 50% 60%, rgba(50, 216, 255, 0.14), rgba(10, 8, 28, 0.48));
      overflow: hidden;
    }
    .vis-thumb.tall { height: 86px; }
    .vis-thumb img {
      max-width: 96%;
      max-height: 96%;
      object-fit: contain;
      filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.45));
    }
    .vis-name { font-size: 11px; font-weight: 600; line-height: 1.25; color: #f6fbff; }
    .vis-sub { font-size: 10px; line-height: 1.2; color: var(--mt-muted); }
    .vis-card.active .vis-sub { color: var(--mt-lemon); }

    .sec-title {
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--mt-cyan);
      margin: 0 0 10px;
    }
    .row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
      padding: 11px 0;
      border-bottom: 1px solid rgba(82, 214, 255, 0.14);
    }
    .row:last-child { border-bottom: none; padding-bottom: 0; }
    .row:first-of-type { padding-top: 0; }
    .row-info { flex: 1; min-width: 0; }
    .row-title { font-weight: 600; font-size: 13px; color: #f6fbff; }
    .row-desc { font-size: 11.5px; color: var(--mt-muted); margin-top: 2px; }

    .switch { position: relative; display: inline-block; width: 40px; height: 22px; flex-shrink: 0; margin-top: 2px; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider {
      position: absolute;
      inset: 0;
      cursor: pointer;
      background: rgba(82, 214, 255, 0.22);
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
      background: #f6fbff;
      transition: transform 180ms ease;
    }
    .switch input:checked + .slider { background: linear-gradient(135deg, #32d8ff, #ff5d94); }
    .switch input:checked + .slider::before { transform: translateX(18px); }

    .seg-group { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .seg-btn {
      appearance: none;
      border: 1px solid rgba(82, 214, 255, 0.26);
      background: rgba(16, 14, 42, 0.76);
      color: var(--mt-muted);
      padding: 4px 10px;
      border-radius: 8px;
      font-size: 11.5px;
      cursor: pointer;
      transition: all 160ms ease;
    }
    .seg-btn:hover { color: var(--mt-fg); border-color: rgba(50, 216, 255, 0.60); }
    .seg-btn.active {
      background: linear-gradient(135deg, rgba(50, 216, 255, 0.34), rgba(255, 93, 148, 0.34));
      border-color: rgba(255, 230, 85, 0.80);
      color: #fff;
      font-weight: 600;
    }
    .sub-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-top: 9px;
      font-size: 11.5px;
      color: var(--mt-muted);
    }
    .btn {
      appearance: none;
      border: 1px solid var(--mt-border);
      background: rgba(50, 216, 255, 0.14);
      color: var(--mt-fg);
      padding: 5px 11px;
      border-radius: 8px;
      font-size: 12px;
      cursor: pointer;
    }
    .btn:hover { background: rgba(50, 216, 255, 0.26); }
    .btn.danger {
      color: #ffa6b2;
      background: rgba(255, 93, 148, 0.14);
      border-color: rgba(255, 93, 148, 0.42);
    }
    .btn.danger:hover { background: rgba(255, 93, 148, 0.26); }
    input[type="range"] { accent-color: #32d8ff; vertical-align: middle; }
    .notice {
      font-size: 12px;
      padding: 10px 12px;
      border-radius: 10px;
      background: rgba(245, 185, 66, 0.14);
      border: 1px solid rgba(245, 185, 66, 0.36);
      color: #ffe8b2;
    }
    .footer-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
    .toast { font-size: 12px; color: var(--mt-lemon); min-height: 18px; }
  </style>
</head>
<body>
  <div class="wrap">
    <section class="card">
      <div class="hero-banner">
        <img id="stage-banner" class="stage-bg" alt="Mugendai Mewtype Stage" />
        <div class="hero-banner-overlay">
          <div class="brand">
            <img id="brand-logo" alt="Mugendai Mewtype" />
            <div>
              <h1>梦限大霓虹 · Agy Mewtype</h1>
              <p>MUGENDAI MEWTYPE · ゆめ∞みた</p>
            </div>
          </div>
          <div class="pill" id="cdp-pill"><span class="dot" id="cdp-dot"></span><span id="cdp-text">检测连接中…</span></div>
        </div>
      </div>

      <div class="member-strip" id="member-strip"></div>

      <div class="stage-grid">
        <div class="stage-box">
          <button type="button" class="test-btn" id="btn-test-logo" title="点击试听梦限大赛博电音合成琶音并弹出贴纸">
            <img id="preview-logo" style="max-width:138px;max-height:54px;object-fit:contain" alt="Mewtype Logo" />
          </button>
          <span class="lbl">点击试听电音琶音 / 贴纸</span>
        </div>
        <div class="stage-box">
          <button type="button" class="test-btn" id="btn-test-pet" title="点击试听霓虹星光铃音">
            <img id="preview-pet" style="width:66px;height:66px;object-fit:contain" alt="Active Pet GIF" />
          </button>
          <span class="lbl" id="lbl-preview-pet">当前动态 GIF 挂件</span>
        </div>
        <div class="stage-box">
          <img id="preview-hero" style="width:68px;height:68px;object-fit:contain" alt="Stage Hero" />
          <span class="lbl">右下角舞台主立绘</span>
        </div>
        <div class="stage-box">
          <img id="preview-left" style="max-width:118px;height:66px;object-fit:contain" alt="Left Companion" />
          <span class="lbl">左下角常驻角色角落</span>
        </div>
      </div>
    </section>

    <div class="notice" id="cdp-notice" hidden></div>

    <section class="card">
      <div class="sec-title">∞ 可爱动图挂件画廊 &amp; 自定义 GIF</div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">全员可动 GIF 挂件（6 款内置 + 自定义上传）</div>
          <div class="row-desc">直接点选下方任意动态预览卡片立即生效，同步联动侧边栏思考动图与角色专属台词！</div>
          <div class="visual-grid" id="gallery-gif"></div>
          <div class="seg-group" id="seg-gif-pos">
            <button type="button" class="seg-btn" data-val="composer">💬 趴在输入框顶边</button>
            <button type="button" class="seg-btn" data-val="bottom-left">🌙 左下角舞台常驻</button>
          </div>
          <div class="sub-controls">
            <span>挂件尺寸</span>
            <input type="range" id="rng-gif-size" min="60" max="136" step="2" />
            <span id="lbl-gif-size">92px</span>
            <button type="button" class="btn" id="btn-upload-gif">上传本地 GIF / 动图</button>
            <button type="button" class="btn danger" id="btn-reset-gif" hidden>删除自定义动图</button>
            <input type="file" id="file-gif" accept="image/gif,image/webp,image/png" hidden />
          </div>
          <div class="row-desc" id="gif-meta"></div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-gif" /><span class="slider"></span></label>
      </div>
    </section>

    <section class="card">
      <div class="sec-title">∞ 赛博梦境舞台与全员立绘预览</div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">启用梦限大 Mewtype 主题（总开关）</div>
          <div class="row-desc">打开立即切换为霓虹青粉赛博梦境舞台（自动让位隐藏其他主题），关闭完整还原。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-enabled" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">赛博梦境丝绒舞台 &amp; 霓虹磨砂 UI</div>
          <div class="row-desc">深空霓虹青粉底图、旋转 ∞ 全息星轨雷达、阅读柔光幕与电光磨砂玻璃。</div>
          <div class="sub-controls">
            <span>舞台氛围浓度</span>
            <input type="range" id="rng-intensity" min="35" max="100" step="1" />
            <span id="lbl-intensity">94%</span>
          </div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-stage" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">飘落 ∞ 光符、霓虹像素星与音符</div>
          <div class="row-desc">在左右边缘缓缓飘落电光青/霓虹粉/柠黄 ∞ 符号、四角闪星与 ♪ ♫ 音符。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-petals" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">右下角舞台主立绘 &amp; 全息棱镜光环（6 款实图预览）</div>
          <div class="row-desc">全员 4× 动漫超分官方透明立绘，点击卡片即刻切换登台成员！</div>
          <div class="visual-grid" id="gallery-hero"></div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-hero" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">左下角常驻角色角落（6 款实图预览）</div>
          <div class="row-desc">支持梦限大五人乐队全员合集或五位成员各自贴纸造型，与右下角呼应。</div>
          <div class="visual-grid" id="gallery-left"></div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-left-comp" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">左侧五人成员快捷切人徽章栏</div>
          <div class="row-desc">聊天页左上侧边悬浮五人头像快切（打开 Settings 或弹窗时自动隐藏不遮挡）。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-member-dock" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">左侧「ゆめ∞みた」虚拟通行证挂卡</div>
          <div class="row-desc">宽屏时左侧悬挂梦限大官方主视觉霓虹纪念通行证。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-pass" /><span class="slider"></span></label>
      </div>
    </section>

    <section class="card">
      <div class="sec-title">∞ 互动彩蛋、思考动效与电音音效</div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">新建会话页「夢限大みゅーたいぷ」徽标</div>
          <div class="row-desc">无损替换空白新会话页官方 Logo，左键触发电音 Fmaj9 合成琶音与随机成员贴纸。</div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-logo" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">点击互动音效</div>
          <div class="row-desc">内置赛博梦境 Fmaj9 合成琶音与电音脉冲，亦支持上传自定义 MP3/WAV。</div>
          <div class="sub-controls">
            <span>音量</span>
            <input type="range" id="rng-vol" min="0" max="100" step="1" />
            <span id="lbl-vol">72%</span>
            <button type="button" class="btn" id="btn-upload-audio">上传音效</button>
            <button type="button" class="btn" id="btn-reset-audio" hidden>恢复内置电音</button>
            <input type="file" id="file-audio" accept="audio/*" hidden />
          </div>
          <div class="row-desc" id="audio-meta"></div>
        </div>
        <label class="switch"><input type="checkbox" id="sw-sound" /><span class="slider"></span></label>
      </div>

      <div class="row">
        <div class="row-info">
          <div class="row-title">侧边栏思考动画替换</div>
          <div class="row-desc">将会话列表与子代理运行时的四点加载标志替换为梦限大动态图标。</div>
          <div class="seg-group" id="seg-think">
            <button type="button" class="seg-btn" data-val="gif">📢 当前角色动图</button>
            <button type="button" class="seg-btn" data-val="emblem">∞ 旋转无限徽章</button>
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
          <div class="row-title">原生设置页右下角五人乐队装饰</div>
          <div class="row-desc">打开 Antigravity 原生设置页时，在右下角展示超分梦限大五人乐队。</div>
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
      const setToast = msg => { $('toast').textContent = msg; };

      const MEMBERS = [
        { name: '仲町霰', key: 0, hero: 'arale-live', gif: 'arale-megaphone', color: '#ffe655' },
        { name: '野乃花', key: 1, hero: 'nonoka', gif: 'nonoka-guitar', color: '#ffbbcc' },
        { name: '峰月律', key: 2, hero: 'ritsu', gif: 'ritsu-cyber', color: '#32d8ff' },
        { name: '藤都子', key: 3, hero: 'miyako', gif: 'miyako-keys', color: '#b484ff' },
        { name: '千石由乃', key: 4, hero: 'yuno', gif: 'yuno-dj', color: '#f25284' }
      ];

      const GIF_ITEMS = [
        { val: 'arale-megaphone', name: '仲町霰 · 扩音器', sub: '元气应援 LIVE' },
        { val: 'arale-spark', name: '仲町霰 · 双马尾', sub: 'ゆめ∞みた 闪耀' },
        { val: 'nonoka-guitar', name: '野乃花 · 吉他', sub: '樱粉主音吉他' },
        { val: 'ritsu-cyber', name: '峰月律 · 赛博', sub: '电光钴蓝音箱' },
        { val: 'miyako-keys', name: '藤都子 · 键盘', sub: 'Roland 幻想synth' },
        { val: 'yuno-dj', name: '千石由乃 · DJ', sub: '霓虹洋红打碟' }
      ];

      const HERO_ITEMS = [
        { val: 'arale-live', name: '仲町 あられ', sub: '虚拟舞台 LIVE' },
        { val: 'arale-anime', name: '仲町 あられ', sub: 'ゆめ∞みた 动画' },
        { val: 'nonoka', name: '宮永 ののか', sub: '草莓吉他 Gt.' },
        { val: 'ritsu', name: '峰月 律', sub: '赛博音箱 Gt.' },
        { val: 'miyako', name: '藤 都子', sub: '幻想键盘 Key.' },
        { val: 'yuno', name: '千石 ユノ', sub: '霓虹电音 DJ' }
      ];

      const LEFT_ITEMS = [
        { val: 'ensemble', name: '五人乐队', sub: '梦限大全员' },
        { val: 'arale', name: '仲町霰', sub: 'Vo. 扩音器' },
        { val: 'nonoka', name: '野乃花', sub: 'Lead Gt.' },
        { val: 'ritsu', name: '峰月律', sub: 'Rhythm Gt.' },
        { val: 'miyako', name: '藤都子', sub: 'Key. 合成器' },
        { val: 'yuno', name: '千石由乃', sub: 'DJ & Mp.' }
      ];

      let lastGifSig = '';
      let heroBuilt = false;
      let leftBuilt = false;

      function renderMembers(icons, activeHero) {
        const host = $('member-strip');
        if (host.childElementCount === 0 && Array.isArray(icons) && icons.length > 0) {
          for (const m of MEMBERS) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'member-chip';
            btn.setAttribute('data-hero', m.hero);
            btn.style.borderColor = m.color + '66';
            btn.title = '一键切换 ' + m.name + ' 登台（立绘 + 同款动图）';
            const img = document.createElement('img');
            img.src = icons[m.key] || '';
            img.alt = m.name;
            const sp = document.createElement('span');
            sp.textContent = m.name;
            btn.appendChild(img);
            btn.appendChild(sp);
            btn.addEventListener('click', () => {
              patchSettings({ heroStyle: m.hero, gifStyle: m.gif, enableHeroMascot: true, enablePetGif: true }, '∞ 已切换 ' + m.name + ' 主立绘与专属动图');
            });
            host.appendChild(btn);
          }
        }
        for (const chip of host.querySelectorAll('.member-chip')) {
          const h = chip.getAttribute('data-hero');
          const isAct = h === activeHero || (h === 'arale-live' && activeHero === 'arale-anime');
          chip.classList.toggle('active', isAct);
        }
      }

      function buildVisualGallery(hostId, items, urlMap, tall) {
        const host = $(hostId);
        host.innerHTML = '';
        for (const it of items) {
          const src = urlMap[it.val] || '';
          if (!src) continue;
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'vis-card';
          card.setAttribute('data-val', it.val);
          const thumb = document.createElement('div');
          thumb.className = 'vis-thumb' + (tall ? ' tall' : '');
          const img = document.createElement('img');
          img.src = src;
          img.alt = it.name;
          img.loading = 'lazy';
          thumb.appendChild(img);
          const nm = document.createElement('div');
          nm.className = 'vis-name';
          nm.textContent = it.name;
          const sb = document.createElement('div');
          sb.className = 'vis-sub';
          sb.textContent = it.sub;
          card.appendChild(thumb);
          card.appendChild(nm);
          card.appendChild(sb);
          host.appendChild(card);
        }
      }

      function setGalleryActive(hostId, val) {
        const host = $(hostId);
        if (!host) return;
        for (const c of host.querySelectorAll('.vis-card')) {
          c.classList.toggle('active', c.getAttribute('data-val') === val);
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
        const s = data.settings || {};
        const u = data.assetUrls || {};
        const cdp = data.cdp || {};
        const cg = data.customGif || {};

        if (u.stageScene && !$('stage-banner').getAttribute('src')) $('stage-banner').src = u.stageScene;
        if (u.pluginLogo && !$('brand-logo').getAttribute('src')) $('brand-logo').src = u.pluginLogo;
        if (u.mewtypeLogo && !$('preview-logo').getAttribute('src')) $('preview-logo').src = u.mewtypeLogo;
        if (u.petGif && $('preview-pet').getAttribute('src') !== u.petGif) $('preview-pet').src = u.petGif;
        if (u.activeHero && $('preview-hero').getAttribute('src') !== u.activeHero) $('preview-hero').src = u.activeHero;
        if (u.activeLeft && $('preview-left').getAttribute('src') !== u.activeLeft) $('preview-left').src = u.activeLeft;

        renderMembers(u.memberIcons, s.heroStyle || 'arale-live');

        const gifSig = (cg.isCustom ? cg.url : 'none') + ':' + Object.keys(u.gifPresets || {}).length;
        if (u.gifPresets && gifSig !== lastGifSig) {
          const gifItems = [...GIF_ITEMS];
          const gifMap = { ...u.gifPresets };
          if (cg.isCustom && cg.url) {
            gifItems.push({ val: 'custom', name: '自定义动图', sub: cg.fileName || '本地上传' });
            gifMap.custom = cg.url;
          }
          buildVisualGallery('gallery-gif', gifItems, gifMap, false);
          lastGifSig = gifSig;
        }
        if (u.heroPresets && !heroBuilt) {
          buildVisualGallery('gallery-hero', HERO_ITEMS, u.heroPresets, true);
          heroBuilt = true;
        }
        if (u.leftPresets && !leftBuilt) {
          buildVisualGallery('gallery-left', LEFT_ITEMS, u.leftPresets, false);
          leftBuilt = true;
        }

        const activeGifMeta = GIF_ITEMS.find(x => x.val === s.gifStyle);
        $('lbl-preview-pet').textContent = s.gifStyle === 'custom' && cg.isCustom
          ? '当前动图：自定义上传'
          : ('当前动图：' + (activeGifMeta ? activeGifMeta.name : '仲町霰 · 扩音器'));

        $('btn-reset-gif').hidden = !cg.isCustom;
        $('gif-meta').textContent = cg.isCustom
          ? ('已保存自定义动图：' + cg.fileName + '（点击上方「自定义动图」卡片可随时切换）')
          : '支持上传本地 .gif / .webp / .png（上限 3 MB）替换挂件与思考动图';

        $('sw-enabled').checked = Boolean(s.enabled);
        $('sw-stage').checked = Boolean(s.enableStageTheme);
        $('sw-petals').checked = Boolean(s.enablePetals);
        $('sw-hero').checked = Boolean(s.enableHeroMascot);
        $('sw-left-comp').checked = Boolean(s.enableLeftCompanion);
        $('sw-member-dock').checked = Boolean(s.enableMemberDock);
        $('sw-pass').checked = Boolean(s.enableBackstagePass);
        $('sw-gif').checked = Boolean(s.enablePetGif);
        $('sw-logo').checked = Boolean(s.replaceNewChatLogo);
        $('sw-sound').checked = Boolean(s.enableClickSound);
        $('sw-think').checked = Boolean(s.replaceThinkingIndicator);
        $('sw-settings-corner').checked = Boolean(s.enableSettingsCorner);

        const inten = Math.round((s.stageIntensity ?? 0.94) * 100);
        $('rng-intensity').value = String(inten);
        $('lbl-intensity').textContent = inten + '%';

        const gsz = s.gifSize ?? 92;
        $('rng-gif-size').value = String(gsz);
        $('lbl-gif-size').textContent = gsz + 'px';

        const vol = Math.round((s.soundVolume ?? 0.72) * 100);
        $('rng-vol').value = String(vol);
        $('lbl-vol').textContent = vol + '%';

        const tsz = s.thinkingIconSize ?? 24;
        $('rng-think-size').value = String(tsz);
        $('lbl-think-size').textContent = tsz + 'px';

        setGalleryActive('gallery-gif', s.gifStyle || 'arale-megaphone');
        setGalleryActive('gallery-hero', s.heroStyle || 'arale-live');
        setGalleryActive('gallery-left', s.leftCompanionStyle || 'ensemble');
        setSegActive('seg-gif-pos', s.gifPlacement || 'composer');
        setSegActive('seg-think', s.thinkingStyle || 'gif');

        $('btn-reset-audio').hidden = !data.audio?.isCustom;
        $('audio-meta').textContent = '当前音效：' + (data.audio?.fileName || '内置赛博电音琶音');

        const connected = Number(cdp.connectedWindows || 0);
        const ok = Boolean(cdp.debugPortFound && connected > 0);
        $('cdp-dot').classList.toggle('ok', ok);
        $('cdp-text').textContent = ok
          ? ('已接入 ' + connected + ' 个窗口')
          : (cdp.debugPortFound ? '已发现调试端口，等待窗口' : '未检测到调试端口');
        const notice = $('cdp-notice');
        if (cdp.lastError) {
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
      bindSwitch('sw-stage', 'enableStageTheme', '赛博梦境舞台');
      bindSwitch('sw-petals', 'enablePetals', '光符与音符');
      bindSwitch('sw-hero', 'enableHeroMascot', '右下角立绘');
      bindSwitch('sw-left-comp', 'enableLeftCompanion', '左下角角色角落');
      bindSwitch('sw-member-dock', 'enableMemberDock', '五人快捷切人栏');
      bindSwitch('sw-pass', 'enableBackstagePass', '虚拟通行证');
      bindSwitch('sw-gif', 'enablePetGif', '动态 GIF 挂件');
      bindSwitch('sw-logo', 'replaceNewChatLogo', '新会话徽标');
      bindSwitch('sw-sound', 'enableClickSound', '点击音效');
      bindSwitch('sw-think', 'replaceThinkingIndicator', '思考动画');
      bindSwitch('sw-settings-corner', 'enableSettingsCorner', '设置页装饰');

      const bindGallery = (hostId, key, label) => {
        $(hostId).addEventListener('click', e => {
          const card = e.target.closest('.vis-card');
          if (!card) return;
          patchSettings({ [key]: card.getAttribute('data-val') }, '已切换' + label);
        });
      };
      bindGallery('gallery-gif', 'gifStyle', '动态 GIF 挂件');
      bindGallery('gallery-hero', 'heroStyle', '舞台主立绘');
      bindGallery('gallery-left', 'leftCompanionStyle', '左下角角色');

      const bindSeg = (groupId, key, label) => {
        $(groupId).addEventListener('click', e => {
          const btn = e.target.closest('.seg-btn');
          if (!btn) return;
          patchSettings({ [key]: btn.getAttribute('data-val') }, '已切换' + label);
        });
      };
      bindSeg('seg-gif-pos', 'gifPlacement', '动图位置');
      bindSeg('seg-think', 'thinkingStyle', '思考动画样式');

      $('rng-intensity').addEventListener('input', e => { $('lbl-intensity').textContent = e.target.value + '%'; });
      $('rng-intensity').addEventListener('change', e => patchSettings({ stageIntensity: Number(e.target.value) / 100 }, '已调整舞台浓度'));

      $('rng-gif-size').addEventListener('input', e => { $('lbl-gif-size').textContent = e.target.value + 'px'; });
      $('rng-gif-size').addEventListener('change', e => patchSettings({ gifSize: Number(e.target.value) }, '已调整动图尺寸'));

      $('rng-vol').addEventListener('input', e => { $('lbl-vol').textContent = e.target.value + '%'; });
      $('rng-vol').addEventListener('change', e => patchSettings({ soundVolume: Number(e.target.value) / 100 }, '已调整音效音量'));

      $('rng-think-size').addEventListener('input', e => { $('lbl-think-size').textContent = e.target.value + 'px'; });
      $('rng-think-size').addEventListener('change', e => patchSettings({ thinkingIconSize: Number(e.target.value) }, '已调整思考图标尺寸'));

      $('btn-test-logo').addEventListener('click', async () => {
        await fetch(authUrl('/api/preview'), { method: 'POST', headers: headers(true), body: JSON.stringify({ kind: 'stage' }) });
        setToast('∞ 已在主窗口触发梦限大赛博电音合成琶音与随机成员贴纸');
      });
      $('btn-test-pet').addEventListener('click', async () => {
        await fetch(authUrl('/api/preview'), { method: 'POST', headers: headers(true), body: JSON.stringify({ kind: 'pet' }) });
        setToast('♪ ゆめ∞みた～已触发霓虹星光铃音');
      });

      function bytesToBase64(bytes) {
        let bin = '';
        const chunk = 0x8000;
        for (let i = 0; i < bytes.length; i += chunk) {
          bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
        }
        return btoa(bin);
      }

      $('btn-upload-gif').addEventListener('click', () => $('file-gif').click());
      $('file-gif').addEventListener('change', async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 3 * 1024 * 1024) { setToast('自定义动图不能超过 3 MB'); return; }
        setToast('正在上传自定义动图…');
        const bytes = new Uint8Array(await file.arrayBuffer());
        try {
          const res = await fetch(authUrl('/api/gif'), {
            method: 'POST',
            headers: headers(true),
            body: JSON.stringify({ fileName: file.name, base64: bytesToBase64(bytes) })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || '上传失败');
          renderStatus(data);
          setToast('∞ 已启用自定义动图：' + file.name);
        } catch (err) {
          setToast('上传失败：' + (err.message || '未知错误'));
        }
        e.target.value = '';
      });

      $('btn-reset-gif').addEventListener('click', async () => {
        const res = await fetch(authUrl('/api/gif'), { method: 'DELETE', headers: headers(false) });
        if (res.ok) {
          renderStatus(await res.json());
          setToast('已删除自定义动图');
        }
      });

      $('btn-upload-audio').addEventListener('click', () => $('file-audio').click());
      $('file-audio').addEventListener('change', async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) { setToast('音频不能超过 2 MB'); return; }
        setToast('正在上传自定义音效…');
        const bytes = new Uint8Array(await file.arrayBuffer());
        try {
          const res = await fetch(authUrl('/api/audio'), {
            method: 'POST',
            headers: headers(true),
            body: JSON.stringify({ fileName: file.name, base64: bytesToBase64(bytes) })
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
          setToast('已恢复内置赛博电音琶音');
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
  getCustomGif,
  onPatchSettings,
  onUploadGif,
  onClearGif,
  onUploadAudio,
  onClearAudio,
  onPreview,
  onResetAll,
  env = process.env
} = {}) {
  const preloadJs = findPreloadJs(env);
  const cleanToken = typeof token === 'string' ? token.trim() : '';

  const authorized = (req, url) => {
    if (url.pathname === '/preload.js' || url.pathname === '/custom-gif' || url.pathname.startsWith('/assets/')) return true;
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
    if (req.method === 'GET' && url.pathname === '/custom-gif' && typeof getCustomGif === 'function') {
      const cg = getCustomGif();
      if (cg && cg.isCustom && Buffer.isBuffer(cg.buffer)) {
        res.writeHead(200, { 'Content-Type': cg.mime || 'image/gif', 'Cache-Control': 'no-store' });
        res.end(cg.buffer);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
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
      if (req.method === 'POST' && url.pathname === '/api/gif') {
        sendJson(res, 200, await onUploadGif(await readJsonBody(req)));
        return;
      }
      if (req.method === 'DELETE' && url.pathname === '/api/gif') {
        sendJson(res, 200, await onClearGif());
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
  getCustomGif,
  onPatchSettings,
  onUploadGif,
  onClearGif,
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
    port, token, assetsDir, getStatusPayload, getCustomGif, onPatchSettings, onUploadGif, onClearGif, onUploadAudio, onClearAudio, onPreview, onResetAll, env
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

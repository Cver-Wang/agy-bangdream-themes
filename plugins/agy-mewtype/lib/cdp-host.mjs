import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { buildInjectedScript } from './injected-ui.js';

const BINDING_NAME = '__agyMewtypeHost';
const GLOBAL_NS = '__agyMewtype';

export function defaultUserDataCandidates(platform = process.platform, env = process.env, home = homedir()) {
  const list = [];
  if (env.AGY_MEWTYPE_USER_DATA_DIR) list.push(env.AGY_MEWTYPE_USER_DATA_DIR);
  if (platform === 'darwin') {
    list.push(join(home, 'Library', 'Application Support', 'Antigravity'));
  } else if (platform === 'win32') {
    const appData = env.APPDATA || join(home, 'AppData', 'Roaming');
    list.push(join(appData, 'Antigravity'));
  } else {
    const xdg = env.XDG_CONFIG_HOME || join(home, '.config');
    list.push(join(xdg, 'Antigravity'));
  }
  return list;
}

export function discoverDebugPort(candidates = defaultUserDataCandidates()) {
  for (const dir of candidates) {
    const portFile = join(dir, 'DevToolsActivePort');
    if (!existsSync(portFile)) continue;
    try {
      const lines = readFileSync(portFile, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const port = Number(lines[0]);
      if (Number.isInteger(port) && port > 0 && port < 65536) {
        return { port, portFile, userDataDir: dir };
      }
    } catch {}
  }
  return null;
}

export function isMainRendererTarget(target) {
  if (!target || target.type !== 'page' || !target.webSocketDebuggerUrl) return false;
  const url = String(target.url || '');
  if (/^devtools:\/\//i.test(url) || /^chrome-extension:\/\//i.test(url)) return false;
  if (url === 'about:blank' || !url) return false;
  if (/^https?:\/\/127\.0\.0\.1:\d+\/c\//i.test(url)) return true;
  if (/^file:\/\//i.test(url) && /antigravity|workbench/i.test(url)) return true;
  if (/antigravity/i.test(String(target.title || ''))) return true;
  return false;
}

function createCdpConnection(wsUrl, { onBindingCalled, onClosed }) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    let settled = false;
    const pending = new Map();

    const failPending = err => {
      for (const { reject: rej } of pending.values()) rej(err);
      pending.clear();
    };

    ws.addEventListener('open', () => {
      settled = true;
      resolve({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            if (ws.readyState !== WebSocket.OPEN) {
              rej(new Error('CDP WebSocket 已关闭'));
              return;
            }
            const id = nextId++;
            pending.set(id, { resolve: res, reject: rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          try { ws.close(); } catch {}
        }
      });
    });

    ws.addEventListener('message', ev => {
      let msg;
      try { msg = JSON.parse(String(ev.data)); } catch { return; }
      if (typeof msg.id === 'number') {
        const slot = pending.get(msg.id);
        if (!slot) return;
        pending.delete(msg.id);
        if (msg.error) slot.reject(new Error(msg.error.message || 'CDP error'));
        else slot.resolve(msg.result);
        return;
      }
      if (msg.method === 'Runtime.bindingCalled' && msg.params?.name === BINDING_NAME) {
        onBindingCalled?.(msg.params.payload);
      }
    });

    ws.addEventListener('error', () => {
      if (!settled) {
        settled = true;
        reject(new Error('无法连接到 Antigravity CDP 调试端点'));
      }
    });

    ws.addEventListener('close', () => {
      failPending(new Error('CDP 连接已断开'));
      onClosed?.();
    });
  });
}

export function startCdpHost({
  getPayload,
  onSettingsPatch,
  pollIntervalMs = 3200,
  candidates = defaultUserDataCandidates()
}) {
  let stopped = false;
  let timer = null;
  let polling = false;
  let lastPortInfo = null;
  let lastError = '';
  const sessions = new Map();

  async function evaluateScript(conn, expression) {
    const res = await conn.send('Runtime.evaluate', {
      expression,
      awaitPromise: false,
      returnByValue: true
    });
    if (res?.exceptionDetails) {
      const desc = res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Injected script error';
      throw new Error(desc);
    }
    return res;
  }

  async function injectIntoSession(session) {
    const payload = getPayload();
    await evaluateScript(session.conn, buildInjectedScript(payload));
  }

  async function pushConfigToSession(session) {
    const payload = getPayload();
    const expr = `(() => {
      const api = globalThis[${JSON.stringify(GLOBAL_NS)}];
      if (api && typeof api.applyConfig === 'function') {
        api.applyConfig(${JSON.stringify(payload)});
        return 'updated';
      }
      return 'missing';
    })()`;
    const res = await evaluateScript(session.conn, expr);
    if (res?.result?.value === 'missing') {
      await injectIntoSession(session);
    }
  }

  async function attachTarget(target) {
    if (stopped || sessions.has(target.id)) return;
    try {
      const conn = await createCdpConnection(target.webSocketDebuggerUrl, {
        onBindingCalled(raw) {
          try {
            const msg = JSON.parse(String(raw || '{}'));
            if (msg?.type === 'updateSettings' && msg.patch && typeof msg.patch === 'object') {
              void onSettingsPatch?.(msg.patch);
            }
          } catch {}
        },
        onClosed() { sessions.delete(target.id); }
      });

      if (stopped) { conn.close(); return; }

      const session = { id: target.id, url: target.url, title: target.title || '', conn };
      sessions.set(target.id, session);

      await conn.send('Runtime.enable');
      await conn.send('Runtime.addBinding', { name: BINDING_NAME });
      await injectIntoSession(session);
      lastError = '';
    } catch (err) {
      sessions.delete(target.id);
      lastError = err?.message || '注入窗口失败';
    }
  }

  async function pollOnce() {
    if (stopped || polling) return;
    polling = true;
    try {
      const portInfo = discoverDebugPort(candidates);
      lastPortInfo = portInfo;
      if (!portInfo) {
        lastError = '未找到 Antigravity 调试端口（DevToolsActivePort）。';
        return;
      }
      const res = await fetch(`http://127.0.0.1:${portInfo.port}/json/list`, {
        signal: AbortSignal.timeout(2500)
      });
      if (!res.ok) throw new Error(`CDP 目标列表返回 HTTP ${res.status}`);
      const targets = await res.json();
      const matched = Array.isArray(targets) ? targets.filter(isMainRendererTarget) : [];
      const activeIds = new Set(matched.map(t => t.id));

      for (const [id, session] of sessions.entries()) {
        if (!activeIds.has(id)) {
          session.conn.close();
          sessions.delete(id);
        }
      }
      for (const target of matched) {
        if (!sessions.has(target.id)) await attachTarget(target);
      }
      if (sessions.size > 0) lastError = '';
    } catch (err) {
      lastError = err?.message || '连接调试端口失败';
    } finally {
      polling = false;
    }
  }

  void pollOnce();
  timer = setInterval(() => { void pollOnce(); }, pollIntervalMs);

  return {
    async pushConfig() {
      if (sessions.size === 0) await pollOnce();
      await Promise.allSettled([...sessions.values()].map(s => pushConfigToSession(s)));
    },
    async triggerPreview(kind = 'stage') {
      if (sessions.size === 0) await pollOnce();
      const expr = `(() => { globalThis[${JSON.stringify(GLOBAL_NS)}]?.triggerPreview?.(${JSON.stringify(kind)}); })()`;
      await Promise.allSettled([...sessions.values()].map(s => evaluateScript(s.conn, expr)));
    },
    getStatus() {
      return {
        debugPortFound: Boolean(lastPortInfo),
        port: lastPortInfo?.port || 0,
        connectedWindows: sessions.size,
        lastError
      };
    },
    async stop() {
      stopped = true;
      if (timer) { clearInterval(timer); timer = null; }
      const disposeExpr = `(() => { globalThis[${JSON.stringify(GLOBAL_NS)}]?.dispose?.(); })()`;
      await Promise.allSettled([...sessions.values()].map(async s => {
        try { await evaluateScript(s.conn, disposeExpr); } catch {}
        s.conn.close();
      }));
      sessions.clear();
    }
  };
}

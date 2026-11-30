// Undersong's Windows wrap of live/ (ELECTRON_DESKTOP_PLAYBOOK; ALTARCATION's wrap, carried over). No second game tree.
// live/ is served on the privileged undersong:// scheme, never file:// (fetch() refuses file://, and the ES modules,
// the importmap, the JSON data and the Wasm all arrive by fetch). The exe plays the Opus twins; itch plays the Ogg ones
// (MUSIC_CONVERSION_PLAYBOOK §polyitch -opus): the page sees window.undersongDesktop and asks for .opus.
// --us-smoke: muted, throwaway profile, boots the packaged page, checks the bridge and one Opus, exits 0 or 1.
const { app, BrowserWindow, Menu, protocol, session, shell, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

const smoke = process.argv.includes('--us-smoke');
if (smoke) {
  // an agent run is not a player: its profile is thrown away, never the player's (ELECTRON_DESKTOP_PLAYBOOK 2026-10-20)
  const profile = fs.mkdtempSync(path.join(app.getPath('temp'), 'undersong-desktop-smoke-'));
  app.setPath('userData', profile);
  app.setPath('appData', profile);
  app.commandLine.appendSwitch('mute-audio');
  app.commandLine.appendSwitch('disable-audio-output');
}
const LIVE = path.join(__dirname, '..', 'live');
const SCHEME = 'undersong', ORIGIN = `${SCHEME}://app`;
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{ scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.flac': 'audio/flac', '.mid': 'audio/midi',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.bin': 'application/octet-stream',
};
const EXTERNAL = /^https?:\/\//i;

// The bridge's version is asked once, synchronously, by the preload (a sandboxed preload has no app module).
ipcMain.on('undersong-version', (e) => { e.returnValue = app.getVersion(); });
ipcMain.handle('undersong-open-external', (_e, url) => {
  if (smoke || typeof url !== 'string' || !EXTERNAL.test(url)) return false;
  shell.openExternal(url);
  return true;
});
ipcMain.on('undersong-quit', () => app.quit());

// One file of live/, with byte ranges: HTMLAudio seeks and loops a long Opus by Range request.
function handleScheme(request) {
  let url;
  try { url = new URL(request.url); } catch { return new Response('', { status: 400 }); }
  if (url.host !== 'app') return new Response('', { status: 403 });
  const wanted = decodeURIComponent(url.pathname || '/');
  const file = path.normalize(path.join(LIVE, wanted === '/' ? 'index.html' : wanted.replace(/^\/+/, '')));
  const rel = path.relative(LIVE, file);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return new Response('', { status: 403 });
  let body;
  try { body = fs.readFileSync(file); } catch { return new Response('', { status: 404 }); }
  const headers = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes' };
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (range && (range[1] || range[2])) {
    const size = body.length;
    let start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    let end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
    headers['Content-Length'] = String(end - start + 1);
    return new Response(body.subarray(start, end + 1), { status: 206, headers });
  }
  headers['Content-Length'] = String(body.length);
  return new Response(body, { status: 200, headers });
}

let win = null;
function createWindow() {
  const ses = session.fromPartition('persist:undersong');
  ses.protocol.handle(SCHEME, handleScheme);
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 600, backgroundColor: '#000000', autoHideMenuBar: true, show: false, title: 'Undersong',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), nodeIntegration: false, contextIsolation: true, sandbox: true, session: ses, backgroundThrottling: false },
  });
  Menu.setApplicationMenu(null);
  win.setMenuBarVisibility(false);
  win.once('ready-to-show', () => { if (!smoke) win.show(); });
  // every external http(s) link opens in the player's own browser; nothing else ever opens a window
  win.webContents.setWindowOpenHandler(({ url }) => { if (!smoke && EXTERNAL.test(String(url))) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (String(url).startsWith(ORIGIN + '/')) return;
    e.preventDefault();
    if (!smoke && EXTERNAL.test(String(url))) shell.openExternal(url);
  });
  // F11 is the shell's; Q and Escape are the page's (it decides what quitting and pausing mean)
  win.webContents.on('before-input-event', (_e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12' && !app.isPackaged) win.webContents.toggleDevTools();
  });
  win.loadURL(`${ORIGIN}/` + (smoke ? '?probe=1' : ''));
  if (smoke) runSmoke(win);
}

// The smoke: the page loaded from the scheme, the bridge is there, one Opus twin arrives as audio/ogg and decodes,
// and no .ogg rode into the exe. Console errors are reported, not failed: the page's own battery judges the page.
function runSmoke(w) {
  const errors = [];
  w.webContents.on('console-message', (...args) => {
    const ev = args[0] && typeof args[0] === 'object' && 'message' in args[0] ? args[0] : { level: args[1], message: args[2] };
    if (ev.level === 'error' || ev.level === 3) errors.push(String(ev.message).slice(0, 200));
  });
  const findOne = (ext) => {
    const stack = [LIVE];
    while (stack.length) {
      const d = stack.pop();
      let kids = [];
      try { kids = fs.readdirSync(d, { withFileTypes: true }); } catch { continue; }
      for (const k of kids) {
        const p = path.join(d, k.name);
        if (k.isDirectory()) stack.push(p);
        else if (k.name.toLowerCase().endsWith(ext)) return '/' + path.relative(LIVE, p).split(path.sep).join('/');
      }
    }
    return null;
  };
  const opus = findOne('.opus');
  const finish = (data) => { console.log('US-SMOKE ' + JSON.stringify(data)); app.exit(data.failed.length ? 1 : 0); };
  const deadline = setTimeout(() => finish({ failed: ['desktop boot deadline (60 s)'], errors }), 60000);
  w.webContents.once('did-fail-load', (_e, code, desc) => { clearTimeout(deadline); finish({ failed: [`did-fail-load ${code} ${desc}`], errors }); });
  w.webContents.once('did-finish-load', () => setTimeout(async () => {
    try {
      const data = await w.webContents.executeJavaScript(`(async () => {
        const failed = [], out = {};
        const B = window.undersongDesktop;
        out.title = document.title;
        out.bridge = !!(B && B.desktop === true);
        out.bridgeVersion = B && B.version;
        if (!out.bridge) failed.push('no window.undersongDesktop bridge');
        const idx = await fetch('/index.html');
        if (!idx.ok) failed.push('index.html did not load: ' + idx.status);
        try { const v = await (await fetch('/src/version.js')).text(); out.pageVersion = (/VERSION\\s*=\\s*'([^']+)'/.exec(v) || [])[1] || null; } catch { out.pageVersion = null; }
        const opus = ${JSON.stringify(opus)};
        out.opus = opus;
        if (opus) {
          const r = await fetch(opus);
          out.opusType = r.headers.get('content-type');
          if (!r.ok || out.opusType !== 'audio/ogg') failed.push('opus served as ' + r.status + ' ' + out.opusType);
          const part = await fetch(opus, { headers: { Range: 'bytes=0-99' } });
          out.range = part.status + ' ' + (await part.arrayBuffer()).byteLength;
          if (out.range !== '206 100') failed.push('a Range request answered ' + out.range);
          const ogg = await fetch(opus.replace(/\\.opus$/, '.ogg'));
          if (${app.isPackaged} && ogg.ok) failed.push('an .ogg twin rode into the exe: ' + opus.replace(/\\.opus$/, '.ogg'));
          out.opusDecodes = await new Promise((res) => {
            const a = new Audio(); a.preload = 'metadata';
            const t = setTimeout(() => res('timeout'), 10000);
            a.onloadedmetadata = () => { clearTimeout(t); res('ok ' + a.duration.toFixed(1) + ' s'); };
            a.onerror = () => { clearTimeout(t); res('error ' + (a.error && a.error.code)); };
            a.src = opus;
          });
          if (!String(out.opusDecodes).startsWith('ok')) failed.push('the opus did not decode: ' + out.opusDecodes);
        } else failed.push('no .opus in the packaged live/');
        return { failed, ...out };
      })()`);
      clearTimeout(deadline);
      finish({ ...data, appVersion: app.getVersion(), packaged: app.isPackaged, errors });
    } catch (e) { clearTimeout(deadline); finish({ failed: ['smoke threw ' + e.message], errors }); }
  }, 1500));
}

app.on('second-instance', () => { if (win && !win.isDestroyed()) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

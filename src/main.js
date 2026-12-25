'use strict';
const { app, BrowserWindow, WebContentsView, ipcMain, session, shell, powerSaveBlocker } = require('electron');
const fs = require('fs');
const path = require('path');

// ---------- impostazioni ----------
const play = (l) => `https://www.xbox.com/${l}/play`;
const REGIONS = {
  it: ['Italia', play('it-IT')], us: ['Stati Uniti', play('en-US')], uk: ['Regno Unito', play('en-GB')], de: ['Germania', play('de-DE')],
  fr: ['Francia', play('fr-FR')], es: ['Spagna', play('es-ES')], ca: ['Canada', play('en-CA')],
};
const MAJOR = process.versions.chrome.split('.')[0];
const ZOOMS = [0.8, 1, 1.25, 1.5];
const ARM = process.arch === 'arm64';
const DEFAULTS = { region: 'it', zoom: 1, swap: false, allPads: false, stats: false, padTest: false, mouse: false, 
  // Su ARM la grafica usa l'hardware e il video lo decodifica il processore: e' la combinazione provata su Armada OS.
  video: ARM ? 'software' : 'auto' };
// dal piu' spinto al piu' prudente: se la grafica va in crash si scende di un gradino
const VIDEO = { forza: 'Hardware forzato', auto: 'Automatico', software: 'Scheda grafica', minima: 'Senza scheda grafica' };
if (ARM) delete VIDEO.forza;   // su Armada OS impedisce l'avvio, e non porta vantaggi
const file = () => path.join(app.getPath('userData'), 'impostazioni.json');
const save = () => { try { fs.mkdirSync(app.getPath('userData'), { recursive: true }); fs.writeFileSync(file(), JSON.stringify(cfg, null, 2)); } catch (e) { console.error(e); } };
let cfg = { ...DEFAULTS };
try { cfg = { ...cfg, ...JSON.parse(fs.readFileSync(file(), 'utf8')) }; } catch {}
if (!REGIONS[cfg.region]) cfg.region = DEFAULTS.region;
if (!ZOOMS.includes(cfg.zoom)) cfg.zoom = 1;
cfg.mouse = cfg.mouse === true;
if (!VIDEO[cfg.video]) cfg.video = DEFAULTS.video;
// Una nuova versione tiene la modalita' video scelta, ma riprova la scheda grafica se era spenta.
const VERSION = app.getVersion();
if (cfg.version !== VERSION) { if (cfg.video === 'minima' || !cfg.version) cfg.video = DEFAULTS.video; cfg.version = VERSION; }
const FIRST = app.requestSingleInstanceLock();   // una seconda copia non deve toccare questi dati
// Su ARM un driver grafico bloccato ferma tutta la console, e nessun recupero automatico puo' scattare.
// Il file "in-corso" resta solo se l'app non si e' chiusa: se nel frattempo la console e' stata riaccesa,
// si riparte senza scheda grafica.
const RUNNING = path.join(app.getPath('userData'), 'in-corso');
const bootId = () => { try { return fs.readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim(); } catch { return ''; } };
if (FIRST) try {
  const old = fs.readFileSync(RUNNING, 'utf8').trim(); fs.unlinkSync(RUNNING);
  if ((ARM || app.fullBoxArm) && old && bootId() && old !== bootId() && cfg.video !== 'minima') {
    cfg.video = 'minima'; console.error('Full-Box: la console si era bloccata, si parte senza scheda grafica');
  }
} catch {}
// Se la volta scorsa non si e' mai visto nulla sullo schermo, si scende di un gradino.
if (FIRST && cfg.unseen) { console.error(`Full-Box: l'ultimo avvio in modalita' "${cfg.video}" non ha mostrato nulla`); saferVideo(); }
cfg.unseen = false;
const startedAt = Date.now();
function seen() { if (cfg.unseen) { cfg.unseen = false; save(); mark('prima immagine sullo schermo'); } }
function markRunning() {
  try { fs.mkdirSync(path.dirname(RUNNING), { recursive: true }); const f = fs.openSync(RUNNING, 'w'); fs.writeSync(f, bootId()); fs.fsyncSync(f); fs.closeSync(f); } catch {}
}
// Se la chiusura si inceppa (schermo nero), dopo 3 secondi il processo viene terminato da fuori.
let guard = false;
function watchdog() {
  if (guard) return; guard = true;
  try { require('child_process').spawn('/bin/sh', ['-c', `sleep 3; kill -9 ${process.pid}`], { detached: true, stdio: 'ignore' }).unref(); } catch {}
}
app.on('before-quit', () => { quitting = true; watchdog(); });
app.on('quit', () => {          // si passa di qui comunque: menu, Alt+F4 o chiusura da Steam
  if (!FIRST) return;
  try { fs.unlinkSync(RUNNING); } catch {}
  if (cfg.unseen && Date.now() - startedAt < 8000) { cfg.unseen = false; save(); }   // chiusa subito: non vuol dire nulla
});
// Tempi di avvio, dal lancio dello script: finiscono in avvio.txt e aiutano a capire dove si aspetta.
const T0 = +process.env.FULL_BOX_T0 || Date.now(), times = [];
function mark(what) {
  times.push(`${((Date.now() - T0) / 1000).toFixed(1)} s  ${what}`);
  try { fs.writeFileSync(path.join(app.getPath('userData'), 'avvio.txt'), `Full-Box ${VERSION}, video: ${VIDEO[cfg.video]}\n${times.join('\n')}\n`); } catch {}
}
function saferVideo() {
  const steps = Object.keys(VIDEO), i = steps.indexOf(cfg.video);
  if (i === steps.length - 1) return false;
  cfg.video = steps[i + 1]; save();
  console.error(`Full-Box: riavvio in modalita' "${cfg.video}"`);
  return true;
}
if (process.env.FULL_BOX_CRASH) saferVideo();   // l'app e' caduta di colpo: lo segnala avvio.sh
const home = () => app.fullBoxUrl || REGIONS[cfg.region][1];
const userAgent = () => `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${MAJOR}.0.0.0 Safari/537.36`;

// ---------- Chromium ----------
// X11 (--ozone-platform=x11) e' passato dallo script di avvio: da qui sarebbe troppo tardi.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (cfg.video === 'forza') {
  app.commandLine.appendSwitch('ignore-gpu-blocklist');
  app.commandLine.appendSwitch('enable-features', 'AcceleratedVideoDecodeLinuxGL,AcceleratedVideoDecodeLinuxZeroCopyGL,VaapiIgnoreDriverChecks');
} else if (cfg.video !== 'auto') app.commandLine.appendSwitch('disable-accelerated-video-decode');
if (cfg.video === 'minima') { app.disableHardwareAcceleration(); app.commandLine.appendSwitch('enable-unsafe-swiftshader'); }

const XBOX = /(^|\.)(xbox|xboxlive|live|microsoft|microsoftonline)\.com$/;
const parse = (u) => { try { return new URL(u); } catch { return null; } };
const isXbox = (u) => { const x = parse(u); return !!x && ((x.protocol === 'https:' && XBOX.test(x.hostname)) || (!!app.fullBoxUrl && u.startsWith(new URL(app.fullBoxUrl).origin))); };
const testLogin = (x) => x.pathname.startsWith('/ap/');
// Le pagine del gioco: il sito nuovo (play.xbox.com) e quello vecchio (www.xbox.com/it-IT/play).
const isPlay = (u) => { const x = parse(u); return !!x && isXbox(u) && (app.fullBoxUrl ? !testLogin(x) : x.hostname === 'play.xbox.com' || (x.hostname === 'www.xbox.com' && /^(\/[a-z]{2}-[a-z]{2})?\/play(\/|$)/i.test(x.pathname))); };
// Tutto il sito Xbox si usa col pad. Il puntatore serve solo fuori: accesso Microsoft e siti collegati.
const padSite = (u) => { const x = parse(u); return !!x && isXbox(u) && (app.fullBoxUrl ? !testLogin(x) : x.hostname === 'xbox.com' || x.hostname.endsWith('.xbox.com')); };

const ERROR = path.join(__dirname, 'error.html');
const browser = require('./browser');
const views = new Map(); // webContents.id della pagina -> stato della finestra
const stateOf = (v) => ({ arm: ARM || !!app.fullBoxArm, swap: cfg.swap, allPads: cfg.allPads, stats: cfg.stats, padTest: cfg.padTest, menu: v.menuOpen, cursor: v.cursor,
  errorPage: v.error, hidden: cfg.mouse && !!v.wasPlay, padOnly: !cfg.mouse && !v.cursor && !v.menuOpen && !v.error, blocked: v.menuOpen || v.cursor || !!v.browser });
function push(v) {
  if (v.win.isDestroyed()) return;
  for (const f of v.wc.mainFrame.framesInSubtree) { try { f.send('pl:state', stateOf(v)); } catch {} }
}

// Il controller fa da mouse solo se lo si sceglie nel menu, e nelle pagine di accesso, dove il pad non basta.
function applyMode(v) { v.cursor = !v.error && (cfg.mouse || !v.wasPlay); }

function menuItems(v) {
  const yes = (b) => b ? 'Sì' : 'No';
  return [
    { id: 'close', label: 'Riprendi' },
    { id: 'guida', label: 'Tasto Xbox (menu in partita)' },
    { id: 'browser', label: 'Browser e preferiti' },
    { id: 'mouse', label: 'Usa il controller come mouse', value: yes(cfg.mouse) },
    { id: 'keyboard', label: 'Tastiera di Steam' },
    { id: 'home', label: 'Torna alla home di xCloud' },
    { id: 'reload', label: 'Ricarica la pagina' },
    ...(v.child ? [{ id: 'closeWindow', label: 'Chiudi questa finestra' }] : []),
    { id: 'stats', label: 'Statistiche dello stream', value: yes(cfg.stats) },
    { id: 'padTest', label: 'Prova pad', value: yes(cfg.padTest) },
    { id: 'swap', label: 'Scambia A/B e X/Y', value: yes(cfg.swap) },
    { id: 'allPads', label: 'Filtro pad doppi', value: yes(!cfg.allPads) },
    { id: 'zoom', label: 'Zoom', value: Math.round(cfg.zoom * 100) + '%' },
    { id: 'region', label: 'Paese', value: REGIONS[cfg.region][0] },
    { id: 'video', label: 'Video (al riavvio)', value: VIDEO[cfg.video] },
    { id: 'quit', label: 'Esci da Full-Box!' },
  ];
}
const next = (arr, x) => arr[(arr.indexOf(x) + 1) % arr.length];

function setMenu(v, open) {
  if (v.splash || !v.menu || (open && v.browser)) return;
  if (v.menuOpen === open || v.win.isDestroyed()) return;
  v.menuOpen = open;
  if (open) { layout(v); v.menu.webContents.send('pl:menu', { items: menuItems(v), reset: true }); }
  v.menu.setVisible(open);
  v.wc.focus();
  push(v);
}
function layout(v) { const [width, height] = v.win.getContentSize(); if (v.menu) v.menu.setBounds({ x: 0, y: 0, width, height }); if (v.splash) v.splash.setBounds({ x: 0, y: 0, width, height }); }
function steamKeyboard() { shell.openExternal('steam://open/keyboard').catch(() => {}); }
function key(wc, keyCode, modifiers = []) {
  wc.sendInputEvent({ type: 'keyDown', keyCode, modifiers }); wc.sendInputEvent({ type: 'keyUp', keyCode, modifiers });
}

// Il browser sta sopra la pagina di xCloud, nella stessa finestra: niente seconda app da avviare.
function openBrowser(v) {
  if (v.browser || v.splash) return;
  setMenu(v, false); v.browser = true; push(v);
  browser.open(v.win, () => { v.browser = false; if (v.win.isDestroyed()) return; v.wc.focus(); push(v); if (v.error) v.wc.loadURL(home()).catch(() => {}); });
}

function act(v, id) {
  const { wc } = v;
  let keep = false;
  switch (id) {
    case 'guida': setMenu(v, false); push(v); setTimeout(() => { for (const f of wc.mainFrame.framesInSubtree) { try { f.send('pl:state', { ...stateOf(v), tap: 16 }); } catch {} } }, 200); return;
    case 'mouse': cfg.mouse = !cfg.mouse; for (const w of views.values()) { applyMode(w); push(w); } keep = true; break;
    case 'keyboard': setMenu(v, false); setTimeout(steamKeyboard, 150); break;
    case 'browser': openBrowser(v); return;
    case 'home': wc.loadURL(home()).catch(() => {}); break;
    case 'reload': v.error ? wc.loadURL(home()).catch(() => {}) : wc.reload(); break;
    case 'closeWindow': v.win.close(); return;
    case 'stats': cfg.stats = !cfg.stats; keep = true; break;
    case 'padTest': cfg.padTest = !cfg.padTest; keep = true; break;
    case 'swap': cfg.swap = !cfg.swap; keep = true; break;
    case 'allPads': cfg.allPads = !cfg.allPads; keep = true; break;
    case 'zoom': cfg.zoom = next(ZOOMS, cfg.zoom); wc.setZoomFactor(cfg.zoom); keep = true; break;
    case 'region': cfg.region = next(Object.keys(REGIONS), cfg.region); v.reopen = true; keep = true; break;
    case 'video': cfg.video = next(Object.keys(VIDEO), cfg.video); keep = true; break;
    case 'quit': quit(); return;
  }
  save();
  if (keep) { v.menu.webContents.send('pl:menu', { items: menuItems(v) }); push(v); return; }
  // il paese si applica quando si chiude il menu
  if (v.reopen) { v.reopen = false; wc.loadURL(home()).catch(() => {}); }
  setMenu(v, false); push(v);
}

function applyAgent() {
  const ua = userAgent();
  session.fromPartition('persist:xcloud').setUserAgent(ua, 'it-IT,it,en-US,en');
  for (const v of views.values()) v.wc.setUserAgent(ua);
}

// Dalla schermata di errore si riprova da soli appena il sito risponde.
function retryWhenOnline(v) {
  clearTimeout(v.retry);
  v.retry = setTimeout(async () => {
    if (v.win.isDestroyed() || !v.error) return;
    let ok = false;
    if (!v.browser) { try { await session.fromPartition('persist:xcloud').fetch(home(), { method: 'HEAD', signal: AbortSignal.timeout(6000) }); ok = true; } catch {} }
    if (v.win.isDestroyed() || !v.error) return;
    if (ok && !v.browser) { mark('rete tornata, riprovo'); v.wc.loadURL(home()).catch(() => {}); } else retryWhenOnline(v);
  }, 3000);
}

function wire(win, child) {
  const wc = win.webContents;
  const v = { win, wc, child, menuOpen: false, cursor: false, error: false };
  views.set(wc.id, v);
  const makeMenu = () => {                          // dopo l'avvio, per non rallentarlo
    v.menu = new WebContentsView({ webPreferences: { preload: path.join(__dirname, 'menu-preload.js'), sandbox: true, contextIsolation: true } });
    v.menu.setBackgroundColor('#00000000');
    v.menu.webContents.loadFile(path.join(__dirname, 'menu.html'));
    v.menu.setVisible(false);
    win.contentView.addChildView(v.menu);
    layout(v);
  };
  if (!child) {                                   // schermata di avvio, finche' xCloud non e' pronta
    v.splash = new WebContentsView({ webPreferences: { sandbox: true } });
    v.splash.setBackgroundColor('#0a2024');
    v.splash.webContents.loadFile(path.join(__dirname, 'avvio.html'));
    win.contentView.addChildView(v.splash);
    const born = Date.now();
    const hide = (what, wait) => setTimeout(() => {
      if (!v.splash || win.isDestroyed()) return;
      mark(what); makeMenu();
      win.contentView.removeChildView(v.splash); v.splash.webContents.close(); v.splash = null; wc.focus();
    }, Math.max(wait, 900 - (Date.now() - born)));
    // Basta che la pagina abbia qualcosa da mostrare: non serve aspettare che finisca di caricare tutto.
    wc.once('dom-ready', () => { mark('pagina ricevuta'); hide('schermata di avvio tolta', 500); });
    wc.once('did-stop-loading', () => mark('caricamento completo'));
    hide('schermata di avvio tolta (attesa massima)', 12000);
  } else makeMenu();
  layout(v);
  win.on('resize', () => layout(v));
  const id = wc.id;
  win.on('closed', () => { views.delete(id); try { v.menu.webContents.close(); } catch {} });

  wc.on('did-navigate', (_e, url) => {
    v.error = url.startsWith('file:');
    // Dentro xCloud comanda il pad; login e collegamento account sono pagine da mouse.
    v.wasPlay = padSite(url);
    applyMode(v);
    push(v);
  });
  wc.on('dom-ready', () => { wc.setZoomFactor(cfg.zoom); push(v); });
  wc.on('did-fail-load', (_e, code, desc, u, isMain) => {
    if (!isMain || code === -3) return;
    mark(`errore ${code} ${desc} su ${parse(u)?.hostname || u}`); wc.loadFile(ERROR); retryWhenOnline(v);
  });
  wc.on('will-prevent-unload', (e) => e.preventDefault());   // consente home, ricarica e chiusura anche in partita
  wc.on('render-process-gone', () => { if (!win.isDestroyed()) wc.loadURL(home()).catch(() => {}); });
  wc.on('will-navigate', (e) => { if (parse(e.url)?.protocol !== 'https:' && !isXbox(e.url)) e.preventDefault(); });
  wc.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    const k = input.key;
    if (k === 'F10') { e.preventDefault(); setMenu(v, !v.menuOpen); return; }
    if (v.menuOpen) {
      e.preventDefault();
      const nav = { ArrowUp: 'up', ArrowDown: 'down', Enter: 'ok' }[k];
      if (nav) v.menu.webContents.send('pl:menu', { nav });
      if (k === 'Escape') act(v, 'close');
    } else if (v.error && k === 'Enter') wc.loadURL(home()).catch(() => {});
  });
  wc.setWindowOpenHandler(({ url }) => {
    if (isPlay(url)) { wc.loadURL(url).catch(() => {}); return { action: 'deny' }; }
    // collegamento account (Ubisoft, GOG...): serve una vera finestra figlia
    if (parse(url)?.protocol === 'https:' || url === 'about:blank' || isXbox(url)) return { action: 'allow', overrideBrowserWindowOptions: windowOptions() };
    return { action: 'deny' };
  });
  wc.on('did-create-window', (w) => wire(w, true));
  return v;
}

const windowOptions = () => ({
  width: 1280, height: 800, fullscreen: true, backgroundColor: '#0a2024', title: 'Full-Box!', autoHideMenuBar: true,
  webPreferences: { preload: path.join(__dirname, 'preload.js'), partition: 'persist:xcloud', sandbox: true, contextIsolation: true,
    nodeIntegration: false, nodeIntegrationInSubFrames: true, backgroundThrottling: false, v8CacheOptions: 'bypassHeatCheck', spellcheck: false },
});

// ---------- messaggi dal pad ----------
ipcMain.on('pl:init', (e) => {
  const v = views.get(e.sender.id);
  const s = v ? stateOf(v) : { swap: cfg.swap, allPads: cfg.allPads, stats: false, menu: false, cursor: false, blocked: false };
  e.returnValue = s;
});
ipcMain.on('pl:painted', seen);
let netSaid = null;
ipcMain.on('pl:rete', (_e, on) => { if (on !== netSaid) { netSaid = on; mark(`rete secondo il sistema: ${on ? 'si' : 'no'}`); } });
ipcMain.on('pl:pad', (e, m) => {
  const v = views.get(e.sender.id);
  if (!v || v.browser || e.senderFrame !== e.sender.mainFrame || !m) return;
  const z = v.wc.getZoomFactor(), x = Math.round((+m.x || 0) * z), y = Math.round((+m.y || 0) * z);
  const nav = (n) => v.menuOpen && v.menu.webContents.send('pl:menu', { nav: n });
  switch (m.type) {
    case 'quit': quit(); return;
    case 'menu': setMenu(v, !v.menuOpen); break;
    case 'up': case 'down': case 'ok': nav(m.type); break;
    case 'back': if (v.menuOpen) act(v, 'close'); break;
    case 'browser': if (v.error) openBrowser(v); return;
    case 'retry': if (v.error) v.wc.loadURL(home()).catch(() => {}); break;
  }
  if (!v.cursor || v.menuOpen) return;
  switch (m.type) {
    case 'move': v.wc.sendInputEvent({ type: 'mouseMove', x, y, movementX: Math.round(+m.dx || 0), movementY: Math.round(+m.dy || 0) }); break;
    case 'press': v.wc.focus(); v.wc.sendInputEvent({ type: 'mouseDown', x, y, button: m.right ? 'right' : 'left', clickCount: 1 }); break;
    case 'release': v.wc.sendInputEvent({ type: 'mouseUp', x, y, button: m.right ? 'right' : 'left', clickCount: 1 }); break;
    case 'scroll': v.wc.sendInputEvent({ type: 'mouseWheel', x, y, deltaX: 0, deltaY: +m.dy || 0, canScroll: true }); break;
    case 'history-back': if (v.wasPlay) key(v.wc, 'Escape'); else if (v.wc.navigationHistory.canGoBack()) v.wc.navigationHistory.goBack(); break;
    case 'keyboard': steamKeyboard(); break;
  }
});
// Pad visti dal kernel: serve a capire se manca a monte (Steam) o nel browser.
ipcMain.handle('pl:devices', () => {
  try {
    return fs.readFileSync('/proc/bus/input/devices', 'utf8').split('\n\n').filter((b) => /Handlers=.*\bjs\d/.test(b)).map((b) => {
      const m = /Vendor=(\w+) Product=(\w+)/.exec(b) || [];
      return `${(/Name="(.*)"/.exec(b) || [])[1]} (${m[1]}:${m[2]})`;
    }).join(', ');
  } catch { return '?'; }
});
ipcMain.on('pl:act', (e, id) => { for (const v of views.values()) if (v.menu && v.menu.webContents.id === e.sender.id) return act(v, id); });

// Durante una partita la pagina puo' chiedere "vuoi davvero uscire?": Electron non mostra la domanda
// e annulla la chiusura, lasciando l'app aperta. Qui si salva la sessione e si esce comunque.
let quitting = false;
function quit() {
  if (quitting) return;
  quitting = true; watchdog(); save();
  const bye = () => app.exit(0);
  setTimeout(bye, 1500);
  const ses = session.fromPartition('persist:xcloud');
  ses.flushStorageData();
  ses.cookies.flushStore().then(() => setTimeout(bye, 200), bye);
}

// ---------- avvio ----------
if (!FIRST) app.quit();
else {
  app.on('second-instance', () => { const v = [...views.values()][0]; if (v) { v.win.show(); v.win.focus(); } });
  app.on('window-all-closed', quit);
  // Quando Steam chiude il gioco termina tutti i processi insieme, e la grafica puo' sparire un attimo
  // prima dell'app: non e' un crash. Si aspetta quindi per vedere se ci stanno chiudendo.
  let gpuTimer = null;
  app.on('child-process-gone', (_e, d) => {
    if (d.type !== 'GPU' || gpuTimer || !['crashed', 'abnormal-exit', 'launch-failed'].includes(d.reason)) return;
    gpuTimer = setTimeout(() => {
      gpuTimer = null;
      if (quitting) return;
      console.error(`Full-Box: grafica in crash (${d.reason} ${d.exitCode}) in modalita' "${cfg.video}"`);
      if (!saferVideo()) return;
      cfg.unseen = false; save();
      quitting = true; app.exit(75);   // avvio.sh riavvia
    }, 700);
  });
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, quit);   // "Esci dal gioco" di Steam
  app.whenReady().then(() => {
    mark('app pronta'); cfg.unseen = true; save(); markRunning();
    const ses = session.fromPartition('persist:xcloud');
    if (!app.fullBoxUrl) ses.preconnect({ url: home(), numSockets: 4 });
    const OK = new Set(['fullscreen', 'pointerLock', 'keyboardLock', 'clipboard-sanitized-write', 'storage-access', 'top-level-storage-access']);
    ses.setPermissionRequestHandler((wc, perm, cb, d) => cb(OK.has(perm) && isXbox(d.requestingUrl || wc.getURL())));
    ses.setPermissionCheckHandler((_wc, perm, origin) => OK.has(perm) && isXbox(origin));
    ses.setSpellCheckerEnabled(false);
    applyAgent();
    powerSaveBlocker.start('prevent-display-sleep');
    const v = wire(new BrowserWindow(windowOptions()), false);
    v.wc.setUserAgent(userAgent());
    v.wc.loadURL(home()).catch(() => {});
    app.emit('fullBox-ready', v);
  });
}

/**
 * Desktop-App (Mac & Windows): Das fertige Spiel (`dist/`, hierher nach `app/` kopiert) läuft in einem eigenen Fenster.
 *
 * Warum ein eigenes Protokoll (`app://rina/…`)? Direkt als Datei (`file://`) blockiert Chromium die Skripte des Spiels.
 * Über `app://` hat das Spiel eine feste Herkunft – der Spielstand (localStorage) liegt dauerhaft im App-Ordner des
 * Benutzers und wird von keinem Browser aufgeräumt. Exportieren öffnet einen „Speichern unter“-Dialog.
 */
const { app, BrowserWindow, Menu, net, protocol, screen, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, 'app');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);

// Nur ein Fenster gleichzeitig – sonst könnten zwei Spiele denselben Spielstand überschreiben
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;

/**
 * Menüleiste: Unter Windows gar keine (das Spiel hat sein eigenes Menü; sonst erschiene mit Alt eine englische Leiste
 * und Strg+R lädt aus Versehen neu). Auf dem Mac gehört eine Leiste oben dazu – kurz und auf Deutsch.
 */
function setupMenu() {
  if (process.platform !== 'darwin') {
    Menu.setApplicationMenu(null);
    return;
  }
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: app.name,
        submenu: [
          { role: 'about', label: `Über ${app.name}` },
          { type: 'separator' },
          { role: 'hide', label: `${app.name} ausblenden` },
          { role: 'hideOthers', label: 'Andere ausblenden' },
          { role: 'unhide', label: 'Alle einblenden' },
          { type: 'separator' },
          { role: 'quit', label: `${app.name} beenden` },
        ],
      },
      {
        label: 'Bearbeiten',
        submenu: [
          { role: 'undo', label: 'Widerrufen' },
          { role: 'redo', label: 'Wiederholen' },
          { type: 'separator' },
          { role: 'cut', label: 'Ausschneiden' },
          { role: 'copy', label: 'Kopieren' },
          { role: 'paste', label: 'Einsetzen' },
          { role: 'selectAll', label: 'Alles auswählen' },
        ],
      },
      {
        label: 'Fenster',
        submenu: [
          { role: 'minimize', label: 'Im Dock ablegen' },
          { role: 'zoom', label: 'Zoomen' },
          { role: 'togglefullscreen', label: 'Vollbild' },
          { type: 'separator' },
          { role: 'close', label: 'Fenster schließen' },
        ],
      },
    ]),
  );
}

function createWindow() {
  // Nie größer als der Bildschirm (kleine Laptops: 1366 × 768) – passt es nicht, startet das Fenster maximiert
  const area = screen.getPrimaryDisplay().workAreaSize;
  const width = Math.min(1366, area.width);
  const height = Math.min(820, area.height);
  win = new BrowserWindow({
    width,
    height,
    minWidth: Math.min(960, area.width),
    minHeight: Math.min(600, area.height),
    backgroundColor: '#fff8ef',
    title: 'Rina no Chiisana Sekai',
    autoHideMenuBar: true,
    show: false,
    // Rechtschreibprüfung aus: sonst unterkringelt sie den Dorfnamen rot
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false },
  });
  if (area.width <= 1366 || area.height <= 820) win.maximize();
  win.once('ready-to-show', () => win?.show());
  win.loadURL('app://rina/index.html');
  // F11 schaltet Vollbild um (wie im Browser); das Spielmenü hat dafür auch einen Knopf
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      win?.setFullScreen(!win.isFullScreen());
    }
  });
  // Das Spielfenster zeigt immer nur das Spiel
  win.webContents.on('will-navigate', (event, url) => {
    if (!/^(app:\/\/rina\/|blob:|data:)/.test(url)) event.preventDefault();
  });
  // Links (falls es welche gibt) im normalen Browser öffnen, nie im Spielfenster
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });
  win.on('closed', () => (win = null));
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  setupMenu();
  protocol.handle('app', (request) => {
    const { pathname } = new URL(request.url);
    const file = path.normalize(path.join(ROOT, decodeURIComponent(pathname)));
    if (!file.startsWith(ROOT)) return new Response('Nicht gefunden', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => app.quit());

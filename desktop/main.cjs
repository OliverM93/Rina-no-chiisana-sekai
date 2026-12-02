/**
 * Desktop-App (Mac & Windows): Das fertige Spiel (`dist/`, hierher nach `app/` kopiert) läuft in einem eigenen Fenster.
 *
 * Warum ein eigenes Protokoll (`app://rina/…`)? Direkt als Datei (`file://`) blockiert Chromium die Skripte des Spiels.
 * Über `app://` hat das Spiel eine feste Herkunft – der Spielstand (localStorage) liegt dauerhaft im App-Ordner des
 * Benutzers und wird von keinem Browser aufgeräumt. Exportieren öffnet einen „Speichern unter“-Dialog.
 */
const { app, BrowserWindow, net, protocol, shell } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, 'app');

protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);

// Nur ein Fenster gleichzeitig – sonst könnten zwei Spiele denselben Spielstand überschreiben
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 1366,
    height: 820,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#fff8ef',
    title: 'Rina no Chiisana Sekai',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true },
  });
  win.loadURL('app://rina/index.html');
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

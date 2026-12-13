// ENGLISH AI PRO desktop shell: loads the bundled offline app; every non-local request is blocked.
const { app, BrowserWindow, session, shell } = require('electron');
const path = require('path');
function create() {
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(file|devtools|data|blob):/.test(d.url) }));
  const win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 360, minHeight: 560, title: 'ENGLISH AI PRO', backgroundColor: '#FFFFFF',
    icon: path.join(__dirname, 'app', 'icons', 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.setMenuBarVisibility(false);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) e.preventDefault(); });
  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}
app.whenReady().then(create);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) create(); });

const { app, BrowserWindow, Tray, Menu, ipcMain, session, shell, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
let closeToTray = true;
let totalUnread = 0;

// Solo le interfacce web ufficiali Meta ospitate nei pannelli.
const ALLOWED_ORIGINS = ['https://www.facebook.com', 'https://facebook.com'];

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 950,
    minWidth: 980,
    minHeight: 620,
    backgroundColor: '#0e0e1a',
    title: 'Omnibook',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('close', (event) => {
    if (closeToTray && !app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  // Icona tray generata da SVG inline: libro+bolla, nessuna risorsa binaria.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 512 512">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2f80ed"/><stop offset=".55" stop-color="#9333ea"/>
      <stop offset="1" stop-color="#ec4899"/></linearGradient></defs>
    <rect width="512" height="512" rx="112" fill="#151527"/>
    <path d="M256 158c-46-36-108-47-154-33v238c46-14 108-3 154 33 46-36 108-47 154-33V125c-46-14-108-3-154 33z"
      fill="none" stroke="url(#g)" stroke-width="40" stroke-linejoin="round"/>
    <circle cx="188" cy="252" r="24" fill="#2f80ed"/>
    <circle cx="256" cy="252" r="24" fill="#9333ea"/>
    <circle cx="324" cy="252" r="24" fill="#ec4899"/>
  </svg>`;
  const icon = nativeImage.createFromDataURL(
    'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')
  );
  tray = new Tray(icon.resize({ width: 16, height: 16 }));
  tray.setToolTip('Omnibook');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Apri Omnibook', click: () => showWindow() },
    { type: 'separator' },
    {
      label: 'Esci',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]));
  tray.on('click', () => showWindow());
}

function showWindow() {
  if (!mainWindow) {
    createWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

// Link esterni dai pannelli: si aprono nel browser di sistema, mai dentro l'app.
// Le finestre interne a facebook.com (es. passaggi di login/checkpoint) restano
// nel pannello, così la sessione dell'account non si spezza.
app.on('web-contents-created', (_event, contents) => {
  if (contents.getType() === 'webview') {
    contents.setWindowOpenHandler(({ url }) => {
      let host = '';
      try { host = new URL(url).hostname; } catch (_err) { host = ''; }
      if (host === 'facebook.com' || host.endsWith('.facebook.com')) {
        contents.loadURL(url);
      } else if (/^https?:\/\//.test(url)) {
        shell.openExternal(url);
      }
      return { action: 'deny' };
    });
  }
});

// Notifiche e media (chiamate Messenger) solo dai servizi ufficiali nei pannelli.
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    const url = webContents.getURL();
    const fromMeta = ALLOWED_ORIGINS.some((origin) => url.startsWith(origin));
    const allowed = fromMeta &&
      (permission === 'notifications' || permission === 'media');
    callback(allowed);
  });

  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('omnibook:set-close-to-tray', (_event, value) => {
  closeToTray = Boolean(value);
});

ipcMain.on('omnibook:minimize-to-tray', () => {
  if (mainWindow) mainWindow.hide();
});

ipcMain.on('omnibook:set-unread', (_event, value) => {
  totalUnread = Math.max(0, Number(value) || 0);
  if (tray) {
    tray.setToolTip(totalUnread > 0 ? `Omnibook — ${totalUnread} non letti` : 'Omnibook');
  }
  if (mainWindow) {
    mainWindow.setTitle(totalUnread > 0 ? `Omnibook (${totalUnread})` : 'Omnibook');
    if (process.platform === 'win32') {
      mainWindow.flashFrame(totalUnread > 0 && !mainWindow.isFocused());
    }
  }
});

// Rimozione account: cancella cookie, cache e storage del suo profilo isolato.
ipcMain.handle('omnibook:clear-partition', async (_event, partition) => {
  if (typeof partition !== 'string' || !partition.startsWith('persist:omnibook-')) {
    return false;
  }
  const ses = session.fromPartition(partition);
  await ses.clearStorageData();
  await ses.clearCache();
  return true;
});

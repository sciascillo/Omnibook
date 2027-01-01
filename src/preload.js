const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('omnibook', {
  setCloseToTray: (value) => ipcRenderer.send('omnibook:set-close-to-tray', value),
  minimizeToTray: () => ipcRenderer.send('omnibook:minimize-to-tray'),
  setUnread: (value) => ipcRenderer.send('omnibook:set-unread', value),
  clearPartition: (partition) => ipcRenderer.invoke('omnibook:clear-partition', partition)
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('latein', {
  loadProgress: () => ipcRenderer.invoke('progress:load'),
  saveProgress: (daten) => ipcRenderer.invoke('progress:save', daten),
});

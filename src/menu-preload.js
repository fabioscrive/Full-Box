'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fullBox', {
  act: (id) => ipcRenderer.send('pl:act', String(id)),
  on: (cb) => ipcRenderer.on('pl:menu', (_e, m) => cb(m)),
});

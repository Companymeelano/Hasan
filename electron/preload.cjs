const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktop', {
  get: () => ipcRenderer.invoke('store:get'),
  save: (data, allowUnlock) => ipcRenderer.invoke('store:save', { data, allowUnlock }),
  backup: (data) => ipcRenderer.invoke('backup:save', data),
  restore: () => ipcRenderer.invoke('backup:open'),
  autoBackup: (data, retention, date) => ipcRenderer.invoke('backup:auto', { data, retention, date }),
  listBackups: () => ipcRenderer.invoke('backup:list'),
  selectBackupPath: () => ipcRenderer.invoke('backup:select-path'),
  testBackupPath: (path) => ipcRenderer.invoke('backup:test-path', path),
  externalBackup: (path, data, date, retention) => ipcRenderer.invoke('backup:external', { path, data, date, retention }),
  assistantStatus: () => ipcRenderer.invoke('assistant:status'),
  assistantStart: (id, request) => ipcRenderer.invoke('assistant:start', id, request),
  assistantCancel: (id) => ipcRenderer.invoke('assistant:cancel', id),
  assistantSubscribe: (listener) => { const handler = (_event, event) => listener(event); ipcRenderer.on('assistant:stream', handler); return () => ipcRenderer.removeListener('assistant:stream', handler); },
  print: () => ipcRenderer.invoke('print:show'),
  pdf: (name) => ipcRenderer.invoke('pdf:save', name),
  excel: (name, data) => ipcRenderer.invoke('excel:save', { name, data }),
});

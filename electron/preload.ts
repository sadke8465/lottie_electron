import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    openFile: () => ipcRenderer.invoke('open-file'),
    saveFile: (data: { path: string; content: string }) => ipcRenderer.invoke('save-file', data),
    saveAs: (data: { content: string }) => ipcRenderer.invoke('save-as', data),
    exportFile: (data: { content: string }) => ipcRenderer.invoke('export-file', data),
});

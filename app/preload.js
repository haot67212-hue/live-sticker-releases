const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktopExport',{save:payload=>ipcRenderer.invoke('export-animation',payload)});


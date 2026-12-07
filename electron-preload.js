const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("ElectronApp", {
  isElectron: true,
  minimize: () => ipcRenderer.invoke("win:minimize"),
  toggleMaximize: () => ipcRenderer.invoke("win:toggleMaximize"),
  toggleFullscreen: () => ipcRenderer.invoke("win:toggleFullscreen"),
  close: () => ipcRenderer.invoke("win:close"),
  getWindowState: () => ipcRenderer.invoke("win:getState"),
  onWindowStateChange: (callback) => {
    const handler = (_event, state) => callback(state);
    ipcRenderer.on("win:stateChanged", handler);
    return () => ipcRenderer.removeListener("win:stateChanged", handler);
  },
});

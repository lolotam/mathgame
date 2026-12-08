const path = require("node:path");
const { app, BrowserWindow, ipcMain, shell } = require("electron");

// Store SQLite database inside persistent userData folder (or portable dir if running portable .exe)
const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
const dataDir = portableDir
  ? path.join(portableDir, "data")
  : path.join(app.getPath("userData"), "data");

process.env.QUIZ_DATA_DIR = dataDir;

let mainWindow = null;
let serverRef = null;

function getWindowState() {
  if (!mainWindow) return { isMaximized: false, isFullscreen: false };
  return {
    isMaximized: mainWindow.isMaximized(),
    isFullscreen: mainWindow.isFullScreen(),
  };
}

function broadcastState() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("win:stateChanged", getWindowState());
  }
}

async function createWindow() {
  const { server, startServer } = require("./server.js");
  serverRef = server;
  const port = await startServer(3000);

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 380,
    minHeight: 600,
    icon: path.join(__dirname, "icons", "app-icon.png"),
    frame: false,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: "#0f172a",
    webPreferences: {
      preload: path.join(__dirname, "electron-preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.on("maximize", broadcastState);
  mainWindow.on("unmaximize", broadcastState);
  mainWindow.on("enter-full-screen", broadcastState);
  mainWindow.on("leave-full-screen", broadcastState);

  // F11 toggles fullscreen cleanly
  mainWindow.webContents.on("before-input-event", (event, input) => {
    if (input.type === "keyDown" && input.key === "F11") {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  await mainWindow.loadURL(`http://localhost:${port}/index.html`);
}

ipcMain.handle("win:minimize", () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle("win:toggleMaximize", () => {
  if (!mainWindow) return getWindowState();
  if (mainWindow.isFullScreen()) {
    mainWindow.setFullScreen(false);
    mainWindow.maximize();
  } else if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
  return getWindowState();
});

ipcMain.handle("win:toggleFullscreen", () => {
  if (!mainWindow) return getWindowState();
  mainWindow.setFullScreen(!mainWindow.isFullScreen());
  return getWindowState();
});

ipcMain.handle("win:close", () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle("win:getState", () => getWindowState());

ipcMain.handle("app:openExternal", (_event, url) => {
  const safe = String(url || "");
  if (safe.startsWith("https://") || safe.startsWith("http://")) {
    return shell.openExternal(safe);
  }
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (serverRef) {
    try {
      serverRef.close();
    } catch {}
  }
  app.quit();
});

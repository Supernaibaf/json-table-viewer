import { app, BrowserWindow, ipcMain, nativeImage } from "electron";
import { join } from "node:path";
import { TransformRunner } from "./transform-runner";

function createWindow(): void {
  const window = new BrowserWindow({
    width: 900,
    height: 600,
    icon: join(import.meta.dirname, "../renderer/app-icon.png"),
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: join(import.meta.dirname, "../preload/index.cjs"),
    },
  });

  const runner = new TransformRunner();
  const isMainFrame = (event: Electron.IpcMainInvokeEvent | Electron.IpcMainEvent) =>
    event.sender === window.webContents && event.senderFrame === window.webContents.mainFrame;

  ipcMain.handle("transform:run", (event, source: unknown, code: unknown) => {
    if (!isMainFrame(event) || typeof source !== "string" || typeof code !== "string") {
      throw new Error("Invalid transformation request.");
    }
    return runner.run(source, code);
  });
  ipcMain.on("transform:cancel", (event) => {
    if (isMainFrame(event)) runner.cancel();
  });
  window.on("closed", () => {
    runner.cancel();
    ipcMain.removeHandler("transform:run");
    ipcMain.removeAllListeners("transform:cancel");
  });

  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
    void window.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void window.loadFile(join(import.meta.dirname, "../renderer/index.html"));
  }
}

app.whenReady().then(() => {
  if (process.platform === "darwin") {
    app.dock?.setIcon(nativeImage.createFromPath(join(import.meta.dirname, "../renderer/app-icon.png")));
  }

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

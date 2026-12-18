import { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage } from "electron";
import { join } from "node:path";
import type { InitialDocument } from "../shared/document";
import { getFileArguments, readDocument } from "./document-files";
import { TransformRunner } from "./transform-runner";
import { registerWindowsFileAssociation } from "./windows-file-association";

const windows = new Map<
  number,
  {
    window: BrowserWindow;
    runner: TransformRunner;
    initial: Promise<InitialDocument> | null;
  }
>();
const pendingFiles: string[] = [];
let windowsReady = false;

function createWindow(path?: string): void {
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
  const id = window.webContents.id;
  windows.set(id, { window, runner, initial: path ? readDocument(path) : null });
  window.on("closed", () => {
    runner.cancel();
    windows.delete(id);
  });

  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  if (!app.isPackaged && process.env.ELECTRON_RENDERER_URL) {
    void window.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    void window.loadFile(join(import.meta.dirname, "../renderer/index.html"));
  }
}

function getWindow(event: Electron.IpcMainInvokeEvent | Electron.IpcMainEvent) {
  const entry = windows.get(event.sender.id);
  if (!entry || event.senderFrame !== entry.window.webContents.mainFrame) {
    throw new Error("Invalid window request.");
  }
  return entry;
}

function openFiles(paths: string[]): void {
  if (!windowsReady) {
    pendingFiles.push(...paths);
    return;
  }
  paths.forEach((path) => createWindow(path));
}

app.on("open-file", (event, path) => {
  event.preventDefault();
  openFiles([path]);
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv, cwd) => {
    const paths = getFileArguments(argv, !!process.defaultApp, cwd);
    if (paths.length) {
      openFiles(paths);
    } else if (windowsReady) {
      createWindow();
    }
  });
  pendingFiles.push(...getFileArguments(process.argv, !!process.defaultApp, process.cwd()));

  void app.whenReady().then(async () => {
    ipcMain.handle("transform:run", (event, source: unknown, code: unknown) => {
      const { runner } = getWindow(event);
      if (typeof source !== "string" || typeof code !== "string") {
        throw new Error("Invalid transformation request.");
      }
      return runner.run(source, code);
    });
    ipcMain.on("transform:cancel", (event) => {
      const entry = windows.get(event.sender.id);
      if (!entry || event.senderFrame !== entry.window.webContents.mainFrame) {
        console.error("Invalid transformation cancellation request.");
        return;
      }
      entry.runner.cancel();
    });
    ipcMain.handle("document:initial", (event) => getWindow(event).initial);

    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        ...(process.platform === "darwin" ? [{ role: "appMenu" as const }] : []),
        {
          label: "File",
          submenu: [
            { label: "New Window", accelerator: "CmdOrCtrl+N", click: () => createWindow() },
            { role: "close" },
            ...(process.platform !== "darwin" ? [{ role: "quit" as const }] : []),
          ],
        },
        { role: "editMenu" },
        { role: "viewMenu" },
        { role: "windowMenu" },
      ]),
    );
    if (process.platform === "darwin") {
      app.dock?.setIcon(nativeImage.createFromPath(join(import.meta.dirname, "../renderer/app-icon.png")));
    }

    windowsReady = true;
    if (pendingFiles.length) {
      openFiles(pendingFiles.splice(0));
    } else {
      createWindow();
    }

    app.on("activate", () => {
      if (windows.size === 0) createWindow();
    });

    if (app.isPackaged && process.platform === "win32") {
      try {
        await registerWindowsFileAssociation(process.execPath);
      } catch (cause) {
        console.error("Could not register JSON file association:", cause);
        dialog.showErrorBox("Could not register Open With", cause instanceof Error ? cause.message : String(cause));
      }
    }
  });
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

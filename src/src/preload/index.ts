import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("transformApi", {
  platform: process.platform,
  run: (source: string, code: string) => ipcRenderer.invoke("transform:run", source, code),
  cancel: () => ipcRenderer.send("transform:cancel"),
});

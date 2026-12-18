import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("transformApi", {
  run: (source: string, code: string) => ipcRenderer.invoke("transform:run", source, code),
  cancel: () => ipcRenderer.send("transform:cancel"),
});

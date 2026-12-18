import { BrowserWindow, session } from "electron";
import { executeTransform } from "./transform-code";

export type TransformResult = { ok: true; json: string } | { ok: false; error: string };

const timeoutMs = 5_000;
const partition = "transform-sandbox";
const page = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-eval'; form-action 'none'; base-uri 'none'">`;

export class TransformRunner {
  private cancelCurrent: (() => void) | undefined;

  cancel(): void {
    this.cancelCurrent?.();
  }

  async run(source: string, code: string): Promise<TransformResult> {
    this.cancel();

    const isolatedSession = session.fromPartition(partition);
    isolatedSession.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
    isolatedSession.setPermissionCheckHandler(() => false);
    isolatedSession.webRequest.onBeforeRequest((details, callback) => {
      callback({ cancel: !details.url.startsWith("data:") });
    });

    const window = new BrowserWindow({
      show: false,
      webPreferences: {
        session: isolatedSession,
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        devTools: false,
        backgroundThrottling: false,
      },
    });
    window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    window.webContents.on("will-navigate", (event) => event.preventDefault());
    window.webContents.on("will-redirect", (event) => event.preventDefault());

    let timer: ReturnType<typeof setTimeout>;
    let cancel: () => void;
    const interrupted = new Promise<TransformResult>((resolve) => {
      cancel = () => resolve({ ok: false, error: "Transformation cancelled." });
      this.cancelCurrent = cancel;
      timer = setTimeout(() => resolve({ ok: false, error: "Transformation timed out." }), timeoutMs);
    });

    const execution = (async (): Promise<TransformResult> => {
      try {
        await window.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(page)}`);
        const script = `(() => {
          try {
            return { ok: true, json: (${executeTransform.toString()})(${JSON.stringify(source)}, ${JSON.stringify(code)}) };
          } catch (error) {
            return { ok: false, error: error instanceof Error ? error.message : String(error) };
          }
        })()`;
        const result: unknown = await window.webContents.executeJavaScript(script);
        if (result !== null && typeof result === "object" && "ok" in result) {
          if (result.ok === true && "json" in result && typeof result.json === "string") {
            return { ok: true, json: result.json };
          }
          if (result.ok === false && "error" in result && typeof result.error === "string") {
            return { ok: false, error: result.error };
          }
        }
        throw new Error("The transformation did not return a valid response.");
      } catch (cause) {
        return { ok: false, error: cause instanceof Error ? cause.message : "Transformation failed." };
      }
    })();

    try {
      return await Promise.race([execution, interrupted]);
    } finally {
      clearTimeout(timer!);
      if (this.cancelCurrent === cancel!) this.cancelCurrent = undefined;
      if (!window.isDestroyed()) window.destroy();
    }
  }
}

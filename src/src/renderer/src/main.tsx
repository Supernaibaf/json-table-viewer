import React, { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { JsonDataTable } from "@/components/json-data-table";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { TransformWorkspace } from "@/components/transform-workspace";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { normalizeJson } from "@/lib/json-table";
import { createThemeController } from "@/lib/theme";
import {
  createTransformState,
  updateTransform,
  type TransformAction,
  type TransformState,
} from "@/lib/transform-state";
import "./style.css";

const theme = createThemeController({
  root: document.documentElement,
  media: window.matchMedia("(prefers-color-scheme: dark)"),
  storage: () => window.localStorage,
});

interface OpenDocument {
  version: number;
  filename: string;
  source: string;
  transform: TransformState;
}

function App() {
  const fileInput = useRef<HTMLInputElement>(null);
  const opening = useRef(false);
  const runSequence = useRef(0);
  const [document, setDocument] = useState<OpenDocument | null>(null);
  const [tab, setTab] = useState<"table" | "source">("table");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [themePreference, setThemePreference] = useState(theme.getPreference);

  const updateDocumentTransform = useCallback((action: TransformAction) => {
    setDocument((current) =>
      current ? { ...current, transform: updateTransform(current.transform, action) } : current,
    );
  }, []);

  const cancelTransform = useCallback(() => {
    runSequence.current++;
    window.transformApi.cancel();
    updateDocumentTransform({ type: "cancel" });
  }, [updateDocumentTransform]);

  const openFile = useCallback(
    async (file: { name: string; text(): Promise<string> }) => {
      if (opening.current) return;
      opening.current = true;
      cancelTransform();
      setLoading(true);
      setError("");

      try {
        const source = await file.text();
        const parsed: unknown = JSON.parse(source);
        const data = normalizeJson(parsed);
        setDocument((previous) => ({
          version: (previous?.version ?? 0) + 1,
          filename: file.name,
          source,
          transform: createTransformState(source, data),
        }));
        setTab("table");
      } catch (cause) {
        setError(
          `Could not open "${file.name}": ${cause instanceof Error ? cause.message : "An unexpected error occurred."}`,
        );
      } finally {
        opening.current = false;
        setLoading(false);
      }
    },
    [cancelTransform],
  );

  useEffect(() => {
    let active = true;
    void window.documentApi.initial().then(
      (file) => {
        if (!active || !file) return;
        void openFile({
          name: file.filename,
          text: async () => {
            if (file.error !== undefined) throw new Error(file.error);
            return file.source;
          },
        });
      },
      (cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not open the initial document.");
      },
    );
    return () => {
      active = false;
    };
  }, [openFile]);

  useEffect(() => {
    window.document.title = document ? `${document.filename} - JSON Table Viewer` : "JSON Table Viewer";
  }, [document]);

  async function runTransform() {
    if (!document || loading || document.transform.running) return;
    const id = ++runSequence.current;
    const code = document.transform.draft;
    updateDocumentTransform({ type: "start", id, code });
    try {
      const result = await window.transformApi.run(document.source, code);
      if (runSequence.current !== id) return;
      if (!result.ok) {
        updateDocumentTransform({ type: "failure", id, error: result.error });
        return;
      }
      const value: unknown = JSON.parse(result.json);
      const data = normalizeJson(value);
      updateDocumentTransform({ type: "success", id, result: result.json, data });
    } catch (cause) {
      if (runSequence.current !== id) return;
      updateDocumentTransform({
        type: "failure",
        id,
        error: cause instanceof Error ? cause.message : "Transformation failed.",
      });
    }
  }

  function resetTransform() {
    cancelTransform();
    updateDocumentTransform({ type: "reset" });
  }

  return (
    <main className="flex h-dvh min-w-0 flex-col gap-4 overflow-hidden p-6">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <img src="./app-icon.svg" alt="" className="size-11 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">JSON Table Viewer</h1>
            {document && (
              <Tooltip>
                <TooltipTrigger render={<p className="truncate text-sm text-muted-foreground" />}>
                  {document.filename}
                </TooltipTrigger>
                <TooltipContent className="break-all">{document.filename}</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ThemeSwitcher
            value={themePreference}
            onChange={(next) => {
              theme.setPreference(next);
              setThemePreference(next);
            }}
          />
          <Button type="button" disabled={loading} onClick={() => fileInput.current?.click()}>
            {loading ? "Opening..." : "Open JSON file"}
          </Button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          aria-label="Choose JSON file"
          className="sr-only"
          tabIndex={-1}
          disabled={loading}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void openFile(file);
          }}
        />
      </header>

      {loading && (
        <p role="status" className="shrink-0">
          Opening JSON file...
        </p>
      )}
      {error && (
        <p role="alert" className="max-h-24 shrink-0 overflow-auto break-words text-destructive">
          {error}
        </p>
      )}

      {document ? (
        <Tabs
          value={tab}
          onValueChange={(value) => {
            if (value === "table" || value === "source") setTab(value);
          }}
          className="min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-hidden"
        >
          <TabsList aria-label="Document view" className="shrink-0">
            <TabsTrigger value="table">Table</TabsTrigger>
            <TabsTrigger value="source">Source</TabsTrigger>
          </TabsList>
          <TabsContent value="table" keepMounted className="min-h-0 min-w-0 overflow-hidden">
            <JsonDataTable
              key={`${document.version}-${document.transform.tableVersion}`}
              data={document.transform.data}
            />
          </TabsContent>
          <TabsContent value="source" className="min-h-0 min-w-0 overflow-hidden">
            <TransformWorkspace
              source={document.source}
              transform={document.transform}
              disabled={loading}
              onEdit={(code) => updateDocumentTransform({ type: "edit", code })}
              onRun={() => void runTransform()}
              onReset={resetTransform}
            />
          </TabsContent>
        </Tabs>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => fileInput.current?.click()}
          className="min-h-0 flex-1 cursor-pointer overflow-auto rounded-lg border border-dashed bg-card p-12 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed"
        >
          <span className="block text-lg font-semibold">Open a JSON file to get started</span>
          <span className="mt-2 block text-muted-foreground">
            Explore its data in a table or view the original source.
          </span>
        </button>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <TooltipProvider delay={300}>
      <App />
    </TooltipProvider>
  </React.StrictMode>,
);

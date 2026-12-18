import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { JsonDataTable } from "@/components/json-data-table";
import { JsonSource } from "@/components/json-source";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { normalizeJson, type JsonTableData } from "@/lib/json-table";
import { createThemeController } from "@/lib/theme";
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
  data: JsonTableData;
}

function App() {
  const fileInput = useRef<HTMLInputElement>(null);
  const opening = useRef(false);
  const [document, setDocument] = useState<OpenDocument | null>(null);
  const [tab, setTab] = useState<"table" | "source">("table");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [themePreference, setThemePreference] = useState(theme.getPreference);

  async function openFile(file: File) {
    if (opening.current) return;
    opening.current = true;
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
        data,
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
  }

  return (
    <main className="flex h-dvh min-w-0 flex-col gap-4 overflow-hidden p-6">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <img src="./app-icon.svg" alt="" className="size-11 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">JSON Table Viewer</h1>
            {document && (
              <p className="truncate text-sm text-muted-foreground" title={document.filename}>
                {document.filename}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            Theme
            <select
              className="h-9 rounded-md border border-input bg-card px-2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              value={themePreference}
              onChange={(event) => {
                const next = event.currentTarget.value;
                if (next !== "system" && next !== "light" && next !== "dark") return;
                theme.setPreference(next);
                setThemePreference(next);
              }}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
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
            <JsonDataTable key={document.version} data={document.data} />
          </TabsContent>
          <TabsContent value="source" className="min-h-0 min-w-0 overflow-hidden">
            <JsonSource source={document.source} />
          </TabsContent>
        </Tabs>
      ) : (
        <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-dashed bg-card p-12 text-center">
          <h2 className="text-lg font-semibold">Open a JSON file to get started</h2>
          <p className="mt-2 text-muted-foreground">Explore its data in a table or view the original source.</p>
        </div>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

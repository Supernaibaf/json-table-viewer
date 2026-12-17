import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { JsonDataTable } from "@/components/json-data-table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { normalizeJson, type JsonTableData } from "@/lib/json-table";
import "./style.css";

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
    <main className="min-h-screen min-w-0 space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">JSON Table Viewer</h1>
          {document && <p className="break-all text-sm text-muted-foreground">{document.filename}</p>}
        </div>
        <Button type="button" disabled={loading} onClick={() => fileInput.current?.click()}>
          {loading ? "Opening..." : "Open JSON file"}
        </Button>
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

      {loading && <p role="status">Opening JSON file...</p>}
      {error && (
        <p role="alert" className="break-words text-destructive">
          {error}
        </p>
      )}

      {document ? (
        <Tabs
          value={tab}
          onValueChange={(value) => {
            if (value === "table" || value === "source") setTab(value);
          }}
          className="min-w-0 gap-4"
        >
          <TabsList aria-label="Document view">
            <TabsTrigger value="table">Table</TabsTrigger>
            <TabsTrigger value="source">Source</TabsTrigger>
          </TabsList>
          <TabsContent value="table" keepMounted>
            <JsonDataTable key={document.version} data={document.data} />
          </TabsContent>
          <TabsContent value="source">
            <pre
              aria-label="JSON source"
              className="max-h-[75vh] overflow-auto rounded-lg border bg-card p-4 text-sm"
              tabIndex={0}
            >
              {document.source}
            </pre>
          </TabsContent>
        </Tabs>
      ) : (
        <div className="rounded-lg border border-dashed p-12 text-center">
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

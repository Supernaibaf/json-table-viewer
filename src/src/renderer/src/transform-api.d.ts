interface Window {
  documentApi: {
    initial(): Promise<import("../../shared/document").InitialDocument | null>;
  };
  transformApi: {
    platform: string;
    run(source: string, code: string): Promise<{ ok: true; json: string } | { ok: false; error: string }>;
    cancel(): void;
  };
}

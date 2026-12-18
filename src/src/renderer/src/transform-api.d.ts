interface Window {
  transformApi: {
    run(source: string, code: string): Promise<{ ok: true; json: string } | { ok: false; error: string }>;
    cancel(): void;
  };
}

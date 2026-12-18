interface Window {
  transformApi: {
    platform: string;
    run(source: string, code: string): Promise<{ ok: true; json: string } | { ok: false; error: string }>;
    cancel(): void;
  };
}

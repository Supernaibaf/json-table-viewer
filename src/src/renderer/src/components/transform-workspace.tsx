import { JsonSource } from "@/components/json-source";
import { JavaScriptEditor } from "@/components/javascript-editor";
import { Button } from "@/components/ui/button";
import type { TransformState } from "@/lib/transform-state";

interface TransformWorkspaceProps {
  source: string;
  transform: TransformState;
  disabled: boolean;
  onEdit(code: string): void;
  onRun(): void;
  onReset(): void;
}

export function TransformWorkspace({ source, transform, disabled, onEdit, onRun, onReset }: TransformWorkspaceProps) {
  const pendingEdits = transform.draft !== transform.appliedCode;

  return (
    <div className="grid h-full min-h-0 min-w-0 grid-cols-1 gap-3 overflow-y-auto min-[800px]:grid-cols-3 min-[800px]:grid-rows-[auto_minmax(0,1fr)_auto] min-[800px]:overflow-hidden">
      <section
        aria-labelledby="original-heading"
        className="flex min-h-80 min-w-0 flex-col gap-2 min-[800px]:row-span-3 min-[800px]:grid min-[800px]:min-h-0 min-[800px]:grid-rows-subgrid"
      >
        <header className="flex min-h-8 shrink-0 items-center">
          <h2 id="original-heading" className="font-semibold">
            Original
          </h2>
        </header>
        <div className="min-h-0 flex-1">
          <JsonSource source={source} label="Original JSON" />
        </div>
      </section>
      <section
        aria-labelledby="transform-code-label"
        className="flex min-h-80 min-w-0 flex-col gap-2 min-[800px]:row-span-3 min-[800px]:grid min-[800px]:min-h-0 min-[800px]:grid-rows-subgrid"
      >
        <header className="flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-2">
          <h2 id="transform-code-label" className="font-semibold">
            JavaScript transform
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" disabled={disabled || transform.running !== null} onClick={onRun}>
              {transform.running ? "Running..." : "Run transform"}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={onReset}>
              Reset transform
            </Button>
          </div>
        </header>
        <JavaScriptEditor value={transform.draft} onChange={onEdit} />
        <p className="shrink-0 text-muted-foreground">
          Return the JSON value to display, e.g. <code>return source.items;</code> Only run code you trust.
        </p>
      </section>
      <section
        aria-labelledby="result-heading"
        className="flex min-h-80 min-w-0 flex-col gap-2 min-[800px]:row-span-3 min-[800px]:grid min-[800px]:min-h-0 min-[800px]:grid-rows-subgrid"
      >
        <header className="flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-2">
          <h2 id="result-heading" className="font-semibold">
            Result
          </h2>
          <p role="status" className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
            {transform.running ? "Running" : pendingEdits ? "Unrun edits" : "Applied"}
          </p>
        </header>
        <div className="flex min-h-0 flex-1 flex-col gap-2">
          {transform.error && (
            <p
              role="alert"
              className="max-h-24 shrink-0 overflow-auto break-words rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-destructive"
            >
              {transform.error} Previous result retained.
            </p>
          )}
          <div className="min-h-0 flex-1">
            <JsonSource source={transform.result} label="Result JSON" />
          </div>
        </div>
      </section>
    </div>
  );
}

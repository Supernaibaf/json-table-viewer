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
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-3">
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <Button type="button" disabled={disabled || transform.running !== null} onClick={onRun}>
          {transform.running ? "Running..." : "Run transform"}
        </Button>
        <Button type="button" variant="outline" disabled={disabled} onClick={onReset}>
          Reset transform
        </Button>
        <p role="status" className="text-muted-foreground">
          {transform.running
            ? "Running transform..."
            : pendingEdits
              ? "Unrun edits; showing the last applied result."
              : "Showing the applied result."}
        </p>
      </div>
      {transform.error && (
        <p role="alert" className="max-h-20 shrink-0 overflow-auto break-words text-destructive">
          {transform.error} The last applied result remains active.
        </p>
      )}
      <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 gap-3 overflow-y-auto min-[800px]:grid-cols-3 min-[800px]:overflow-hidden">
        <section className="flex min-h-64 min-w-0 flex-col gap-2 min-[800px]:min-h-0">
          <h2 className="shrink-0 font-semibold">Original</h2>
          <div className="min-h-0 flex-1">
            <JsonSource source={source} label="Original JSON" />
          </div>
        </section>
        <section className="flex min-h-64 min-w-0 flex-col gap-2 min-[800px]:min-h-0">
          <h2 id="transform-code-label" className="shrink-0 font-semibold">
            JavaScript transform
          </h2>
          <JavaScriptEditor value={transform.draft} onChange={onEdit} />
          <p className="shrink-0 text-muted-foreground">
            Return the JSON value to display, e.g. <code>return source.items;</code> Only run code you trust.
          </p>
        </section>
        <section className="flex min-h-64 min-w-0 flex-col gap-2 min-[800px]:min-h-0">
          <h2 className="shrink-0 font-semibold">Result</h2>
          <div className="min-h-0 flex-1">
            <JsonSource source={transform.result} label="Result JSON" />
          </div>
        </section>
      </div>
    </div>
  );
}

import {
  ArrowBigUp,
  CircleAlert,
  CircleCheck,
  Command,
  CornerDownLeft,
  LoaderCircle,
  PencilLine,
  Play,
  RotateCcw,
} from "lucide-react";
import { JsonSource } from "@/components/json-source";
import { JavaScriptEditor } from "@/components/javascript-editor";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { TransformState } from "@/lib/transform-state";
import { getTransformShortcut } from "@/lib/transform-shortcuts";

interface TransformWorkspaceProps {
  source: string;
  transform: TransformState;
  disabled: boolean;
  onEdit(code: string): void;
  onRun(): void;
  onReset(): void;
}

function TransformShortcut({ reset = false }: { reset?: boolean }) {
  const mac = window.transformApi.platform === "darwin";
  return (
    <kbd
      aria-label={`${mac ? "Command" : "Control"}+${reset ? "Shift+" : ""}Enter`}
      className="inline-flex items-center gap-0.5 whitespace-nowrap rounded border border-background/30 px-1"
    >
      {mac ? (
        <>
          {reset && <ArrowBigUp aria-hidden="true" className="size-3" />}
          <Command aria-hidden="true" className="size-3" />
          <CornerDownLeft aria-hidden="true" className="size-3" />
        </>
      ) : (
        `Ctrl+${reset ? "Shift+" : ""}Enter`
      )}
    </kbd>
  );
}

export function TransformWorkspace({ source, transform, disabled, onEdit, onRun, onReset }: TransformWorkspaceProps) {
  const pendingEdits = transform.draft !== transform.appliedCode;
  const status = transform.running
    ? "Running transform"
    : transform.error
      ? "Transform failed; previous result retained"
      : pendingEdits
        ? "Unrun edits; showing the last applied result"
        : "Applied";
  const StatusIcon = transform.running
    ? LoaderCircle
    : transform.error
      ? CircleAlert
      : pendingEdits
        ? PencilLine
        : CircleCheck;

  return (
    <div
      className="grid h-full min-h-0 min-w-0 grid-cols-1 gap-3 overflow-y-auto min-[800px]:grid-cols-3 min-[800px]:grid-rows-1 min-[800px]:overflow-hidden"
      onKeyDownCapture={(event) => {
        const shortcut = getTransformShortcut(event.nativeEvent);
        if (!shortcut) return;
        event.preventDefault();
        event.stopPropagation();
        if (disabled) return;
        if (shortcut === "reset") onReset();
        else if (!transform.running) onRun();
      }}
    >
      <section
        aria-labelledby="original-heading"
        className="flex min-h-80 min-w-0 flex-col gap-2 overflow-hidden min-[800px]:min-h-0"
      >
        <header className="flex min-h-8 shrink-0 items-center">
          <h2 id="original-heading" className="font-semibold">
            Original
          </h2>
        </header>
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <JsonSource source={source} label="Original JSON" />
        </div>
      </section>
      <section
        aria-labelledby="transform-code-label"
        className="flex min-h-80 min-w-0 flex-col gap-2 overflow-hidden min-[800px]:min-h-0"
      >
        <header className="flex min-h-8 shrink-0 items-center justify-between gap-2">
          <Tooltip>
            <TooltipTrigger render={<h2 id="transform-code-label" className="min-w-0 truncate font-semibold" />}>
              JavaScript transform
            </TooltipTrigger>
            <TooltipContent>JavaScript transform</TooltipContent>
          </Tooltip>
          <div className="flex shrink-0 items-center gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    aria-label="Run transform"
                    aria-keyshortcuts="Control+Enter Meta+Enter"
                    disabled={disabled || transform.running !== null}
                    onClick={onRun}
                  />
                }
              >
                {transform.running ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <Play aria-hidden="true" />
                )}
              </TooltipTrigger>
              <TooltipContent>
                {transform.running ? "Running transform" : "Run transform"}
                <TransformShortcut />
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="outline"
                    aria-label="Reset transform"
                    aria-keyshortcuts="Control+Shift+Enter Meta+Shift+Enter"
                    disabled={disabled}
                    onClick={onReset}
                  />
                }
              >
                <RotateCcw aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>
                Reset transform
                <TransformShortcut reset />
              </TooltipContent>
            </Tooltip>
          </div>
        </header>
        <JavaScriptEditor value={transform.draft} onChange={onEdit} />
        <p className="max-h-20 shrink-0 overflow-auto text-muted-foreground">
          Return the JSON value to display, e.g. <code>return source.items;</code> Only run code you trust.
        </p>
      </section>
      <section
        aria-labelledby="result-heading"
        className="flex min-h-80 min-w-0 flex-col gap-2 overflow-hidden min-[800px]:min-h-0"
      >
        <header className="flex min-h-8 shrink-0 items-center justify-between gap-2">
          <h2 id="result-heading" className="font-semibold">
            Result
          </h2>
          <Tooltip>
            <TooltipTrigger
              render={
                <p
                  role="status"
                  tabIndex={0}
                  className={`flex size-8 shrink-0 items-center justify-center rounded-md bg-muted outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${transform.error && !transform.running ? "text-destructive" : "text-muted-foreground"}`}
                />
              }
            >
              <StatusIcon aria-hidden="true" className={`size-4 ${transform.running ? "animate-spin" : ""}`} />
              <span className="sr-only">{status}</span>
            </TooltipTrigger>
            <TooltipContent>{status}</TooltipContent>
          </Tooltip>
        </header>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2 overflow-hidden">
          {transform.error && (
            <p
              role="alert"
              className="max-h-24 shrink-0 overflow-auto break-words rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-destructive"
            >
              {transform.error} Previous result retained.
            </p>
          )}
          <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
            <JsonSource source={transform.result} label="Result JSON" />
          </div>
        </div>
      </section>
    </div>
  );
}

import { memo, useMemo } from "react";
import { highlightJson } from "@/lib/json-source";

export const JsonSource = memo(function JsonSource({
  source,
  label = "JSON source",
}: {
  source: string;
  label?: string;
}) {
  const { tokens, lineCount } = useMemo(() => highlightJson(source), [source]);

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="json-source flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-lg border bg-card text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">
        <div className="flex min-h-full w-max min-w-full items-stretch">
          <div
            aria-hidden="true"
            className="sticky left-0 z-10 shrink-0 select-none border-r bg-card px-3 py-4 text-right font-mono leading-6 text-muted-foreground"
          >
            {Array.from({ length: lineCount }, (_, index) => (
              <div key={index}>{index + 1}</div>
            ))}
          </div>
          <pre className="m-0 px-4 py-4 font-mono leading-6">
            <code>
              {tokens.map((token, index) => (
                <span key={index} className={token.type ? `token ${token.type}` : undefined}>
                  {token.text}
                </span>
              ))}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
});

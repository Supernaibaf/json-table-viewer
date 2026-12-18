import { useLayoutEffect, useRef } from "react";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { tags } from "@lezer/highlight";

const highlighting = HighlightStyle.define([
  { tag: [tags.keyword, tags.bool, tags.null], color: "var(--js-keyword)" },
  { tag: [tags.string, tags.regexp], color: "var(--js-string)" },
  { tag: tags.number, color: "var(--js-number)" },
  { tag: [tags.function(tags.variableName), tags.definition(tags.variableName)], color: "var(--js-function)" },
  { tag: tags.comment, color: "var(--muted-foreground)" },
]);

const editorTheme = EditorView.theme({
  "&": { height: "100%", color: "var(--foreground)", backgroundColor: "var(--card)" },
  "&.cm-focused": { outline: "2px solid var(--ring)", outlineOffset: "-2px" },
  ".cm-scroller": { overflow: "auto", fontFamily: "monospace", fontSize: "14px", lineHeight: "24px" },
  ".cm-content": { padding: "16px 0", caretColor: "var(--foreground)" },
  ".cm-line": { padding: "0 16px" },
  ".cm-gutters": {
    backgroundColor: "var(--card)",
    color: "var(--muted-foreground)",
    borderRight: "1px solid var(--border)",
  },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px" },
  ".cm-cursor": { borderLeftColor: "var(--foreground)" },
});

export function JavaScriptEditor({ value, onChange }: { value: string; onChange(code: string): void }) {
  const container = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const latest = useRef({ value, onChange });

  useLayoutEffect(() => {
    latest.current = { value, onChange };
  });

  useLayoutEffect(() => {
    if (!container.current) return;
    const editor = new EditorView({
      parent: container.current,
      state: EditorState.create({
        doc: latest.current.value,
        extensions: [
          lineNumbers(),
          javascript(),
          syntaxHighlighting(highlighting),
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          editorTheme,
          EditorView.contentAttributes.of({
            id: "transform-code",
            "aria-labelledby": "transform-code-label",
            "aria-multiline": "true",
            spellcheck: "false",
          }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            const code = update.state.doc.toString();
            if (code !== latest.current.value) latest.current.onChange(code);
          }),
        ],
      }),
    });
    view.current = editor;
    return () => {
      view.current = null;
      editor.destroy();
    };
  }, []);

  useLayoutEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value) {
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
    }
  }, [value]);

  return <div ref={container} className="js-editor min-h-0 min-w-0 flex-1 overflow-hidden rounded-lg border" />;
}

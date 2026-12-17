import Prism, { type Token } from "prismjs";
import "prismjs/components/prism-json.js";

export interface SourceToken {
  text: string;
  type?: string;
}

export function highlightJson(source: string) {
  const tokens: SourceToken[] = [];

  function append(content: string | Token | (string | Token)[], type?: string) {
    if (typeof content === "string") {
      tokens.push({ text: content, type });
    } else if (Array.isArray(content)) {
      content.forEach((child) => append(child, type));
    } else {
      append(content.content, content.type);
    }
  }

  append(Prism.tokenize(source, Prism.languages.json));
  return { tokens, lineCount: source.split(/\r\n|\r|\n/).length };
}

export type SyntaxTokenKind = "accent" | "key" | "muted" | "plain" | "string";

export interface SyntaxToken {
  readonly kind: SyntaxTokenKind;
  readonly text: string;
}

export type SyntaxLine = readonly SyntaxToken[];

function pushPlain(tokens: SyntaxToken[], text: string): void {
  if (text.length > 0) {
    tokens.push({ kind: "plain", text });
  }
}

export function tokenizeMarkdown(source: string): SyntaxLine[] {
  return source
    .trimEnd()
    .split("\n")
    .map((line) => {
      if (line.length === 0) {
        return [{ kind: "plain", text: "" }];
      }

      if (/^#{1,6}\s/.test(line)) {
        return [{ kind: "accent", text: line }];
      }

      const tokens: SyntaxToken[] = [];
      let cursor = 0;
      const inlinePattern = /(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)]+\))/g;

      if (line.startsWith("* ")) {
        tokens.push({ kind: "accent", text: "* " });
        cursor = 2;
      }

      for (const match of line.slice(cursor).matchAll(inlinePattern)) {
        const matchIndex = (match.index ?? 0) + cursor;
        pushPlain(tokens, line.slice(cursor, matchIndex));

        if (match[1]) {
          tokens.push({ kind: "key", text: match[1] });
        } else if (match[2]) {
          const splitIndex = match[2].indexOf("](");
          tokens.push({
            kind: "key",
            text: match[2].slice(0, splitIndex + 1),
          });
          tokens.push({
            kind: "string",
            text: match[2].slice(splitIndex + 1),
          });
        }

        cursor = matchIndex + match[0].length;
      }

      pushPlain(tokens, line.slice(cursor));
      return tokens;
    });
}

export function tokenizeJSON(value: unknown): SyntaxLine[] {
  const formatted = JSON.stringify(value, null, 2);
  const keyValuePattern = /^(\s*)("(?:[^"\\]|\\.)*")(: )(.*)$/;
  const stringItemPattern = /^(\s*)("(?:[^"\\]|\\.)*")(,?)$/;

  return formatted.split("\n").map((line) => {
    const keyMatch = keyValuePattern.exec(line);
    if (keyMatch) {
      const [, indent, key, colon, rest] = keyMatch;
      const tokens: SyntaxToken[] = [];
      pushPlain(tokens, indent);
      tokens.push({ kind: "key", text: key });
      tokens.push({ kind: "muted", text: colon });

      if (rest.startsWith('"')) {
        const trailingComma = rest.endsWith(",") ? "," : "";
        const stringValue = trailingComma ? rest.slice(0, -1) : rest;
        tokens.push({ kind: "string", text: stringValue });
        if (trailingComma) {
          tokens.push({ kind: "muted", text: trailingComma });
        }
      } else {
        tokens.push({ kind: "muted", text: rest });
      }

      return tokens;
    }

    const stringMatch = stringItemPattern.exec(line);
    if (stringMatch) {
      const [, indent, text, comma] = stringMatch;
      const tokens: SyntaxToken[] = [];
      pushPlain(tokens, indent);
      tokens.push({ kind: "string", text });
      if (comma) {
        tokens.push({ kind: "muted", text: comma });
      }
      return tokens;
    }

    return [{ kind: "muted", text: line }];
  });
}

import React from "react";

/**
 * Lightweight syntax highlighter — no external dependencies.
 * Supports: Rust, Python, JavaScript/TypeScript, C, Bash, SQL, CSS, JSON, Go, YAML, Dockerfile.
 * Returns React elements with colored spans.
 */

interface TokenRule {
  pattern: RegExp;
  className: string;
}

// Token class → Tailwind color class
const TOKEN_COLORS: Record<string, string> = {
  keyword: "text-garden-violet",
  type: "text-garden-cyan",
  string: "text-garden-green",
  number: "text-garden-gold",
  comment: "text-garden-text-faint italic",
  function: "text-garden-cyan",
  operator: "text-garden-rose",
  punctuation: "text-garden-text-muted",
  variable: "text-garden-gold",
  decorator: "text-garden-violet",
  builtin: "text-garden-cyan",
  property: "text-garden-text",
  tag: "text-garden-rose",
  attribute: "text-garden-gold",
};

// Language-specific keyword sets
const KEYWORDS: Record<string, string[]> = {
  rust: ["fn", "let", "mut", "const", "pub", "struct", "enum", "impl", "trait", "use", "mod", "crate", "self", "Self", "super", "return", "if", "else", "match", "for", "while", "loop", "break", "continue", "async", "await", "move", "ref", "where", "type", "as", "in", "unsafe", "extern", "dyn", "macro_rules"],
  python: ["def", "class", "import", "from", "return", "if", "elif", "else", "for", "while", "try", "except", "finally", "with", "as", "yield", "lambda", "pass", "break", "continue", "raise", "and", "or", "not", "in", "is", "None", "True", "False", "global", "nonlocal", "assert", "del", "async", "await"],
  javascript: ["function", "const", "let", "var", "return", "if", "else", "for", "while", "do", "switch", "case", "break", "continue", "try", "catch", "finally", "throw", "new", "this", "class", "extends", "import", "export", "from", "default", "async", "await", "yield", "typeof", "instanceof", "of", "in", "delete", "void", "null", "undefined", "true", "false"],
  c: ["int", "char", "float", "double", "void", "long", "short", "unsigned", "signed", "struct", "enum", "union", "typedef", "const", "static", "extern", "return", "if", "else", "for", "while", "do", "switch", "case", "break", "continue", "sizeof", "include", "define", "ifdef", "ifndef", "endif", "NULL"],
  bash: ["if", "then", "else", "elif", "fi", "for", "while", "do", "done", "case", "esac", "function", "return", "exit", "echo", "read", "local", "export", "source", "set", "unset", "in", "sudo", "apt-get", "apt", "yum", "pip", "npm", "git", "docker", "cd", "ls", "mkdir", "rm", "cp", "mv", "cat", "grep", "sed", "awk", "chmod", "chown", "curl", "wget"],
  sql: ["SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE", "ALTER", "DROP", "INDEX", "JOIN", "LEFT", "RIGHT", "INNER", "OUTER", "ON", "AND", "OR", "NOT", "NULL", "AS", "ORDER", "BY", "GROUP", "HAVING", "LIMIT", "DISTINCT", "COUNT", "SUM", "AVG", "MAX", "MIN", "LIKE", "IN", "BETWEEN", "EXISTS", "UNION", "PRIMARY", "KEY", "FOREIGN", "REFERENCES", "CASCADE", "DEFAULT", "INTEGER", "TEXT", "BOOLEAN", "VARCHAR"],
  go: ["func", "package", "import", "return", "if", "else", "for", "range", "switch", "case", "default", "break", "continue", "go", "defer", "chan", "select", "type", "struct", "interface", "map", "var", "const", "nil", "true", "false", "make", "new", "append", "len", "cap", "error", "string", "int", "bool", "byte", "float64", "int64"],
  dockerfile: ["FROM", "RUN", "CMD", "ENTRYPOINT", "COPY", "ADD", "ENV", "ARG", "EXPOSE", "WORKDIR", "USER", "VOLUME", "LABEL", "MAINTAINER", "HEALTHCHECK", "SHELL", "STOPSIGNAL", "ONBUILD", "AS"],
};

// Types per language
const TYPES: Record<string, string[]> = {
  rust: ["i8", "i16", "i32", "i64", "i128", "u8", "u16", "u32", "u64", "u128", "f32", "f64", "bool", "char", "str", "String", "Vec", "Box", "Option", "Result", "Some", "None", "Ok", "Err", "HashMap", "HashSet", "Rc", "Arc", "Mutex"],
  python: ["int", "float", "str", "bool", "list", "dict", "tuple", "set", "bytes", "type", "object", "Exception", "print", "range", "len", "enumerate", "zip", "map", "filter", "sorted", "open", "input", "super", "isinstance", "issubclass"],
  javascript: ["Array", "Object", "String", "Number", "Boolean", "Map", "Set", "Promise", "Date", "Error", "RegExp", "Symbol", "BigInt", "JSON", "Math", "console", "window", "document", "fetch", "Response", "Request", "URL", "Buffer"],
  c: ["size_t", "ssize_t", "uint8_t", "uint16_t", "uint32_t", "uint64_t", "int8_t", "int16_t", "int32_t", "int64_t", "bool", "FILE", "stdin", "stdout", "stderr", "printf", "fprintf", "sprintf", "malloc", "free", "memcpy", "strlen", "strcmp"],
};

function getLanguageRules(lang: string): TokenRule[] {
  const normalized = lang.toLowerCase().replace(/^(ts|tsx|jsx)$/, "javascript").replace(/^(sh|zsh|shell)$/, "bash").replace(/^(yml)$/, "yaml");
  const kw = KEYWORDS[normalized] ?? KEYWORDS.javascript ?? [];
  const types = TYPES[normalized] ?? [];

  // Build keyword regex
  const kwPattern = kw.length > 0 ? new RegExp(`\\b(${kw.join("|")})\\b`, "g") : null;
  const typePattern = types.length > 0 ? new RegExp(`\\b(${types.join("|")})\\b`, "g") : null;

  const rules: TokenRule[] = [];

  // Comments (// and #)
  rules.push({ pattern: /\/\/.*$/gm, className: "comment" });
  rules.push({ pattern: /#.*$/gm, className: "comment" });
  // Block comments
  rules.push({ pattern: /\/\*[\s\S]*?\*\//g, className: "comment" });

  // Strings
  rules.push({ pattern: /"(?:[^"\\]|\\.)*"/g, className: "string" });
  rules.push({ pattern: /'(?:[^'\\]|\\.)*'/g, className: "string" });
  rules.push({ pattern: /`(?:[^`\\]|\\.)*`/g, className: "string" });

  // Numbers
  rules.push({ pattern: /\b\d+\.?\d*(?:e[+-]?\d+)?\b/gi, className: "number" });
  rules.push({ pattern: /\b0x[0-9a-f]+\b/gi, className: "number" });

  // Decorators (@)
  rules.push({ pattern: /@\w+/g, className: "decorator" });

  // Types
  if (typePattern) rules.push({ pattern: typePattern, className: "type" });

  // Keywords
  if (kwPattern) rules.push({ pattern: kwPattern, className: "keyword" });

  // Function calls
  rules.push({ pattern: /\b([a-zA-Z_]\w*)\s*(?=\()/g, className: "function" });

  // Operators
  rules.push({ pattern: /[+\-*/%=<>!&|^~?:]+/g, className: "operator" });

  return rules;
}

/**
 * Highlight a single line of code, returning React elements with colored spans.
 */
export function highlightLine(line: string, lang: string): React.ReactNode {
  if (!line) return line;

  const rules = getLanguageRules(lang);

  // Find all token matches
  interface Token { start: number; end: number; className: string; text: string }
  const tokens: Token[] = [];

  for (const rule of rules) {
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags);
    let match: RegExpExecArray | null;
    while ((match = regex.exec(line)) !== null) {
      tokens.push({
        start: match.index,
        end: match.index + match[0].length,
        className: rule.className,
        text: match[0],
      });
    }
  }

  // Sort by position, then by length (longer matches win)
  tokens.sort((a, b) => a.start - b.start || b.end - a.end);

  // Remove overlapping tokens (keep first/longest)
  const filtered: Token[] = [];
  let lastEnd = 0;
  for (const token of tokens) {
    if (token.start >= lastEnd) {
      filtered.push(token);
      lastEnd = token.end;
    }
  }

  // Build React elements
  const elements: React.ReactNode[] = [];
  let pos = 0;

  for (const token of filtered) {
    // Add plain text before this token
    if (token.start > pos) {
      elements.push(line.slice(pos, token.start));
    }
    // Add highlighted token
    elements.push(
      <span key={`${token.start}-${token.end}`} className={TOKEN_COLORS[token.className] ?? ""}>
        {token.text}
      </span>
    );
    pos = token.end;
  }

  // Add remaining plain text
  if (pos < line.length) {
    elements.push(line.slice(pos));
  }

  return elements.length === 1 ? elements[0] : <>{elements}</>;
}

/**
 * Highlight a complete code block.
 */
export function highlightCode(code: string, lang: string): React.ReactNode {
  const lines = code.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && "\n"}
          {highlightLine(line, lang)}
        </React.Fragment>
      ))}
    </>
  );
}

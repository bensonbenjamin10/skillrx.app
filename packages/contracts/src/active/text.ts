// Copied from Alpha (`@alpha/content` interactive/text.ts and interactive/bundle.ts `canonicalJson`) for the active
// lesson package v1 (ADR-0008 §6). Only what the active schemas use: plain text that refuses markup and script, and
// the canonical JSON the signature and hashes are computed over. Keep byte for byte in step with Alpha.

/** Markup, script and injection shapes. Prose about maths ("x = u × 0.50 s", "mean <= 2.0") passes. */
const CODE_LIKE: readonly RegExp[] = [
  /<\s*\/?\s*[a-z!?]/i, // an HTML/XML tag, comment or processing instruction
  /&(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/i, // an HTML entity, i.e. markup by another spelling
  /\b(?:javascript|vbscript|data|file)\s*:/i, // a script or data URL
  /\bon[a-z]+\s*=/i, // an inline event handler
  /\$\{|`|=>/, // a template literal or an arrow function
  /\b(?:eval|Function|require|import|setTimeout|setInterval|fetch|XMLHttpRequest)\s*\(/, // a call into the runtime
  /\b(?:document|window|globalThis|self|process)\.[A-Za-z_$]/, // a reach into the host
  /__proto__/,
  // eslint-disable-next-line no-control-regex
  new RegExp('[\\u0000-\\u001f\\u007f\\u2028\\u2029]'), // control characters and JS line separators
];

export function codeLike(value: string): boolean {
  return CODE_LIKE.some((re) => re.test(value));
}

/** Why a plain-text string is refused, or null when it is fine (Alpha's `textProblem(value, false)`). */
export function textProblem(value: string): string | null {
  if (codeLike(value)) return 'code-like text';
  return /[{}]/.test(value) ? 'braces outside a template' : null;
}

/**
 * Canonical JSON: keys sorted by code unit at every level, no whitespace, UTF-8 with non-ASCII as itself, `undefined`
 * dropped. The content side produces the same bytes (Python: `json.dumps(v, sort_keys=True, separators=(',', ':'),
 * ensure_ascii=False)`, integers as integers).
 */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

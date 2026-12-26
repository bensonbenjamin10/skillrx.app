import ts from 'typescript';
import type { SourceFile, Violation } from './types.ts';

/**
 * The copy lint (fit-and-finish round 3, A3-09, B25): words the doctor reads in the learner app. "Block" is a retired
 * word (a note has sections), an ellipsis is one character ("…", never "...") and an apostrophe is curly ("can’t").
 *
 * The file is parsed (the TypeScript compiler), never matched with a regular expression: a regex took
 * `i > blocks.length ? 1 : i < 2` for JSX text and missed `{n} blocks left` (review, round 3). What counts as copy:
 * JSX text; strings and template literals inside JSX (children and attribute values, including both sides of a
 * conditional); and, anywhere else, a string or template with a space in it. A string that is code is never copy:
 * a module name, a type, an object key, a `case` label, or one side of a comparison (`b.type === 'block'`).
 *
 * The retired word is checked in copy only. The ellipsis and the straight apostrophe are checked in every string that
 * is not code, with or without a space ('Loading...', 'doctor\'s'): neither is ever an identifier.
 */
const RETIRED = { re: /\bblocks?\b/i, say: '"block" is retired in copy; say section, part or note' };
const MARKS = [
  { re: /\w\.\.\./, say: 'three dots; use the ellipsis "…"' },
  { re: /[A-Za-z]'[A-Za-z]/, say: 'a straight apostrophe; use the curly one "’" (A3-15)' },
];

/** Files that hold a published note's own words: a test holds each to its note. */
const QUOTED = new Set(['examples', 'note-cases', 'decision'].map((n) => `apps/website/src/data/${n}.ts`));

/** Attributes whose value is words on the screen or read aloud, whatever is in them. */
const COPY_PROPS = new Set(['title', 'label', 'accessibilityLabel', 'accessibilityHint', 'aria-label', 'placeholder', 'body', 'message', 'hint', 'chip', 'text', 'subtitle', 'heading', 'caption', 'cta']);

const COMPARISONS = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.LessThanToken, ts.SyntaxKind.GreaterThanToken,
  ts.SyntaxKind.LessThanEqualsToken, ts.SyntaxKind.GreaterThanEqualsToken, ts.SyntaxKind.InKeyword,
]);

/** A string that is code, not words: module names, types, keys, case labels, comparison operands. */
function isCode(n: ts.Node): boolean {
  const p = n.parent;
  if (!p) return false;
  if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p) || ts.isImportTypeNode(p.parent ?? p)) return true;
  if (ts.isLiteralTypeNode(p)) return true;
  if ((ts.isPropertyAssignment(p) || ts.isPropertyDeclaration(p) || ts.isPropertySignature(p) || ts.isMethodDeclaration(p)) && p.name === n) return true;
  if (ts.isElementAccessExpression(p) && p.argumentExpression === n) return true;
  if (ts.isCaseClause(p)) return true;
  if (ts.isBinaryExpression(p) && COMPARISONS.has(p.operatorToken.kind)) return true;
  if (ts.isCallExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === 'require') return true;
  return false;
}

/** The nearest JSX place a node sits in: a copy attribute, another attribute, a child expression, or none. */
function jsxPlace(n: ts.Node): 'copy' | 'attribute' | 'child' | null {
  for (let p = n.parent; p; p = p.parent) {
    if (ts.isJsxAttribute(p)) return COPY_PROPS.has(p.name.getText()) ? 'copy' : 'attribute';
    if (ts.isJsxExpression(p)) {
      if (ts.isJsxAttribute(p.parent)) continue;
      return 'child';
    }
    // A function body inside JSX (a render callback) is code again, until its own JSX.
    if (ts.isBlock(p) || ts.isSourceFile(p) || ts.isJsxElement(p) || ts.isJsxSelfClosingElement(p)) return null;
  }
  return null;
}

/** A template's text with each `${…}` as "X", so `${name}'s` still shows its apostrophe and `${n} blocks` its word. */
const templateText = (t: ts.TemplateExpression | ts.NoSubstitutionTemplateLiteral): string =>
  ts.isNoSubstitutionTemplateLiteral(t) ? t.text : t.head.text + t.templateSpans.map((s) => `X${s.literal.text}`).join('');

interface Piece {
  text: string;
  /** Words on the screen for sure (JSX text, JSX strings, or a string with a space): the retired word applies. */
  copy: boolean;
}

export function copyPieces(path: string, text: string): Piece[] {
  const kind = path.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, kind);
  const out: Piece[] = [];
  const visit = (n: ts.Node): void => {
    if (ts.isJsxText(n)) {
      if (/[A-Za-z]/.test(n.text)) out.push({ text: n.text, copy: true });
    } else if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) {
      if (!isCode(n)) {
        const words = ts.isStringLiteral(n) ? n.text : templateText(n);
        const place = jsxPlace(n);
        const copy = place === 'copy' || place === 'child' || / /.test(words);
        out.push({ text: words, copy });
      }
      if (ts.isTemplateExpression(n)) n.templateSpans.forEach((s) => visit(s.expression));
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(source);
  return out;
}

export function copyWords(f: SourceFile): Violation[] {
  // The website's components too (ADR-0020). Its stored examples (QUOTED) quote a published note word
  // for word, straight apostrophes included, so they are data, not copy.
  const copy = /^apps\/learner\/.+\.tsx?$/.test(f.path) || (/^apps\/website\/(app|src)\/.+\.tsx?$/.test(f.path) && !QUOTED.has(f.path));
  if (!copy || /\.test\.tsx?$/.test(f.path)) return [];
  const pieces = copyPieces(f.path, f.text);
  const out: Violation[] = [];
  const report = (say: string, hit: Piece | undefined) => hit && out.push({ rule: 'copy', path: f.path, message: `${say}: "${hit.text.trim().slice(0, 60)}"` });
  report(RETIRED.say, pieces.find((p) => p.copy && RETIRED.re.test(p.text)));
  for (const m of MARKS) report(m.say, pieces.find((p) => m.re.test(p.text)));
  return out;
}

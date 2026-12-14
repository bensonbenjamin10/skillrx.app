import data from './listen-lexicon.json';

/**
 * Listen mode's pronunciation lexicon (R1-25, plan §1.7): display text → spoken text, before any voice sees it, the same
 * for every voice. "Rx" is always "Rex" (canon 07). The data is `listen-lexicon.json` beside this file, edited by the
 * content head; the reading line keeps the note's own words, so only `spoken` changes. Pure.
 */
export interface LexiconEntry {
  /** The text as notes write it. Exactly one of `write` and `pattern`. */
  write?: string;
  /** A regular expression (Unicode), for forms a literal cannot say (ranges). `say` may use $1. */
  pattern?: string;
  say: string;
  /** `write` only as a whole word: no letter or digit right before or after it. */
  word?: boolean;
  why?: string;
}

export interface Lexicon {
  /** Raised by one with every edit: a live note's stored script is rebuilt when it rises (never when it falls). */
  version: number;
  entries: readonly LexiconEntry[];
}

interface Rule {
  re: RegExp;
  say: string;
  literal: boolean;
}
export interface CompiledLexicon {
  readonly rules: readonly Rule[];
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALNUM = /[\p{L}\p{N}]/u;

/** What is wrong with a lexicon, one line each; empty when it can be used. */
export function lexiconIssues(x: unknown): string[] {
  const entries = (x as { entries?: unknown } | null)?.entries;
  if (!Array.isArray(entries)) return ['the lexicon has no `entries` list'];
  const out: string[] = [];
  const version = (x as { version?: unknown }).version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1 || version > 32000) out.push('the lexicon needs a whole-number `version` from 1');
  const seen = new Set<string>();
  entries.forEach((e: Partial<LexiconEntry> | null, i) => {
    const at = `entry ${i + 1}`;
    if (!e || typeof e !== 'object') {
      out.push(`${at} is not an object`);
      return;
    }
    if ((typeof e.write === 'string') === (typeof e.pattern === 'string')) out.push(`${at} needs exactly one of "write" and "pattern"`);
    if (typeof e.say !== 'string' || !e.say.trim()) out.push(`${at} says nothing`);
    if (e.write !== undefined && (typeof e.write !== 'string' || !e.write.trim())) out.push(`${at} writes nothing`);
    if (e.word !== undefined && typeof e.word !== 'boolean') out.push(`${at}: "word" is true or false`);
    if (e.pattern !== undefined && e.word !== undefined) out.push(`${at}: "word" is for "write" only`);
    if (typeof e.pattern === 'string') {
      try {
        new RegExp(e.pattern, 'gu');
      } catch {
        out.push(`${at}: the pattern is not a valid regular expression`);
      }
    }
    const key = e.write ?? e.pattern ?? '';
    if (seen.has(key)) out.push(`${at}: "${key}" is listed twice`);
    seen.add(key);
  });
  return out;
}

/** The lexicon as rules, in its order. Throws on a lexicon with issues (a bad file never reaches a voice). */
export function compileLexicon(lex: Lexicon): CompiledLexicon {
  const issues = lexiconIssues(lex);
  if (issues.length) throw new Error(`listen lexicon: ${issues.join('; ')}`);
  return {
    rules: lex.entries.map((e) =>
      e.pattern !== undefined
        ? { re: new RegExp(e.pattern, 'gu'), say: e.say, literal: false }
        : { re: new RegExp(e.word ? `(?<![\\p{L}\\p{N}])${escape(e.write!)}(?![\\p{L}\\p{N}])` : escape(e.write!), 'gu'), say: e.say, literal: true },
    ),
  };
}

/**
 * The spoken form of `text`: every rule in order, then spaces made tidy. A literal's replacement gets a space where it
 * would otherwise touch a letter or digit ("38°C" → "38 degrees Celsius"; "Rx's" → "Rex's").
 */
export function speak(text: string, lex: CompiledLexicon): string {
  let out = text;
  for (const r of lex.rules) {
    out = r.literal
      ? out.replace(r.re, (m: string, offset: number, whole: string) => {
          const before = whole[offset - 1];
          const after = whole[offset + m.length];
          const pre = before !== undefined && ALNUM.test(before) && ALNUM.test(r.say[0] ?? '') ? ' ' : '';
          const post = after !== undefined && ALNUM.test(after) && ALNUM.test(r.say[r.say.length - 1] ?? '') ? ' ' : '';
          return `${pre}${r.say}${post}`;
        })
      : out.replace(r.re, r.say);
  }
  return out
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:!?)\]])/g, '$1')
    .replace(/([([])\s+/g, '$1')
    .trim();
}

/** The lexicon file, as data (for its hash). */
export const LISTEN_LEXICON_DATA: Lexicon = data as Lexicon;
/** The lexicon in use. */
export const LISTEN_LEXICON: CompiledLexicon = compileLexicon(LISTEN_LEXICON_DATA);

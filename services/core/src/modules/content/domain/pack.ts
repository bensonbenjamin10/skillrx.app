import type { PackState } from '@skillrx/contracts';
import { canonicalJson } from './document';
import { draftOf, liveOf, type TopicState } from './model';

/** Where a pack note stands against the stored topic (`PackState`, `@skillrx/contracts` content-pack.ts). */
export function packState(s: TopicState | null, contentHash: string): PackState {
  if (!s) return 'new';
  if (liveOf(s)?.contentHash === contentHash) return 'live';
  const draft = draftOf(s);
  if (draft) return draft.contentHash === contentHash ? 'waiting' : 'draft_open';
  return s.versions.some((v) => v.contentHash === contentHash) ? 'earlier' : 'changed';
}

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === 'object' && !Array.isArray(x);
const isSpan = (x: unknown): x is Obj & { text: string } => isObj(x) && typeof x.text === 'string' && !('id' in x);

/**
 * A document with its concepts taken out: declarations, the concepts questions name, and the `concept` mark on spans.
 * A link splits a run of words into spans, so runs whose other marks agree are joined again, and a single unmarked
 * run is its plain words.
 */
function withoutConcepts(value: unknown): unknown {
  if (Array.isArray(value)) {
    if (!value.length || !value.every(isSpan)) return value.map(withoutConcepts);
    const runs: Array<{ marks: string; span: Obj & { text: string } }> = [];
    for (const { concept: _concept, ...span } of value) {
      const { text, ...rest } = span as Obj & { text: string };
      const marks = canonicalJson(rest);
      const last = runs.at(-1);
      if (last?.marks === marks) last.span = { ...last.span, text: last.span.text + text };
      else runs.push({ marks, span: { ...rest, text } });
    }
    return runs.length === 1 && runs[0]!.marks === '{}' ? runs[0]!.span.text : runs.map((r) => r.span);
  }
  if (!isObj(value)) return value;
  return Object.fromEntries(Object.entries(value).filter(([k]) => k !== 'concepts').map(([k, v]) => [k, withoutConcepts(v)]));
}

/** Whether two documents say the same thing word for word, and differ at most in concepts and concept links. */
export const sameButConcepts = (a: unknown, b: unknown): boolean => canonicalJson(withoutConcepts(a)) === canonicalJson(withoutConcepts(b));

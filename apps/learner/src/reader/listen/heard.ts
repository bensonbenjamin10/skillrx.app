import type { OptionKey } from '@skillrx/contracts';

/**
 * What a spoken answer picked (R1-162; server plan §5, v2 L1): the doctor may say the letter on screen ("B", "option
 * B"), its number ("2", "two", "option two", "number two") or the option's words. Pure; ambiguous words pick nothing,
 * so the app asks again rather than guess.
 */
const NUMBERS: Record<string, string> = { one: '1', won: '1', two: '2', to: '2', too: '2', three: '3', tree: '3', four: '4', for: '4', five: '5' };
const LETTERS: Record<string, OptionKey> = { a: 'A', ay: 'A', b: 'B', be: 'B', bee: 'B', c: 'C', see: 'C', sea: 'C', d: 'D', dee: 'D', e: 'E' };
const FILLER = new Set(['option', 'number', 'answer', 'is', 'the', 'its', 'i', 'think', 'say', 'letter', 'um', 'uh']);

const words = (s: string): string[] =>
  s
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

export function heardOption(said: string, keys: Readonly<Record<string, OptionKey>>, options: ReadonlyArray<{ key: OptionKey; text: string }>): OptionKey | null {
  const all = words(said);
  const short = all.filter((w) => !FILLER.has(w));
  // A lone number or letter ("two", "option B").
  if (short.length === 1) {
    const w = short[0]!;
    const n = /^[1-9]$/.test(w) ? w : NUMBERS[w];
    if (n && keys[n]) return keys[n]!;
    const l = LETTERS[w];
    if (l && options.some((o) => o.key === l)) return l;
  }
  // The option's words: the one option with the most of its meaningful words said, if it is alone at the top.
  const heard = new Set(all);
  const scores = options.map((o) => new Set(words(o.text).filter((w) => w.length > 3 && heard.has(w))).size);
  const best = Math.max(...scores);
  if (best < 1) return null;
  const top = options.filter((_, i) => scores[i] === best);
  return top.length === 1 ? top[0]!.key : null;
}

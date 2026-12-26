import { type ClaimCheck, type UpdateClaim, type UpdateDocument, updateLines, WRONG_OPTION } from '@skillrx/contracts';

/**
 * The check no model does (ADR-0038 §4): a claim's quote must be in the original, letter for letter once spaces and
 * marks are set aside (a PDF breaks lines and words where it likes), every number a claim writes must be in its quote,
 * and every number the update writes must be in a quote. What the machine cannot be sure of is `look`: the doctor who
 * signs off reads it in the original.
 */

/**
 * Letters, digits and the signs that change a number's meaning. A minus is kept only where it opens a number ("-2.5",
 * never the dash of "60-65"), so a fall is not taken for a rise.
 */
const squash = (s: string): string =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/(\d),(?=\d{3}\b)/g, '$1')
    .replace(/(\d)\s*[·]\s*(\d)/g, '$1.$2')
    .replace(/(^|[\s([,;:=])[-−–‐‑](?=\.?\d)/g, '$1~')
    .replace(/[^\p{L}\p{N}.%<>≥≤~]/gu, '')
    .replace(/\.(?!\d)/g, '');

/** A shorter quote than this proves nothing: it may be anywhere. */
const QUOTE_LEAST = 12;

export const quoteFound = (quote: string, original: string): boolean => {
  const q = squash(quote);
  if (q.length < QUOTE_LEAST) return false;
  const all = squash(original);
  // A quote that begins at a number the original opens with a minus has left the minus out.
  for (let at = all.indexOf(q); at !== -1; at = all.indexOf(q, at + 1)) if (!/^[\d.]/.test(q) || all[at - 1] !== '~') return true;
  return false;
};

const WORDS: Record<string, string> = { zero: '0', none: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10', eleven: '11', twelve: '12' };

/** The numbers written in digits: "3,000" and "3000" are one; "1.0" and "1" are one. */
export function numbersOf(text: string): string[] {
  const found = text.normalize('NFKC').replace(/(\d)[,\s\u00a0](?=\d{3}\b)/g, '$1').replace(/(\d)·(\d)/g, '$1.$2').match(/\d+(?:\.\d+)?/g) ?? [];
  return found.map((n) => (n.includes('.') ? String(Number(n)) : n.replace(/^0+(?=\d)/, '')));
}
/** Whether a line says this number, in digits or in a word the check counts. */
export const saysNumber = (line: string, n: string): boolean => numbersOf(line).includes(n) || wordNumbers(line, 3).includes(n);
/** The numbers written as words. "One", "two" and "none" mostly count nothing ("one of these"): `from` leaves them out. */
const wordNumbers = (text: string, from: number): string[] => (text.toLowerCase().match(/[a-z]+/g) ?? []).flatMap((w) => (WORDS[w] && Number(WORDS[w]) >= from ? [WORDS[w]] : []));
/** Whether words write a number, in digits or in a word, that the old words did not. */
export const addsNumber = (words: string, old: string): boolean => {
  const had = numbersIn([old]);
  return [...numbersOf(words), ...wordNumbers(words, 2)].some((n) => !had.has(n));
};
const numbersIn = (sources: readonly string[]): Set<string> => {
  const have = new Set<string>();
  for (const s of sources) {
    for (const n of numbersOf(s)) have.add(n);
    for (const n of wordNumbers(s, 0)) have.add(n);
  }
  return have;
};

/** What the second reader (ai) doubted: a claim by its id, or a line of the update by its words. */
export interface Doubt {
  claimId: string | null;
  words: string;
  why: string;
}

const NOT_FOUND = 'These words were not found in the original';
const NOT_QUOTED = 'not in the words quoted';
/** Whether what is wrong with a claim is the words copied from the original, not what is said of them. */
export const quoteAtFault = (c: ClaimCheck): boolean => c.why === NOT_FOUND || c.why.includes(NOT_QUOTED);
/** Whether a doubt of an earlier reading is about this line, which still says the same. A quote or a number at fault is looked up again, not remembered. */
export const sameDoubt = (c: ClaimCheck, line: { claimId: string | null; words: string }): boolean =>
  c.state === 'look' && !quoteAtFault(c) && (line.claimId ? c.id === line.claimId && c.text === line.words : c.id.startsWith('line-') && c.text === short(line.words));
const checkOf = (c: UpdateClaim, state: ClaimCheck['state'], why: string): ClaimCheck => ({ id: c.id, text: c.text, state, why, quote: c.quote, url: c.url, sourceName: c.sourceName });

function oneClaim(c: UpdateClaim, originals: ReadonlyMap<string, string>, doubt: Doubt | undefined): ClaimCheck {
  if (!c.quote || !c.url) return checkOf(c, 'unsourced', 'No original is attached');
  const original = originals.get(c.url);
  if (original === undefined) return checkOf(c, 'look', 'The original could not be opened by the checker');
  if (!quoteFound(c.quote, original)) return checkOf(c, 'look', NOT_FOUND);
  const have = numbersIn([c.quote]);
  const stray = [...numbersOf(c.text), ...wordNumbers(c.text, 2)].find((n) => !have.has(n));
  // "-2.5" in the claim needs a "-2.5" in the quote.
  const said = squash(c.quote);
  const fall = squash(c.text).match(/~\.?\d+(?:\.\d+)?/g)?.find((n) => !said.includes(n));
  if (fall) return checkOf(c, 'look', `${fall.replace('~', '−')} is ${NOT_QUOTED}: look at its sign`);
  if (stray) return checkOf(c, 'look', `${stray} is ${NOT_QUOTED}`);
  if (doubt) return checkOf(c, 'look', doubt.why);
  return checkOf(c, 'supported', `In ${c.sourceName}’s own words`);
}

/**
 * Every claim checked, then what the update says beyond its claims: a number no quote holds (`number-…`), and a line
 * the second reader doubted (`line-…`). Every one is listed: a check that is cut short must never look like a clean one.
 */
export function checkClaims(d: UpdateDocument, originals: ReadonlyMap<string, string>, doubts: readonly Doubt[] = []): ClaimCheck[] {
  const claims = d.claims.map((c) => oneClaim(c, originals, doubts.find((x) => x.claimId === c.id)));
  const have = numbersIn([...d.claims.flatMap((c) => (c.quote ? [c.quote] : [])), d.source.title, d.source.name, d.source.publishedOn]);
  const loose = new Map<string, string>();
  // A wrong option is meant to be wrong: the doctor who signs off reads it, and no quote is asked for its numbers.
  for (const { words: line } of updateLines(d).filter((l) => l.where !== WRONG_OPTION)) for (const n of [...numbersOf(line), ...wordNumbers(line, 3)]) if (!have.has(n) && !loose.has(n)) loose.set(n, line);
  const extra = (id: string, text: string, why: string): ClaimCheck => ({ id, text, state: 'look', why, quote: null, url: d.source.url, sourceName: d.source.name });
  return [
    ...claims,
    ...[...loose].map(([n, line]) => extra(`number-${n.replace('.', '-')}`, short(line), `No claim gives a source for ${n}`)),
    ...doubts.filter((x) => x.claimId === null).map((x) => extra(`line-${markOf(`${x.words}\n${x.why}`)}`, short(x.words), x.why)),
  ];
}
/** A short mark of some words: another doubt never takes the id, and so the tick, of one the doctor has read. */
const markOf = (s: string): string => {
  let h = 0xcbf29ce484222325n;
  for (const c of s) h = BigInt.asUintN(64, (h ^ BigInt(c.codePointAt(0)!)) * 0x100000001b3n);
  return h.toString(36);
};
export const short = (s: string): string => (s.length > 200 ? `${s.slice(0, 199).trimEnd()}…` : s);

export const waiting = (claims: readonly ClaimCheck[]) => ({ look: claims.filter((c) => c.state === 'look').length, unsourced: claims.filter((c) => c.state === 'unsourced').length });

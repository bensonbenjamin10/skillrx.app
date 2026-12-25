import { type ClaimCheck, type PlaceFound, type UpdateDocument, type UpdatePlace, updatePlaces } from '@skillrx/contracts';
import { numbersOf, quoteAtFault, saysNumber, short } from './claims';

/** A doctor changes a few places at a time: more than these is the whole update, which is sent back instead. */
const PLACES_MAX = 6;
/** How many of a claim's own words a place must share to be about it, with one of its numbers and without. */
const SHARED = { withNumber: 0.3, without: 0.6 } as const;

const wordsIn = (s: string): Set<string> => new Set(s.toLowerCase().match(/[\p{L}]{4,}/gu) ?? []);

/** Where the update says a line the check names: the very words, or the pieces a line was put together from. */
function piecesOf(line: string, places: readonly PlaceFound[]): PlaceFound[] {
  const same = places.filter((p) => short(p.words) === line);
  if (same.length) return same;
  // A line cut short is known by its beginning.
  const stem = line.replace(/…$/, '');
  const inside = places.filter((p) => p.words.length > 2 && (stem.includes(p.words) || (stem !== line && p.words.startsWith(stem.slice(0, 120)))));
  const longest = inside.reduce<PlaceFound | null>((a, b) => (!a || b.words.length > a.words.length ? b : a), null);
  return inside.filter((p) => p.group === longest!.group);
}

/** Where the update says what a claim says, by its numbers and its words. */
function speaking(text: string, places: readonly PlaceFound[]): PlaceFound[] {
  const [numbers, own] = [new Set(numbersOf(text)), wordsIn(text)];
  const share = (p: PlaceFound) => [...wordsIn(p.words)].filter((w) => own.has(w)).length / Math.max(1, own.size);
  return places
    .map((p) => ({ p, n: share(p), number: numbersOf(p.words).some((x) => numbers.has(x)) }))
    .filter(({ n, number }) => n >= (number ? SHARED.withNumber : SHARED.without))
    .sort((a, b) => b.n - a.n)
    .slice(0, PLACES_MAX)
    .map(({ p }) => p);
}

/**
 * For each claim the doctor must look at, the places whose words they may change to put it right, in reading order
 * (ADR-0043). None for the check of the whole update: that one is read, not rewritten.
 */
export function placesOf(d: UpdateDocument, claims: readonly ClaimCheck[]): Record<string, UpdatePlace[]> {
  const all = updatePlaces(d);
  const page = all.filter((p) => !p.at.startsWith('claim.'));
  const out: Record<string, UpdatePlace[]> = {};
  for (const c of claims) {
    if (c.state !== 'look') continue;
    const claim = d.claims.find((x) => x.id === c.id);
    const number = /^number-(.+)$/.exec(c.id)?.[1]?.replace('-', '.');
    const found = claim ? speaking(c.text, page) : number ? page.filter((p) => saysNumber(p.words, number)).slice(0, PLACES_MAX) : piecesOf(c.text, page);
    // The claim itself is what the check reads again, so it is always among them; its quote only when that is what is wrong.
    const own = claim ? all.filter((p) => p.at === `claim.${c.id}.text` || (quoteAtFault(c) && p.at === `claim.${c.id}.quote`)) : [];
    const kept = new Set([...found, ...own]);
    if (kept.size) out[c.id] = all.filter((p) => kept.has(p)).map(({ at, where, words, max }) => ({ at, where, words, max }));
  }
  return out;
}

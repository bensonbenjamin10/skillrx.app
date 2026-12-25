import type { ClaimCheck, SecondReading } from '@skillrx/contracts';
import type { StoredUpdate } from './model';

type Draft = NonNullable<StoredUpdate['draft']>;

/** A second reading that has not ended after this long was cut off (a restart): it is missing, not running. */
const CUT_OFF_MS = 10 * 60_000;

const ALL_OF_IT = (d: Draft): ClaimCheck => ({
  id: 'second-reading',
  text: 'Every line of the update, against the original',
  state: 'look',
  why: 'The second reading could not be made. Only the quotes and numbers were checked, so read the whole update beside the original',
  quote: null,
  url: d.document.source.url,
  sourceName: d.document.source.name,
});

/**
 * What stands between a draft and its sign-off now: the second reading's state, and the checks. When that reading is
 * missing, reading every line is a check of its own that the signing doctor ticks, wherever they sign.
 */
export function standingOf(d: Draft, now: Date): { reading: SecondReading; claims: ClaimCheck[] } {
  const reading = d.reading === 'running' && now.getTime() - d.at.getTime() > CUT_OFF_MS ? 'missing' : d.reading;
  return { reading, claims: reading === 'missing' ? [ALL_OF_IT(d), ...d.claims] : d.claims };
}

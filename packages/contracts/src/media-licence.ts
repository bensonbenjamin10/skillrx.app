import { z } from 'zod';
import { MEDIA_LICENCES, type MediaLicence, MediaSource, noDerivatives, SIMULATED_CREDIT } from './content-media';

/**
 * The content head decides which picture or video goes in; the library records, it never refuses on licence
 * (Benson, 14 Dec 2026; ADR-0024). A licence we know by name is recorded as that. Any other is recorded as
 * `agreement` with the reference `LEGAL-PENDING` and the source's own words in `stated`, which is how the image
 * register lists what the legal team still has to clear.
 */

/** The agreement reference of an entry the legal team has not cleared yet. */
export const LEGAL_PENDING = 'LEGAL-PENDING';

/** An entry waiting for the legal team: recorded, usable in a draft, listed in the register as "needs clearance". */
export const needsClearance = (s: { licence: string; agreement?: string | undefined }): boolean => s.licence === 'agreement' && s.agreement === LEGAL_PENDING;

const WORDS: ReadonlyArray<readonly [RegExp, string]> = [
  [/creative[\s-]+commons/g, 'cc'],
  [/share[\s-]*alike/g, 'sa'],
  [/non[\s-]*commercial/g, 'nc'],
  [/no[\s-]*deriv(ative)?s?/g, 'nd'],
  [/attribution/g, 'by'],
  [/\b(international|unported|universal|licen[cs]e|deed)\b/g, ' '],
];
const ALIASES: Readonly<Record<string, MediaLicence>> = { 'cc0-1.0': 'cc0', 'cc-zero': 'cc0', 'cc-0': 'cc0', 'cc-0-1.0': 'cc0' };

/**
 * The licence on our list that a person's words name exactly ("CC BY-SA 4.0", "Creative Commons Attribution 4.0
 * International", "cc-by-sa-4.0", "Public domain"), or null. Only an exact name matches: an older version, a licence
 * with a condition added, or anything we cannot read is null, and is then recorded for clearance, never guessed.
 */
export function knownLicence(stated: string): MediaLicence | null {
  let t = stated.normalize('NFKC').toLowerCase();
  for (const [from, to] of WORDS) t = t.replace(from, to);
  const key = t.split(/[\s_-]+/).filter(Boolean).join('-');
  const hit = (MEDIA_LICENCES as readonly string[]).includes(key) ? (key as MediaLicence) : ALIASES[key];
  return hit ?? null;
}

/**
 * A source as the content head states it on the admin connector: the same fields as a recorded source, with the
 * licence in the source's own words (at most 120 characters). `recordedSource` turns it into what the library keeps.
 */
export const StatedSource = MediaSource.omit({ licence: true, stated: true }).extend({
  licence: z.string().trim().min(1, 'say what licence the source states, in its own words if it is not one of ours').max(120),
});
export type StatedSource = z.infer<typeof StatedSource>;

/** What the library keeps for a stated source: the licence by name when we know it, else marked for clearance. */
export function recordedSource(s: StatedSource): MediaSource {
  const { licence, ...rest } = s;
  const known = knownLicence(licence);
  if (known && known !== 'agreement') return { ...rest, licence: known };
  return { ...rest, licence: 'agreement', agreement: rest.agreement ?? LEGAL_PENDING, ...(known ? {} : { stated: licence }) };
}

/** Stated words that name a no-derivatives licence of any version ("CC BY-ND 2.0", "Attribution-NoDerivs"). */
const statedNoDerivatives = (stated: string | undefined): boolean => !!stated && /(^|[\s-])nd([\s-]|$)|no[\s-]*deriv/i.test(stated);

/**
 * What a picture's recorded source must say to be a whole record (the same pairs the note's validator checks,
 * ADR-0008 §3). None of these turns a picture away for its licence or its host: that is the content head's call
 * (ADR-0024). The import route checks it, and the admin connector's preview, so a problem is said before confirm.
 */
export function pictureSourceProblem(s: MediaSource): string | null {
  if (s.licence === 'youtube-embed' || s.origin === 'youtube') return 'youtube-embed is only for a video';
  if (s.licence === 'agreement' && !s.agreement) return 'an agreement licence names the agreement';
  if (s.licence !== 'agreement' && s.agreement) return 'only an agreement licence names an agreement; leave `agreement` out, or state the licence as the agreement';
  if (s.origin === 'redrawn' && !s.redrawnFrom) return 'a redrawn picture says what it was redrawn from';
  if ((noDerivatives(s.licence) || statedNoDerivatives(s.stated)) && (s.origin === 'redrawn' || s.origin === 'generated'))
    return 'a no-derivatives picture is shown as it is; a redraw or a generated picture is our own (licence own)';
  if (s.origin === 'generated' && s.licence !== 'own') return 'a generated picture is our own (licence own)';
  if (s.origin === 'generated' && !SIMULATED_CREDIT.test(s.credit)) return 'a generated picture\'s credit says "Simulated"';
  return null;
}

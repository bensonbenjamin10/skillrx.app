import type { UpdateCard, UpdateKind } from '@skillrx/contracts';

/** The words daily updates say, in one place (boards of 25 Dec 2026). */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const INDIA_MS = 330 * 60_000;

/** "11 Dec 2026", from a day as the server writes it. */
export function dayWords(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}
/** The day in India a moment falls on. */
export const momentWords = (iso: string): string => dayWords(new Date(Date.parse(iso) + INDIA_MS).toISOString().slice(0, 10));

const KIND: Record<UpdateKind, string> = { guideline: 'Guideline', trial: 'Trial', approval: 'New approval' };
/** The word over a title: India's own first, then what it is. */
export const kickerOf = (u: Pick<UpdateCard, 'kind' | 'india'>): string => (u.india ? 'India' : KIND[u.kind]);

/** "WHO, 11 Dec 2026. 3 min": under a card's title. */
export const cardMeta = (u: Pick<UpdateCard, 'source' | 'minutes'>): string => `${u.source.name}, ${dayWords(u.source.publishedOn)}. ${u.minutes} min`;

/** "WHO, 11 Dec 2026. 3 min read. Checked by A. Rao, MD, 25 Dec 2026": under the open update's title. */
export const articleMeta = (u: { source: { name: string; publishedOn: string }; minutes: number; checkedBy: string; checkedAt: string }): string =>
  `${cardMeta(u)} read. Checked by ${u.checkedBy}, ${momentWords(u.checkedAt)}`;

export const CORRECTED_SINCE = 'Corrected since you read it';
/** What a card says first to a screen reader when it is so. */
export const correctedSaid = (u: Pick<UpdateCard, 'correctedSinceRead'>): string => (u.correctedSinceRead ? `${CORRECTED_SINCE}. ` : '');

export const MEDIA_WORDS = { film: 'Video', animation: 'Animation' } as const;

/** "0:40" */
export const lengthWords = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`;

export type Filter = 'all' | UpdateKind | 'india' | 'saved';
export const FILTERS: ReadonlyArray<{ id: Filter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'guideline', label: 'Guidelines' },
  { id: 'trial', label: 'Trials' },
  { id: 'approval', label: 'Approvals' },
  { id: 'india', label: 'India' },
  { id: 'saved', label: 'Saved' },
];
export const matches = (u: Pick<UpdateCard, 'kind' | 'india' | 'saved'>, f: Filter): boolean => (f === 'all' ? true : f === 'india' ? u.india : f === 'saved' ? u.saved : u.kind === f);

/** What an empty filter says. */
export const noneOf = (f: Filter, subject: string): string =>
  f === 'saved' ? 'Nothing saved yet. Tap the bookmark on an update to keep it here.' : f === 'india' ? `Nothing new from India in ${subject} yet.` : `No ${(FILTERS.find((x) => x.id === f)?.label ?? 'updates').toLowerCase()} in ${subject} yet.`;

export const headingOf = (subject: string): string => (subject ? `New in ${subject}` : 'New for you');
export const endOf = (subject: string): string => `That is everything new in ${subject || 'your subject'} from the last three months.`;

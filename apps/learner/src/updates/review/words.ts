import { ApiCallError } from '@skillrx/api-client';
import type { AdminUpdateSummary, ClaimCheck, EngineDay, SecondReading } from '@skillrx/contracts';
import { isNetworkError } from '../../states/failure';
import { dayWords, momentWords } from '../words';

const n = (count: number, one: string, many: string): string => `${count} ${count === 1 ? one : many}`;

/** What stands over the claims (board Approve): what still stops this update from going out. */
export function checkHeading(claims: readonly ClaimCheck[], read: ReadonlySet<string>, reading: SecondReading): { title: string; body: string } {
  const bare = claims.filter((c) => c.state === 'unsourced').length;
  const left = claims.filter((c) => c.state === 'look' && !read.has(c.id)).length;
  if (bare) return { title: `${n(bare, 'claim needs', 'claims need')} the original text`, body: 'Nothing in the original was found for them. It cannot be published until they are written again: send it back and say what is missing.' };
  if (reading === 'running') return { title: 'The second reading is under way', body: 'Another reader is going through every line against the original. It takes a minute or two, and this page looks again by itself. You can publish when it is done.' };
  if (left) return { title: `Read ${n(left, 'claim', 'claims')} in the original`, body: 'The check could not be sure of these. Open the original, find each one, and tick it. The rest were found word for word.' + (reading === 'missing' ? ' The second reading could not be made, so every line needs your own eyes.' : '') };
  if (reading === 'missing') return { title: 'You read every line in the original', body: 'The second reading could not be made, so this rests on your own reading. Publishing puts your name on it.' };
  return { title: 'Every claim is in the original', body: 'The second reading found nothing else to ask. Read the update as a doctor would. Publishing puts your name on it.' };
}

/** Whether the doctor who signs may publish: the server decides again. */
export const readyToPublish = (claims: readonly ClaimCheck[], read: ReadonlySet<string>, reading: SecondReading): boolean => reading !== 'running' && claims.every((c) => c.state === 'supported' || (c.state === 'look' && read.has(c.id)));

/** One line on where an update stands, in the admin's list. */
export function standingOf(u: AdminUpdateSummary): string {
  if (u.draft?.state === 'sentBack') return `Sent back: ${u.draft.sentBackFor}`;
  if (u.draft) {
    const { unsourced, look } = u.draft;
    const over = u.live ? 'A new version. ' : '';
    if (u.draft.secondReading === 'running') return `${over}The second reading is under way`;
    return over + (unsourced ? `${n(unsourced, 'claim needs', 'claims need')} the original` : look ? `${n(look, 'claim', 'claims')} to read in the original` : 'Every claim is in the original');
  }
  if (u.withdrawn) return `Withdrawn ${momentWords(u.withdrawn.at)}: ${u.withdrawn.reason}`;
  return u.live ? `Checked by ${u.live.checkedBy}, ${momentWords(u.live.checkedAt)}` : '';
}

/** The engine's last days in a line each. */
export const engineLine = (d: EngineDay): string => `${dayWords(d.day)}, ${d.specialtyId.replace(/-/g, ' ')}: ${d.state === 'running' ? 'reading now' : d.note}`;

/** Why an admin's action did not go through: the server's own sentence says what to do. */
export function whyNot(e: unknown): string {
  if (isNetworkError(e)) return 'Can’t reach SkillRx right now. Nothing changed.';
  return e instanceof ApiCallError && ['CONFLICT', 'VALIDATION_FAILED', 'NOT_FOUND'].includes(e.code) ? e.message : 'Something went wrong. Nothing changed. Try again.';
}

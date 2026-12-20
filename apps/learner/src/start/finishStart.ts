import type { PathProfile } from '@skillrx/contracts';
import type { Href } from 'expo-router';
import type { SessionValue } from '../session/context';
import { deviceTimeZone } from '../first-win/reminder';
import { primeOnboarding } from '../onboarding/useOnboarding';
import { markSavingStart, setStartDraft, startDraft, type StartDraft } from './draft';

/** Her plan could not be saved: her answers stay on the device, and her plan screen asks her to try again. */
export const SAVE_AGAIN: Href = '/start/plan';
/** A profile read slower than this is treated as failed: she is asked to try again, never left on "Checking…". */
const READ_WAIT_MS = 8000;

export interface Finished {
  to: Href;
  /**
   * Her answers are saved: the caller clears them (clearStartDraft) once it has left, never before, so the screen
   * she is on is not emptied under her on the way out.
   */
  saved: boolean;
}

/** A finished profile that already holds these answers: an earlier save that reached the server, its answer lost. */
const holds = (p: PathProfile, d: StartDraft) =>
  p.segment === d.segment && p.dailyMinutes === d.minutes && (d.examId === null || p.examId === d.examId) && (d.date === null || p.targetDate === d.date);

/**
 * After the code checks, a doctor who came through the opening (ADR-0034 §3): her answers are saved in one profile
 * save, then her name if she gave one, and her free note opens. A number that already has a different plan keeps it
 * (§4): nothing is sent, and Today opens (R1-260 asks there whether to use the new answers, so they stay on the device).
 *
 * The profile is sent only once the server has said it is not finished: a finished profile takes a save as a switch of
 * goal, so an unread profile is never written. When the read or the save fails her answers are kept and still owed
 * (`markSavingStart(true)`); her plan screen tries again, which reads the profile first again.
 */
export async function finishStart(client: SessionValue['client'], doctorId: string): Promise<Finished> {
  const d = startDraft();
  markSavingStart(true);
  if (!d.segment) {
    markSavingStart(false);
    return { to: '/', saved: false };
  }
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), READ_WAIT_MS));
  const read = await Promise.race([client.path.getProfile().catch(() => null), timeout]);
  if (!read) return { to: SAVE_AGAIN, saved: false };
  const done = !!read.profile?.completedAt;
  if (done && !holds(read.profile!, d)) {
    markSavingStart(false);
    setStartDraft({ awaitingChoice: true });
    await primeOnboarding(client, doctorId).catch(() => null);
    return { to: '/today', saved: false };
  }
  if (!done) {
    try {
      await client.path.updateProfile({
        segment: d.segment,
        residencyYear: d.residencyYear,
        specialtyId: d.specialtyId,
        ...(d.examId ? { examId: d.examId } : {}),
        ...(d.date ? { targetDate: d.date } : {}),
        dailyMinutes: d.minutes,
        complete: true,
        timezone: deviceTimeZone(),
      });
    } catch {
      return { to: SAVE_AGAIN, saved: false };
    }
  }
  markSavingStart(false);
  const name = d.name.trim();
  // The name is a greeting, not the plan: a refusal here never stops her first note. Sent only with the plan it came
  // with: a profile that already held these answers keeps the name it has.
  if (name && !done) await client.identity.updateMe({ displayName: name }).catch(() => undefined);
  // The onboarding cache is loaded with her saved answers for the screens that read it.
  await primeOnboarding(client, doctorId).catch(() => null);
  const taster = await client.path
    .today()
    .then(({ today }) => (today?.session?.topic.taster ? today.session.topic.slug : null))
    .catch(() => null);
  return { to: taster ? { pathname: '/topic/[slug]', params: { slug: taster } } : '/today', saved: true };
}

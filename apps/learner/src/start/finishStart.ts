import type { Href } from 'expo-router';
import type { SessionValue } from '../session/context';
import { deviceTimeZone } from '../first-win/reminder';
import { primeOnboarding } from '../onboarding/useOnboarding';
import { clearStartDraft, markSavingStart, startDraft } from './draft';

/** Her plan could not be saved: her answers stay on the device, and her plan screen asks her to try again. */
export const SAVE_AGAIN: Href = '/start/plan';

/**
 * After the code checks, a doctor who came through the opening (ADR-0034 §3): her answers are saved in one profile
 * save, then her name if she gave one, and her free note opens. A number that already has a plan keeps it (§4): nothing
 * is sent, and Today opens (R1-260 asks there whether to use the new answers, so the answers stay on the device).
 *
 * The profile is sent only once the server has said it is not finished: a finished profile takes a save as a switch of
 * goal, so an unread profile is never written. When the read or the save fails her answers are kept and still owed
 * (`markSavingStart(true)`); her plan screen tries again, which reads the profile first again.
 */
export async function finishStart(client: SessionValue['client'], doctorId: string): Promise<Href> {
  const d = startDraft();
  markSavingStart(true);
  if (!d.segment) {
    markSavingStart(false);
    return '/';
  }
  const step = await primeOnboarding(client, doctorId).catch(() => null);
  if (step === null) return SAVE_AGAIN;
  if (step === 'done') {
    markSavingStart(false);
    return '/today';
  }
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
    return SAVE_AGAIN;
  }
  const name = d.name.trim();
  // The name is a greeting, not the plan: a refusal here never stops her first note.
  if (name) await client.identity.updateMe({ displayName: name }).catch(() => undefined);
  clearStartDraft();
  // The onboarding cache now holds the old answers: load it again for the screens that read it.
  await primeOnboarding(client, doctorId).catch(() => null);
  const taster = await client.path
    .today()
    .then(({ today }) => (today?.session?.topic.taster ? today.session.topic.slug : null))
    .catch(() => null);
  return taster ? { pathname: '/topic/[slug]', params: { slug: taster } } : '/today';
}

import type { Href } from 'expo-router';
import type { SessionValue } from '../session/context';
import { deviceTimeZone } from '../first-win/reminder';
import { primeOnboarding } from '../onboarding/useOnboarding';
import { clearStartDraft, startDraft } from './draft';

/**
 * After the code checks, a doctor who came through the opening (ADR-0034 §3): her answers are saved in one profile
 * save, then her name if she gave one, and her free note opens. A number that already has a plan keeps it: nothing is
 * sent, and Today opens (R1-260 asks there whether to use the new answers, so the answers stay on the device).
 * Returns where to go, or null when the save failed and the usual sign-in route should decide.
 */
export async function finishStart(client: SessionValue['client'], doctorId: string): Promise<Href | null> {
  const d = startDraft();
  if (!d.segment || !d.examId) return null;
  const step = await primeOnboarding(client, doctorId).catch(() => null);
  if (step === 'done') return '/today';
  try {
    await client.path.updateProfile({
      segment: d.segment,
      residencyYear: d.residencyYear,
      specialtyId: d.specialtyId,
      examId: d.examId,
      ...(d.date ? { targetDate: d.date } : {}),
      dailyMinutes: d.minutes,
      complete: true,
      timezone: deviceTimeZone(),
    });
  } catch {
    return null; // her answers stay on the device; the setup she lands in asks again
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

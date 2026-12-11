import type { DailyMinutes } from '@skillrx/contracts';
import { useLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { deviceTimeZone } from '../first-win/reminder';
import { GoalChat } from './GoalChat';
import type { Editing } from './GoalEditor';
import { GoalPhone } from './GoalPhone';
import { OnboardingFrame } from './OnboardingFrame';
import { StateView } from './StateView';
import { useSession } from '../session/context';
import { useOnboarding } from './useOnboarding';

/**
 * Spine steps 5–7: goal (specialty, exam), the exam date pre-filled from its usual calendar, and the daily time with
 * the server's preview; "Read my first topic" finishes onboarding and opens the taster. Every tap saves, so leaving and coming back
 * resumes here with the answers kept.
 */
export function GoalStep() {
  const { load, save, saving, saveError, retry } = useOnboarding();
  const { client } = useSession();
  const desktop = useLayout('chat', true).layoutClass === 'desktop';
  const [editing, setEditing] = useState<Editing>(null);
  const [tapped, setTapped] = useState<DailyMinutes | null>(null);
  const [starting, setStarting] = useState(false);

  if (load.state !== 'ready')
    return (
      <OnboardingFrame step={2}>
        <StateView error={load.state === 'error' ? load.message : null} onRetry={retry} />
      </OnboardingFrame>
    );
  const { options, profile } = load.data;
  // No stage yet (opened directly): that step comes first.
  if (!profile?.segment) return <Redirect href="/onboarding/stage" />;

  const onMinutes = (m: DailyMinutes) => {
    setTapped(m);
    void save({ dailyMinutes: m }).then(() => setTapped((t) => (t === m ? null : t)));
  };
  const onStart = async () => {
    setStarting(true);
    // The device's zone rides with the finishing save, so Today's days are the doctor's own from the first day.
    const done = await save({ ...(tapped ? { dailyMinutes: tapped } : {}), complete: true, timezone: deviceTimeZone() });
    if (!done) return setStarting(false);
    // Spine step 8: straight into the taster when the plan starts with it; otherwise (not published yet) Today says so.
    const taster = await client.path
      .today()
      .then(({ today }) => (today?.session?.topic.taster ? today.session.topic.slug : null))
      .catch(() => null);
    setStarting(false);
    if (router.canDismiss()) router.dismissAll();
    if (taster) router.replace({ pathname: '/topic/[slug]', params: { slug: taster } });
    else router.replace('/today');
  };
  const props = {
    options,
    profile,
    minutes: tapped ?? profile.dailyMinutes,
    editing,
    setEditing,
    onSpecialty: (id: string) => void save({ specialtyId: id }),
    onExam: (id: string) => void save({ examId: id }),
    onDate: (iso: string) => void save({ targetDate: iso }),
    onMinutes,
    onStart: () => void onStart(),
    saving,
    starting,
    error: saveError,
  };
  // Back to where-you-stand: every answer is saved, so nothing on this step is lost by going back.
  const back = () => (router.canGoBack() ? router.back() : router.replace('/onboarding/stage'));
  return (
    <OnboardingFrame step={2} onBack={starting ? undefined : back}>
      {desktop ? <GoalChat {...props} /> : <GoalPhone {...props} />}
    </OnboardingFrame>
  );
}

import type { DailyMinutes } from '@skillrx/contracts';
import { useLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { GoalChat } from './GoalChat';
import type { Editing } from './GoalEditor';
import { GoalPhone } from './GoalPhone';
import { OnboardingFrame } from './OnboardingFrame';
import { StateView } from './StateView';
import { useOnboarding } from './useOnboarding';

/**
 * Spine steps 5–7: goal (specialty, exam), the exam date pre-filled from its usual calendar, and the daily time with
 * the server's preview; "Start my taster topic" finishes onboarding. Every tap saves, so leaving and coming back
 * resumes here with the answers kept.
 */
export function GoalStep() {
  const { load, save, saving, saveError, retry } = useOnboarding();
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
    const done = await save({ ...(tapped ? { dailyMinutes: tapped } : {}), complete: true });
    setStarting(false);
    if (!done) return;
    if (router.canDismiss()) router.dismissAll();
    router.replace('/home');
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
  return <OnboardingFrame step={2}>{desktop ? <GoalChat {...props} /> : <GoalPhone {...props} />}</OnboardingFrame>;
}

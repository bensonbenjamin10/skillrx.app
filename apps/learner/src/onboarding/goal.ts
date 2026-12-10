import type { DailyMinutes, OnboardingOptions, PathProfile } from '@skillrx/contracts';
import type { Editing } from './GoalEditor';

/** What the phone, tablet and web goal layouts share: the answers, and what each change does. */
export interface GoalProps {
  options: OnboardingOptions;
  profile: PathProfile;
  /** The daily time to show: the one just tapped while its save is on the way, else the saved one. */
  minutes: DailyMinutes | null;
  editing: Editing;
  setEditing: (e: Editing) => void;
  onSpecialty: (id: string) => void;
  onExam: (id: string) => void;
  onDate: (iso: string) => void;
  onMinutes: (m: DailyMinutes) => void;
  onStart: () => void;
  saving: boolean;
  starting: boolean;
  error: string | null;
}

/** Rx's note under the goal: where the date came from. */
export const dateNote = (p: PathProfile): string =>
  p.targetDateSetBy === 'doctor'
    ? 'You set this exam date. Change it any time.'
    : "Exam date is from your batch's usual calendar. Change it if yours differs.";

export const HEAVY_DAY = 'On a heavy duty day, Rx shrinks Today to 10 min without breaking your streak.';

export const toggle = (current: Editing, next: Exclude<Editing, null>): Editing => (current === next ? null : next);

import { NOT_GIVEN, type DailyMinutes, type PublicPreviewParams, type SegmentId } from '@skillrx/contracts';
import { useSyncExternalStore } from 'react';
import { forgetOnSignOut } from '../session/signedOut';

/**
 * A new doctor's answers before she has an account (ADR-0034): kept on the device, in memory, until the code is right;
 * then sent once (finishStart). Nothing is sent to the server before that but the public plan's questions.
 */
export interface StartDraft {
  segment: SegmentId | null;
  specialtyId: string | null;
  residencyYear: number | null;
  examId: string | null;
  /** The exam date she set; null: the exam's usual date (the server's). */
  date: string | null;
  minutes: DailyMinutes;
  name: string;
  /**
   * Her number already had a different saved plan (ADR-0034 §4): these answers wait on Today for her choice, Keep my
   * plan or Use my new answers. Set only by finishStart; never for answers she did not send.
   */
  awaitingChoice: boolean;
}

/** The opening starts at 45 minutes a day (ADR-0042 point 3); every other suggestion stays the server's. */
export const START_MINUTES: DailyMinutes = 45;
const EMPTY: StartDraft = { segment: null, specialtyId: null, residencyYear: null, examId: null, date: null, minutes: START_MINUTES, name: '', awaitingChoice: false };

let draft: StartDraft = EMPTY;
/** True from "Save my plan" until the answers are sent or dropped: the code screen finishes the start. */
let saving = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const startDraft = (): StartDraft => draft;
export const isSavingStart = (): boolean => saving;
export function setStartDraft(change: Partial<StartDraft>): void {
  draft = { ...draft, ...change };
  emit();
}
export function markSavingStart(on: boolean): void {
  saving = on;
}
export function clearStartDraft(): void {
  draft = EMPTY;
  saving = false;
  emit();
}
// A sign-in is when these answers are used (finishStart); only a sign-out drops them.
forgetOnSignOut((why) => {
  if (why.kind !== 'signedIn') clearStartDraft();
});

export function useStartDraft(): StartDraft {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    startDraft,
    startDraft,
  );
}

/** The public plan's five places for these answers; an answer not given takes the stage's default (the server's). */
export function paramsOf(d: StartDraft): PublicPreviewParams | null {
  if (!d.segment) return null;
  const or = (v: string | number | null) => (v === null ? NOT_GIVEN : String(v));
  return { segment: d.segment, specialtyId: or(d.specialtyId), residencyYear: or(d.residencyYear), examId: or(d.examId), minutes: String(d.minutes) };
}

import { DailyMinutes, NOT_GIVEN, SegmentId, type PublicPreviewParams } from '@skillrx/contracts';
import { useSyncExternalStore } from 'react';
import { forgetOnSignOut } from '../session/signedOut';
import { tabKeep } from '../session/tabKeep';

/**
 * A new doctor's answers before she has an account (ADR-0034): kept on the device until the code is right, then
 * sent once (finishStart): in memory, and on the web in this tab for an hour, so a reload does not start her again. Nothing is sent to the server before that but the public plan's questions.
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

interface Kept {
  draft: StartDraft;
  saving: boolean;
}
const text = (v: unknown) => v === null || typeof v === 'string';
/** Exported for its test. */
export function isKept(v: unknown): v is Kept {
  const d = (v as Partial<Kept> | null)?.draft as Partial<StartDraft> | undefined;
  return (
    !!d && SegmentId.safeParse(d.segment).success && DailyMinutes.safeParse(d.minutes).success && typeof d.name === 'string' && d.awaitingChoice === false &&
    text(d.specialtyId) && text(d.examId) && text(d.date) && (d.residencyYear === null || typeof d.residencyYear === 'number') && typeof (v as Kept).saving === 'boolean'
  );
}
const tab = tabKeep<Kept>('skillrx.start.v1', 60 * 60, isKept);
const kept = tab.read()?.value;

let draft: StartDraft = kept?.draft ?? EMPTY;
/** True from "Save my plan" until the answers are sent or dropped: the code screen finishes the start. */
let saving = kept?.saving ?? false;
/** Answers that wait on Today for her choice are not kept: they belong to an account, and its plan is safe. */
const keep = () => tab.write(draft.segment && !draft.awaitingChoice ? { draft, saving } : null);
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const startDraft = (): StartDraft => draft;
export const isSavingStart = (): boolean => saving;
export function setStartDraft(change: Partial<StartDraft>): void {
  draft = { ...draft, ...change };
  keep();
  emit();
}
export function markSavingStart(on: boolean): void {
  saving = on;
  keep();
}
export function clearStartDraft(): void {
  draft = EMPTY;
  saving = false;
  keep();
  emit();
}
/** Her stage closed while she was answering (ADR-0050): she is asked where she stands again; her time and name stay. */
export function forgetStage(): void {
  saving = false;
  setStartDraft({ segment: null, specialtyId: null, residencyYear: null, examId: null, date: null, awaitingChoice: false });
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

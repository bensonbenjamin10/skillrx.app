import { noticeFor } from './model';
import type { RestoreOutcome } from './store/port';
import { storeWords, type StoreOs } from './storeWords';

/**
 * Restore purchases (R1-160, rules 4 to 7 and 9), as a small state machine the plans draw. `restoring`: the store is
 * being asked; buying waits. `found` becomes a store-confirming `pending` (`via: 'restore'`): the app reads the server
 * until it says the plan is open, exactly as after a purchase, and only then the sheet closes into the Subscribed
 * banner (the server is the only authority). A plan moved from another SkillRx number says nothing extra (rule 9).
 */
export type RestorePhase =
  | { kind: 'restoring' }
  | { kind: 'pending'; since: number; via: 'restore' }
  | { kind: 'restoreNothing' }
  | { kind: 'restoreFailed' }
  | { kind: 'otherAccount' };

export function afterRestore(outcome: RestoreOutcome, now: number): RestorePhase {
  if (outcome === 'found') return { kind: 'pending', since: now, via: 'restore' };
  if (outcome === 'nothing') return { kind: 'restoreNothing' };
  if (outcome === 'otherAccount') return { kind: 'otherAccount' };
  return { kind: 'restoreFailed' };
}

type AnyPhase = { kind: string; via?: 'web' | 'store' | 'restore' };

/** True while a restore is under way (asking the store, or the server confirming what it found). */
export const restoreBusy = (phase: AnyPhase): boolean => phase.kind === 'restoring' || (phase.kind === 'pending' && phase.via === 'restore');

/** Rule 4: the link beside "Back to Today" / "Not now", and what it reads while the store is asked. */
export function restoreLink(phase: AnyPhase, os: StoreOs): { label: string; disabled: boolean } {
  const w = storeWords(os);
  if (phase.kind === 'restoring') return { label: w.checking, disabled: true };
  return { label: w.restore, disabled: restoreBusy(phase) || phase.kind === 'busy' || (phase.kind === 'pending' && phase.via === 'store') };
}

/**
 * What the plans' action area draws for a phase: the phase's notice, the buy button (disabled while a restore asks the
 * store), and the lines under it. Nothing to restore and a failed restore keep the buy button below (rules 6, 7), and
 * so does a store plan that belongs to another SkillRx account (design pass F1: her way out is buying with another
 * store account, or Restore again from the link); a found plan replaces it while the server confirms (rule 5), until
 * it has waited too long (`restoreSlow`, review M2): then the button and Restore work again under the "still
 * confirming" notice.
 */
export function sheetParts(phase: AnyPhase): { notice: boolean; button: boolean; buttonDisabled: boolean; payLines: boolean } {
  const notice = noticeFor(phase);
  if (notice === 'restoreNothing' || notice === 'restoreFailed' || notice === 'restoreSlow' || notice === 'otherAccount') return { notice: true, button: true, buttonDisabled: false, payLines: true };
  if (notice === 'restoreFound') return { notice: true, button: false, buttonDisabled: true, payLines: false };
  if (notice) return { notice: true, button: false, buttonDisabled: true, payLines: true };
  return { notice: false, button: true, buttonDisabled: phase.kind === 'restoring', payLines: true };
}

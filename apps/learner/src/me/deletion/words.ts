import type { AccountPlan } from '@skillrx/contracts';

/**
 * The words of the "Delete my account" screens (boards DeleteAsk, DeleteAsked, DeleteHold, DeleteStates; D-55,
 * ADR-0019). Pure, so every branch is tested. The app never works out a date: it spells the ones the server sends.
 */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "12 January 2027" from "2027-01-12". Dates are spelled out, never 12/01. */
export function spellDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  return `${d} ${MONTHS[(m ?? 1) - 1]} ${y}`;
}

/** The calendar day of a moment in the device's own zone, spelled ("13 December 2026"). */
export function spellMoment(iso: string): string {
  const t = new Date(iso);
  return `${t.getDate()} ${MONTHS[t.getMonth()]} ${t.getFullYear()}`;
}

/** The opening lines of the screen that asks. */
export function askLede(windowDays: number, dueOn: string): string {
  return `When you tap Delete, you are signed out on all your devices and your reminders stop. In ${windowDays} days, on ${spellDay(dueOn)}, your account is deleted for good.`;
}

/**
 * The server's wait (`ACCOUNT_DELETION_WINDOW_DAYS`, ADR-0019), for Me's row only, which is drawn before anything is
 * read. The screen that asks says the server's own number and date.
 */
export const DELETION_WINDOW_DAYS = 30;

/** The row in Me. */
export const meRowDetail = (windowDays: number): string => `Deleted ${windowDays} days after you ask`;

export const DELETED_LINES = [
  'Your name, WhatsApp number and reminders',
  'Your goal, your path and your progress',
  'Your answers, recall cards and reading time',
  'Everything in Saved, with your labels',
  'What you asked Rx, and the reports you sent',
] as const;

export const KEPT_LINE = 'If you paid for a plan, the payment records stay without your name or number, as tax law requires.';

export const changeMindLine = (dueOn: string): string =>
  `Sign in before ${spellDay(dueOn)} and choose “Keep my account”. Nothing is deleted until then.`;

export const ADMIN_STRIP = 'An admin account cannot be deleted here. Ask the SkillRx team to remove its admin role first.';

const STORE_NAME = { app_store: 'the App Store', play_store: 'Google Play' } as const;

/** How the plan is said on the screen that asks: an amber strip (a store keeps billing), a "Your plan" group, or nothing. */
export type PlanNote = { kind: 'strip'; text: string } | { kind: 'group'; text: string } | null;

/** Rule 5: a renewing store plan is a strip naming the store; any other plan is a quiet group; a web plan says no refund. */
export function askPlanNote(plan: AccountPlan | null): PlanNote {
  if (!plan) return null;
  const until = spellMoment(plan.paidUntil);
  if (plan.source === 'store' && plan.willRenew) {
    const by = plan.store ? STORE_NAME[plan.store] : null;
    return {
      kind: 'strip',
      text: by
        ? `Your ${plan.name} plan is billed by ${by}. Deleting your account does not cancel it. Cancel it there, so you are not charged again.`
        : `Your ${plan.name} plan is billed by the store you bought it from. Deleting your account does not cancel it. Cancel it there, so you are not charged again.`,
    };
  }
  if (plan.source === 'web')
    return {
      kind: 'group',
      text: `Your ${plan.name} plan is paid until ${until}. It stops when you delete, and comes back only if you keep your account. The time left is not refunded.`,
    };
  return { kind: 'group', text: `Your ${plan.name} plan runs until ${until}. It stops when you delete, and comes back only if you keep your account.` };
}

/** Rule 7: the signed-out screen repeats the strip for a store plan that still renews; this is its last chance to say it. */
export function setPlanStrip(plan: AccountPlan | null): string | null {
  if (!plan || plan.source !== 'store' || !plan.willRenew) return null;
  const by = plan.store ? STORE_NAME[plan.store] : 'the store you bought it from';
  return `Your ${plan.name} plan is still billed by ${by}. Cancel it there, so you are not charged again.`;
}

/** The chip on "Keep your account?", by the server's `daysLeft`: "1 day left" is never shown. */
export function daysLeftChip(daysLeft: number): string {
  if (daysLeft >= 2) return `${daysLeft} days left`;
  return daysLeft === 1 ? 'Last day to keep it' : 'Last chance to keep it';
}

export const KEPT_TOAST = 'Your account is kept. Nothing was deleted, and your reminders are back on.';

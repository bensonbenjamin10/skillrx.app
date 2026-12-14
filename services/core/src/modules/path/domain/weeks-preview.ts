import {
  addDays,
  daysBetween,
  WEEK_MINUTES,
  WEEKS_AFTER_WEEKS,
  WEEKS_MOVES_DAYS,
  WEEKS_MOVES_LISTED,
  WEEKS_MOVES_SHOWN,
  type WeeksAfterWeek,
  type WeeksEffect,
  type WeeksMove,
  type WeeksMovesSummary,
  type WeeksOccasion,
  type WeeksPreview,
  type WeeksPreviewStep,
  type WeeksRun,
  type WeeksSettings,
  type WeeksSettingsBody,
} from '@skillrx/contracts';
import { finishBy } from './path-plan';
import type { Plan } from './planner';
import { decideWrite, firstNow, freeOf, laidMinutes, overLimit, saidAhead, sameFirst, settingsOf, standingOf, type PathTopic, type StoredWeeks, type WeeksContext } from './weeks';
import { choiceLines, daysLabel, fitsOf, lineOf, moreLine, movesLine, type Finish, type FirstTold, type Noun, type Shifts, type Told } from './weeks-preview-words';
import { dayFar, dayWord, weekSetOf } from './weeks-view';

/**
 * The preview of a change to "Your weeks" (Plan with Rx, ADR-0018), pure: the plan as kept against the plan laid
 * over a proposal, by the same planner, and what differs between them. It decides the proposal exactly as a write
 * would (`decideWrite`, with the version it stands at), so what it shows is what Apply would do. Rules:
 * docs/domains/path.md, "The preview of a change".
 */

/** What the doctor asks to see. */
export interface PreviewAsk {
  settings: WeeksSettingsBody;
  step: WeeksPreviewStep;
  /** The days the doctor is answering about; null: the days the proposal changes. */
  days: ReadonlyArray<{ date: string } | { from: string; to: string }> | null;
  occasion: WeeksOccasion | null;
}

/** The doctor's plan as it stands, and the way to lay it over other settings. */
export interface PreviewWorld {
  kept: StoredWeeks;
  context: WeeksContext & { freeMinutesPerDay: number };
  topics: readonly PathTopic[];
  /** The plan over the settings as kept. */
  before: Plan;
  lay: (s: StoredWeeks) => Plan;
  /** The first mock, while it is still ahead. */
  firstMock: string | null;
  exam: { name: string; date: string };
}

/** `afterEnd`: the change is days off that all lie after the last unread topic (kept by Apply, D-75); for the log. */
export type PreviewOutcome = { ok: true; preview: WeeksPreview; afterEnd: boolean } | { ok: false; code: 'VALIDATION_FAILED' | 'WEEKS_STALE'; message: string };

type Refusal = Extract<PreviewOutcome, { ok: false }>;

/** The settings' runs as the minutes of each date. */
function byDate(runs: readonly WeeksRun[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of runs) for (let d = r.from; d <= r.to; d = addDays(d, 1)) out.set(d, r.minutes);
  return out;
}

/** A topic whose day changes, by the days of the plan. */
interface Shift {
  slug: string;
  title: string;
  from: number;
  to: number;
}

/** The unread topics the proposal lays on another day than the plan as kept, in the order of the days they move to. */
export function shiftsOf(before: Plan, after: Plan): Shift[] {
  const was = new Map(before.queue.filter((t) => !t.done).map((t) => [t.slug, t.day] as const));
  return after.queue
    .flatMap((t): Shift[] => {
      const from = was.get(t.slug);
      return from === undefined || from === t.day ? [] : [{ slug: t.slug, title: t.title, from, to: t.day }];
    })
    .sort((a, b) => a.to - b.to);
}

const spread = (shifts: readonly Shift[]): Shifts | null =>
  shifts.length ? { count: shifts.length, min: Math.min(...shifts.map((s) => s.to - s.from)), max: Math.max(...shifts.map((s) => s.to - s.from)) } : null;

/** One proposal, decided and laid. */
interface Laid {
  kind: Told['kind'];
  settings: WeeksSettings;
  skipped: string[];
  /** The settings as they would be kept, and the plan over them (the kept ones when nothing would change). */
  stored: StoredWeeks;
  plan: Plan;
  shifts: Shift[];
  /** The days whose minutes differ from what is kept. */
  changedDays: string[];
  first: FirstTold;
  /** Every changed day is a day off after the last unread topic (or nothing is unread): nothing moves. */
  free: boolean;
  over: Told['over'];
}

/** Decides a proposal as a write would, and lays it. Free reading is never a refusal here: it is `needsSubscription`. */
function layOne(w: PreviewWorld, body: WeeksSettingsBody): Laid | Refusal {
  const c = w.context;
  const now = settingsOf(w.kept, c);
  const none = { free: false, settings: now, skipped: [], stored: w.kept, plan: w.before, shifts: [], changedDays: [], first: { change: 'none' } as const, over: null };
  const decided = decideWrite(w.kept, { settings: body, version: w.kept.version }, c, w.topics);
  if (!decided.ok) {
    if (decided.code !== 'NEEDS_SUBSCRIPTION') return { ok: false, code: decided.code === 'WEEKS_STALE' ? 'WEEKS_STALE' : 'VALIDATION_FAILED', message: decided.message };
    // Anything else a write would refuse is refused first: subscribing would not make this proposal apply.
    const paid = decideWrite(w.kept, { settings: body, version: w.kept.version }, { ...c, limit: null }, w.topics);
    if (!paid.ok) return { ok: false, code: paid.code === 'WEEKS_STALE' ? 'WEEKS_STALE' : 'VALIDATION_FAILED', message: paid.message };
    // The days asked above the limit, by the write's own rule (`overLimit`).
    const said = saidAhead(body.days, c);
    const over = said.ok ? [...said.days].filter(([date, m]) => overLimit(w.kept, date, m, c.limit)) : [];
    const minutes = Math.max(c.limit ?? 0, ...over.map(([, m]) => m));
    return { ...none, kind: 'needsSubscription', changedDays: over.map(([date]) => date), over: { minutes, limit: c.limit ?? 0, freeMinutesPerDay: c.freeMinutesPerDay, daysSet: now.days.length > 0 } };
  }
  if (!decided.write) return { ...none, kind: 'same', skipped: decided.skipped };
  const [was, will] = [byDate(now.days), byDate(decided.settings.days)];
  const changedDays = [...new Set([...was.keys(), ...will.keys()])].filter((d) => was.get(d) !== will.get(d)).sort();
  const chosen = decided.settings.first;
  const first: FirstTold = sameFirst(firstNow(w.kept), chosen) ? { change: 'none' } : chosen ? { change: 'chosen', label: standingOf(chosen, w.topics)?.label ?? (chosen.kind === 'part' ? chosen.title : chosen.slug) } : { change: 'cleared' };
  const plan = w.lay(decided.write);
  const shifts = shiftsOf(w.before, plan);
  const end = finishBy(w.before, c.start);
  // Days off that lie after the last unread topic are free already: no topic moves. They are a change all the same,
  // and Apply keeps them for the day her path runs longer (Benson, 14 Dec 2026, D-75); `free` picks their sentence.
  const free = first.change === 'none' && changedDays.length > 0 && changedDays.every((d) => will.get(d) === 0 && (end === null || d > end));
  return { kind: 'changed', free, settings: decided.settings, skipped: decided.skipped, stored: decided.write, plan, shifts, changedDays, first, over: null };
}

const finishOf = (w: PreviewWorld, l: Laid, total: number): Finish => ({
  total,
  before: finishBy(w.before, w.context.start),
  after: l.kind === 'changed' ? finishBy(l.plan, w.context.start) : finishBy(w.before, w.context.start),
  today: w.context.today,
  firstMock: w.firstMock,
  exam: w.exam,
});

/** The two boxes of the preview: the finish as it was and would be, and the first mock (or the exam) it is read against. */
function effectOf(f: Finish): WeeksEffect {
  const moved = f.before !== f.after;
  const bar = f.firstMock ? { label: 'First mock', was: null, value: dayFar(f.firstMock, f.today), note: 'Unchanged' } : { label: f.exam.name, was: null, value: dayFar(f.exam.date, f.today), note: 'Unchanged' };
  const done = f.after ? [{ label: 'Path done', was: moved && f.before ? dayFar(f.before, f.today) : null, value: dayFar(f.after, f.today), note: moved ? null : 'Unchanged' }] : [];
  return { finishBefore: f.before, finishAfter: f.after, firstMock: f.firstMock, fits: fitsOf(f.after, f.firstMock, f.exam.date), tiles: [...done, bar] };
}

/** What a sentence about one laid proposal is built from. `those`: the days it is about. */
function toldOf(w: PreviewWorld, l: Laid, step: WeeksPreviewStep, those: readonly string[], noun: Noun): Told {
  const c = w.context;
  const minutes = byDate(l.settings.days);
  const on = new Map<string, number>();
  for (const t of l.plan.queue) on.set(addDays(c.start, t.day), (on.get(addDays(c.start, t.day)) ?? 0) + 1);
  return {
    step,
    kind: l.kind,
    noun,
    those,
    minutes: those.map((d) => minutes.get(d) ?? c.dailyMinutes),
    laidAt: those.map((d) => {
      const day = l.stored.days.find((x) => x.date === d);
      return day ? laidMinutes(day, c.limit) : c.dailyMinutes;
    }),
    laid: those.map((d) => on.get(d) ?? 0),
    changedDays: l.changedDays,
    dailyMinutes: c.dailyMinutes,
    finish: finishOf(w, l, w.before.queue.length),
    shifts: l.kind === 'changed' ? spread(l.shifts) : null,
    first: l.first,
    free: l.free,
    over: l.over,
  };
}

/** The moves as the answer lists them: those of the next `WEEKS_MOVES_DAYS` days, `WEEKS_MOVES_LISTED` at most. */
function movesOf(w: PreviewWorld, shifts: readonly Shift[]): { moves: WeeksMove[]; summary: WeeksMovesSummary | null } {
  const { start, today } = w.context;
  const all = spread(shifts);
  if (!all) return { moves: [], summary: null };
  const last = daysBetween(start, today) + WEEKS_MOVES_DAYS;
  // In the order of the days they move to, so the listed ones are the first of them and the rest all come after.
  const listed = shifts.filter((s) => s.to <= last).slice(0, WEEKS_MOVES_LISTED);
  const moves = listed.map((s) => ({ slug: s.slug, title: s.title, from: addDays(start, s.from), to: addDays(start, s.to), was: dayWord(addDays(start, s.from)), now: dayWord(addDays(start, s.to)) }));
  const rest = spread(shifts.slice(WEEKS_MOVES_SHOWN));
  const left = shifts.length - listed.length;
  // The cap may stop within a day: the rest then start on that day, not after it.
  const sameDay = listed.length > 0 && shifts[listed.length]?.to === listed.at(-1)!.to;
  return {
    moves,
    summary: { count: all.count, minShiftDays: all.min, maxShiftDays: all.max, line: movesLine(all), rest: rest && movesLine(rest, true), more: left > 0 && moves.length ? moreLine(left, moves.at(-1)!.to, today, sameDay) : null },
  };
}

/** The topics of each week of a plan (week 1 starts the day the plan started), as the Path counts them. */
function weekTotals(p: Plan): Map<number, number> {
  const out = new Map<number, number>();
  for (const t of p.queue) if (t.day >= 0) out.set(Math.floor(t.day / 7) + 1, (out.get(Math.floor(t.day / 7) + 1) ?? 0) + 1);
  return out;
}

/** The weeks from this one on whose topics or set days the proposal changes, as they would be. */
function afterWeeksOf(w: PreviewWorld, l: Laid): WeeksAfterWeek[] {
  if (l.kind !== 'changed') return [];
  const c = w.context;
  const reader = { today: c.today, dailyMinutes: c.dailyMinutes, free: freeOf(c) };
  const [was, will] = [weekTotals(w.before), weekTotals(l.plan)];
  const [setWas, setWill] = [weekSetOf(settingsOf(w.kept, c), w.kept, reader), weekSetOf(l.settings, l.stored, reader)];
  const here = Math.floor(daysBetween(c.start, c.today) / 7) + 1;
  const out: WeeksAfterWeek[] = [];
  for (let week = here; week <= Math.max(here, ...was.keys(), ...will.keys()) && out.length < WEEKS_AFTER_WEEKS; week += 1) {
    const from = addDays(c.start, (week - 1) * 7);
    const to = addDays(from, 6);
    const set = setWill(from, to);
    if ((was.get(week) ?? 0) !== (will.get(week) ?? 0) || setWas(from, to) !== set) out.push({ week, from, to, total: will.get(week) ?? 0, set });
  }
  return out;
}

/** A proposal's days with some of them at other minutes, as a body. */
const bodyWith = (days: ReadonlyMap<string, number>, dates: readonly string[], minutes: number, first: WeeksSettingsBody['first']): WeeksSettingsBody => {
  const next = new Map(days);
  for (const d of dates) next.set(d, minutes);
  return { days: [...next].map(([date, m]) => ({ date, minutes: m as WeeksRun['minutes'] })), first };
};

/** The minutes of the alternative to a day off. */
const INSTEAD_OF_OFF = 15;

/**
 * When the proposal turns days off and that carries the finish past the first mock (or the exam) it was ahead of:
 * the same days at 15 min, when that ends sooner. Only at the preview itself (`final`).
 */
function alternativeOf(w: PreviewWorld, l: Laid, said: ReadonlyMap<string, number>, body: WeeksSettingsBody, noun: Noun): WeeksPreview['alternative'] {
  const c = w.context;
  const f = finishOf(w, l, w.before.queue.length);
  if (l.kind !== 'changed' || !f.before || !f.after || c.dailyMinutes <= INSTEAD_OF_OFF) return null;
  const bar = w.firstMock && f.before <= w.firstMock ? w.firstMock : w.exam.date;
  if (f.before > bar || f.after <= bar) return null;
  const will = byDate(l.settings.days);
  const off = l.changedDays.filter((d) => will.get(d) === 0);
  if (!off.length) return null;
  const other = layOne(w, bodyWith(said, off, INSTEAD_OF_OFF, body.first));
  // 15 min on those days may be what she has now: there is no other plan to show then.
  if ('ok' in other || other.kind !== 'changed') return null;
  const otherFinish = finishOf(w, other, f.total);
  if (!otherFinish.after || otherFinish.after >= f.after) return null;
  return { settings: other.settings, effect: effectOf(otherFinish), ...choiceLines(f, f.after, otherFinish.after, off.length, noun) };
}

/** The preview of one proposal (see `WeeksPreview` in the contracts for what each part means). */
export function previewOf(ask: PreviewAsk, w: PreviewWorld): PreviewOutcome {
  const c = w.context;
  const base = layOne(w, ask.settings);
  if ('ok' in base) return base;
  const noun: Noun = ask.occasion === 'nights' ? 'night' : 'day';
  // "Those days": the ones the doctor is answering about, else the ones the proposal changes.
  const named = ask.days ? saidAhead(ask.days.map((d) => ({ ...d, minutes: 0 as const })), c) : null;
  if (named && !named.ok) return { ok: false, code: 'VALIDATION_FAILED', message: `days: ${named.twice} is said twice` };
  const those = named ? [...named.days.keys()] : base.changedDays;
  const said = saidAhead(ask.settings.days, c);
  const days = said.ok ? said.days : new Map<string, number>();
  const told = toldOf(w, base, ask.step, those, noun);
  let variants: WeeksPreview['variants'] = null;
  if (ask.step === 'minutes') {
    variants = [];
    for (const minutes of WEEK_MINUTES) {
      const one = layOne(w, bodyWith(days, those, minutes, ask.settings.first));
      if ('ok' in one) return one;
      const t = toldOf(w, one, 'minutes', those, noun);
      variants.push({ minutes, allowed: one.kind !== 'needsSubscription', changed: one.kind === 'changed', line: lineOf(t) ?? '', effect: one.kind === 'needsSubscription' ? null : effectOf(t.finish), settings: one.settings });
    }
  }
  const { moves, summary } = movesOf(w, base.kind === 'changed' ? base.shifts : []);
  return {
    ok: true,
    afterEnd: base.free,
    preview: {
      version: w.kept.version,
      settings: base.settings,
      skipped: base.skipped,
      changed: base.kind === 'changed',
      reason: base.kind === 'changed' ? null : base.kind,
      line: lineOf(told),
      days: those.length ? { count: those.length, label: daysLabel(those) } : null,
      effect: effectOf(told.finish),
      moves,
      movesSummary: summary,
      afterWeeks: afterWeeksOf(w, base),
      needsSubscription: base.over ? { minutes: base.over.minutes } : null,
      alternative: ask.step === 'final' ? alternativeOf(w, base, days, ask.settings, noun) : null,
      variants,
    },
  };
}

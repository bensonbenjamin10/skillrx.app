/**
 * Rx's line in the reminder and comeback push (R1-214, ADR-0030). The model writes only the connecting words, as a
 * template with slots; the server fills every fact (her name, the topic, its time, the cards, the streak) from her
 * real Today, and a template the checker refuses is never used: the fixed words go out instead. Pure.
 */

/** The facts a line may name. Each slot is filled with a whole phrase, so the model never writes a number. */
export const SLOTS = ['name', 'topic', 'time', 'cards', 'streak'] as const;
export type Slot = (typeof SLOTS)[number];

/** Which push the line is for. */
export type LineKind = 'reminder' | 'comeback';

export interface LineFacts {
  /** "Dr Asha", or null without a name. */
  name: string | null;
  topic: { title: string; minutes: number } | null;
  cards: number;
  /** Today's run of reading days (Today's `week.streak`). */
  streak: number;
}

/** The kind of line a doctor's day needs: the facts she has, never their values. */
export interface Shape {
  kind: LineKind;
  name: boolean;
  topic: boolean;
  cards: boolean;
  /** A run of 2 days or more is worth naming. */
  streak: boolean;
}

/** A streak shorter than this is not named. */
export const STREAK_FROM = 2;
/** The longest template the model may write, and the longest filled line we send (a push shows about this much). */
export const TEMPLATE_MAX = 110;
export const LINE_MAX = 160;

export function shapeOf(kind: LineKind, f: LineFacts): Shape {
  return { kind, name: !!f.name, topic: !!f.topic, cards: f.cards > 0, streak: f.streak >= STREAK_FROM };
}

export const shapeKey = (s: Shape): string => `${s.kind}:${+s.name}${+s.topic}${+s.cards}${+s.streak}`;

/** The slots a shape's template may use. */
export function allowedSlots(s: Shape): Set<Slot> {
  const out = new Set<Slot>();
  if (s.name) out.add('name');
  if (s.topic) out.add('topic').add('time');
  if (s.cards) out.add('cards');
  if (s.streak) out.add('streak');
  return out;
}

/** The slots a shape's template must use: what she has to do today is always named. */
export function requiredSlots(s: Shape): Set<Slot> {
  const out = new Set<Slot>();
  if (s.topic) out.add('topic').add('time');
  if (s.cards) out.add('cards');
  return out;
}

/**
 * Words that blame, rush or frighten (lean plan rule 6: never guilt), and claims about her plan the server does not
 * make. Matched as whole words in the model's own words, never in a filled title.
 */
const REFUSED = new RegExp(
  `\\b(${[
    'behind',
    'miss',
    'missed',
    'missing',
    'lose',
    'losing',
    'lost',
    'break',
    'broke',
    'broken',
    'slip',
    'slipping',
    'fall',
    'falling',
    'fell',
    'guilt',
    'guilty',
    'should',
    'must',
    'hurry',
    'shame',
    'sorry',
    'lazy',
    'fail',
    'failed',
    'failing',
    'late',
    'overdue',
    'pile',
    'piled',
    'catch up',
    'don[\'’]t',
    'won[\'’]t',
    'never',
    'last chance',
    'too late',
    'exam',
    'rank',
    'score',
    'percent',
    'guarantee',
    'ahead',
    'plan',
  ].join('|')})\\b`,
  'i',
);

/** Letters, spaces and calm punctuation only: no digits, emoji, links, other scripts, "!" or "?". */
const PLAIN = /^[A-Za-z ,.'’:;·()–-]*$/;

/** True when a template may be used for this shape: only its own slots, each once, every required one, plain words. */
export function checkTemplate(t: string, s: Shape): boolean {
  if (!t || t.length > TEMPLATE_MAX || t !== t.trim()) return false;
  const used = [...t.matchAll(/\{([a-z]+)\}/g)].map((m) => m[1] as Slot);
  const allowed = allowedSlots(s);
  if (used.some((x) => !allowed.has(x))) return false;
  if (new Set(used).size !== used.length) return false;
  for (const r of requiredSlots(s)) if (!used.includes(r)) return false;
  const words = t.replace(/\{[a-z]+\}/g, ' ');
  if (!PLAIN.test(words) || REFUSED.test(words)) return false;
  return /[A-Za-z]/.test(words);
}

/** The template with every slot filled from her facts. */
export function fill(t: string, f: LineFacts): string {
  const phrase: Record<Slot, string> = {
    name: f.name ?? '',
    topic: f.topic?.title ?? '',
    time: f.topic ? `${f.topic.minutes} min` : '',
    cards: `${f.cards} ${f.cards === 1 ? 'card' : 'cards'}`,
    streak: `${f.streak}-day streak`,
  };
  return t.replace(/\{([a-z]+)\}/g, (_, k: string) => phrase[k as Slot] ?? '');
}

/** One of a shape's templates for a doctor on a day: the same all day, a different one most days. */
export function pick<T>(items: readonly T[], seed: string): T | undefined {
  let h = 0;
  for (let n = 0; n < seed.length; n++) h = (h * 31 + seed.charCodeAt(n)) >>> 0;
  return items.length ? items[h % items.length] : undefined;
}

/** The line for her, or null when it would be too long to show (the fixed words go out instead). */
export function lineOf(t: string, f: LineFacts): string | null {
  const line = fill(t, f).replace(/\s+/g, ' ').trim();
  return line.length <= LINE_MAX ? line : null;
}

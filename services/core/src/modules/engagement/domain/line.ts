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
 * The only words Rx's own words may use (ADR-0030, PR R1-214 review H1): calm, plain, about reading today. A list of
 * what is allowed, not of what is refused, so no plural, misspelling or new phrase slips through. Words the slots
 * carry ("cards", "min", "streak", "Dr", "days") are not here, so a filled line never says them twice, and no word
 * says anything about time away, the plan, exams, others or what she did not do.
 */
export const WORDS: ReadonlySet<string> = new Set(
  (
    'a about all and awaits by calm continues down for from gentle goes going good grows hello here hi in it it\'s its ' +
    'is keep keeps learn let\'s like next nice note of on one open pick read reading ready recall rx set sit small start ' +
    'steady step the then there this to today today\'s together up waiting well when whenever with you your'
  ).split(' '),
);

/** A verb for one thing, never after `{cards}` (which may be "6 cards"). */
const SINGULAR_AFTER_CARDS = /\{cards\}\s*(is|awaits|continues|grows|goes|keeps)\b/i;

/** Letters, spaces and calm punctuation only: no digits, emoji, links, other scripts, "!" or "?". */
const PLAIN = /^[A-Za-z ,.'’:;·()–-]*$/;

/** True when a template may be used for this shape: only its own slots, each once, every required one, listed words. */
export function checkTemplate(t: string, s: Shape): boolean {
  if (!t || t.length > TEMPLATE_MAX || t !== t.trim()) return false;
  const used = [...t.matchAll(/\{([a-z]+)\}/g)].map((m) => m[1] as Slot);
  const allowed = allowedSlots(s);
  if (used.some((x) => !allowed.has(x))) return false;
  if (new Set(used).size !== used.length) return false;
  for (const r of requiredSlots(s)) if (!used.includes(r)) return false;
  if (SINGULAR_AFTER_CARDS.test(t)) return false;
  const words = t.replace(/\{[a-z]+\}/g, ' ');
  if (!PLAIN.test(words)) return false;
  const tokens = words.replace(/’/g, "'").toLowerCase().split(/[^a-z']+/).filter(Boolean);
  return tokens.length > 0 && tokens.every((w) => WORDS.has(w));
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

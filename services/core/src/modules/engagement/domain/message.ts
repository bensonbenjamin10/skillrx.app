import type { Today } from '@skillrx/contracts';

/**
 * The reminder's words (R1-13), in one place: short, kind, never guilt. Built only from the doctor's real Today.
 * "Dr Asha, today: 6 cards (2 min) and Infective endocarditis · 18 min"
 */

/** What is left for the doctor today: recall cards still to rate, and the topic Today offers. */
export interface DayWork {
  cards: number;
  cardMinutes: number;
  topic: { title: string; minutes: number } | null;
}

/**
 * Today's work, or null when the doctor is done for today (or has no Today): no reminder then. Nor on a day the
 * doctor set off (Your weeks): cards may wait, but nothing is asked that day.
 */
export function workOf(today: Today | null): DayWork | null {
  if (!today || today.day?.minutes === 0) return null;
  const cards = today.recall?.cards ?? 0;
  const topic = today.status === 'ready' && today.session ? { title: today.session.topic.title, minutes: today.session.topic.minutes } : null;
  if (!cards && !topic) return null;
  return { cards, cardMinutes: cards ? Math.max(1, today.recall?.minutes ?? 1) : 0, topic };
}

/** A leading title the doctor typed into their name: "Dr", "Dr.", "Doctor" (not "Drew" or "Doctorow"). */
const TITLE = /^(?:doctor|dr)(?:\.\s*|\s+|$)/i;

/** "Dr Asha" from a first name, never "Dr Dr Asha" ("Dr.Asha", "Doctor Asha" lose their title); null without one. */
export function salutation(firstName: string | null): string | null {
  const name = firstName?.trim().replace(TITLE, '').split(/\s+/)[0];
  return name ? `Dr ${name}` : null;
}

/** "6 cards (2 min) and Infective endocarditis · 18 min". */
export function workLine(w: DayWork): string {
  const parts: string[] = [];
  if (w.cards) parts.push(`${w.cards} ${w.cards === 1 ? 'card' : 'cards'} (${w.cardMinutes} min)`);
  if (w.topic) parts.push(`${w.topic.title} · ${w.topic.minutes} min`);
  return parts.join(' and ');
}

/** The push notification. A tap opens Today in the app. */
export function pushText(name: string | null, w: DayWork): { title: string; body: string } {
  return { title: 'Your time with Rx', body: `${name ? `${name}, today` : 'Today'}: ${workLine(w)}` };
}

/**
 * The WhatsApp template's variables (docs/domains/messaging.md: "Hi {{1}}, your SkillRx plan for today: {{2}}.
 * Open it here: {{3}}"). {{1}} falls back to "Doctor" when there is no name.
 */
export function whatsappVariables(name: string | null, w: DayWork, link: string): Record<string, string> {
  return { '1': name ?? 'Doctor', '2': workLine(w), '3': link };
}

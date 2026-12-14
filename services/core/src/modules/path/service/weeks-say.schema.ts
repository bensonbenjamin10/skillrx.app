import { WeeksOccasion } from '@skillrx/contracts';
import { z } from 'zod';
import { SAY_MINUTES, type SayReply } from '../domain/weeks-say';

const Span = z.object({ from: z.string().describe('first day, YYYY-MM-DD'), to: z.string().describe('last day, YYYY-MM-DD (the same as from for one day)') });

/** The shape the model must answer in (Plan with Rx, `say`). No field is free text shown to anyone: `readSay` checks every value. */
export const SayReplySchema: z.ZodType<SayReply> = z.object({
  kind: z.enum(['change', 'ask', 'goal', 'cannot']).describe('change: you can read the whole change. ask: one thing is missing. goal: she wants to change her exam date, her stage, or her everyday reading time. cannot: anything else.'),
  days: z
    .array(Span.extend({ minutes: z.enum(SAY_MINUTES).describe('off: no reading. usual: back to her usual time (removes a set day).') }))
    .max(16)
    .describe('The days to set, for kind change. For kind ask with missing minutes: the days she named (minutes ignored). Otherwise empty.'),
  first: z.enum(['keep', 'set', 'clear']).describe('set: she wants a topic or subject read first (give firstKey). clear: she no longer wants anything first. keep: she said nothing about it.'),
  firstKey: z.string().nullable().describe('A key from the subjects or topics list (p3, t17), or null. With kind cannot and reason oneSubject: the subject she wants, if listed.'),
  occasion: z.enum([...WeeksOccasion.options, 'none']).describe('What she called it: nights (night shifts), posting, leave, exam (an exam of her own), else none.'),
  missing: z.enum(['days', 'minutes', 'none']).describe('For kind ask: days when she said how long or what but not which days; minutes when she named days but not how long.'),
  guesses: z.array(Span).max(3).describe('For kind ask with missing days: up to 3 likely runs of days from the calendar, most likely first. Otherwise empty.'),
  saidMinutes: z.enum([...SAY_MINUTES, 'none']).describe('For kind ask with missing days: how long she said, else none.'),
  goal: z.enum(['exam', 'stage', 'daily', 'none']).describe('For kind goal: which part of her goal.'),
  month: z.number().int().nullable().describe('For goal exam: the month she said (1 to 12), else null.'),
  year: z.number().int().nullable().describe('For goal exam: the year she said, else null.'),
  cannot: z.enum(['oneSubject', 'other', 'none']).describe('For kind cannot: oneSubject when she wants only one subject for a time; other for anything else.'),
});

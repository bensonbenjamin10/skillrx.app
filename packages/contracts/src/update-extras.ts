import { z } from 'zod';
import { ContentId } from './content-blocks';

/** The livelier parts of an update (ADR-0041): one number to keep, a chart our code draws from its numbers, and a quick check. */

const plain = (min: number, max: number) =>
  z.string().trim().min(min).max(max).refine((s) => !/[—–]\s|\s[—–]|<[a-z/]|\*\*/i.test(s), { message: 'plain words: no long dash, no markup' });

/** The one number to keep, large: "60 to 65", "mmHg". */
export const NumberBlock = z.object({ type: z.literal('number'), id: ContentId, value: z.string().trim().min(1).max(14).regex(/\d/, 'it holds a number'), unit: plain(1, 18).optional(), line: plain(3, 140) }).strict();

/** Bars true to their numbers. `tone`: what is new, what it is compared with, or a harm. */
export const CHART_TONES = ['new', 'old', 'harm'] as const;
export type ChartTone = (typeof CHART_TONES)[number];
export const ChartBlock = z
  .object({
    type: z.literal('chart'),
    id: ContentId,
    title: plain(3, 80),
    /** What the bars count: "patients of 399 in each group", "months". */
    unit: plain(1, 60),
    bars: z.array(z.object({ group: plain(1, 40).optional(), label: plain(1, 28), value: z.number().min(0).max(1_000_000), shown: plain(1, 18), tone: z.enum(CHART_TONES) }).strict()).min(2).max(8),
  })
  .strict()
  .superRefine((c, ctx) => {
    if (!c.bars.some((b) => b.value > 0)) ctx.addIssue({ code: 'custom', path: ['bars'], message: 'a chart needs a bar above 0' });
    c.bars.forEach((b, i) => {
      // What is written on a bar is what it is drawn from.
      const said = /\d+(?:[.,]\d+)*/.exec(b.shown)?.[0].replace(/,/g, '');
      if (said === undefined ? b.value !== 0 : Number(said) !== b.value) ctx.addIssue({ code: 'custom', path: ['bars', i, 'shown'], message: 'the words on a bar start with its value' });
    });
  });

/** One question on what was just read, answered on the page: nothing is kept or scored. */
export const CheckBlock = z
  .object({ type: z.literal('check'), id: ContentId, question: plain(10, 240), options: z.array(plain(1, 90)).min(2).max(4), right: z.number().int().min(0).max(3), why: plain(10, 240) })
  .strict()
  .superRefine((c, ctx) => {
    if (c.right >= c.options.length) ctx.addIssue({ code: 'custom', path: ['right'], message: 'the right answer is one of the options' });
    if (new Set(c.options).size !== c.options.length) ctx.addIssue({ code: 'custom', path: ['options'], message: 'each option is different' });
  });

/** Where a wrong option stands in the check of an update: it is meant to be wrong, so it is read as one. */
export const WRONG_OPTION = 'quick check, a wrong answer';

import { z } from 'zod';
import { DailyMinutes, ExamCalendar, SegmentId, SpecialtyGroup } from './curriculum';
import { PathPreview } from './path';
import { route } from './route';
import { PublicNotes } from './public-notes';
import { PublicUpdate, PublicUpdates } from './public-updates';
import { UpdateParams } from './updates';
import { WaitlistJoinBody, WaitlistLeaveBody, WaitlistResponse } from './public-waitlist';
import { RX_QUESTION_MAX, RxAnswer, RxNotInNote } from './rx-ask';

/**
 * What the public website reads besides the plans (ADR-0020): the plan a visitor shapes in the hero, and Rx's answer
 * to a question a visitor types under the sample note (ADR-0021). No sign-in and nothing saved. For the plan the
 * server writes every sentence (docs/domains/path.md, "The public preview"); the numbers behind them are in `preview`.
 */

/** In a path of the preview: "this answer was not given". The stage's default is used where the stage has that answer. */
export const NOT_GIVEN = '-';

const Part = z.string().regex(/^[a-z0-9-]{1,40}$/, 'a lower-case id');

/** A visitor's choice, as the five places of the path. Each is an id or a number as text, or `NOT_GIVEN`. */
export const PublicPreviewParams = z.object({ segment: Part, specialtyId: Part, residencyYear: Part, examId: Part, minutes: Part });
export type PublicPreviewParams = z.infer<typeof PublicPreviewParams>;

/** `?date=` on a choice: the exam date she set, in place of the exam's usual date (ADR-0034, the app's opening). */
export const PublicPreviewQuery = z.object({ date: z.iso.date().optional() });
export type PublicPreviewQuery = z.infer<typeof PublicPreviewQuery>;

/** `subtitle`: what the stage reads for ("Learn your specialty, exit exam, NEET SS"), as onboarding says it. */
const PreviewStage = z.object({ id: SegmentId, title: z.string(), subtitle: z.string(), hasSpecialty: z.boolean(), hasResidencyYear: z.boolean(), examIds: z.array(z.string()).min(1) });
/**
 * `when`: the server's words for the exam's month ("usually held in May", "booked any time", "announced for Aug 2027").
 * `country`: where it leads, for the exam list's groups ('': not known, from a server before the field).
 */
const PreviewExam = z.object({ id: z.string(), name: z.string(), calendar: ExamCalendar, announcedDate: z.iso.date().nullable(), when: z.string(), country: z.string().default('') });

export const PublicPreviewOptions = z.object({
  segments: z.array(PreviewStage),
  /**
   * `short`: the name as a subject ("Medicine"), as the plan's own lines say it. `degree`: "MD", for "MD General Medicine".
   * For the pickers (ADR-0042): `group`, the shelf it stands on; `names`, the other names a doctor may type ("OBG");
   * `notes`, how many of its notes are live now (0: on the way; null: not known, from a server before the field).
   */
  specialties: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      short: z.string(),
      degree: z.enum(['MD', 'MS']),
      group: SpecialtyGroup.default('medical'),
      names: z.array(z.string()).default([]),
      notes: z.number().int().nonnegative().nullable().default(null),
    }),
  ),
  exams: z.array(PreviewExam),
  /**
   * The stages closed to new choices, and the exams only they aim for (ADR-0050): the names of a goal already saved.
   * Offered to no one but a doctor already on that stage. Absent from a server before the field.
   */
  closed: z.object({ segments: z.array(PreviewStage), exams: z.array(PreviewExam) }).optional(),
  dailyMinutes: z.array(DailyMinutes),
});
export type PublicPreviewOptions = z.infer<typeof PublicPreviewOptions>;

/** The choice the plan was made for, defaults filled in. `targetDate` is the exam's usual (or announced) date. */
export const PublicPreviewChoice = z.object({
  segment: SegmentId,
  specialtyId: z.string().nullable(),
  residencyYear: z.number().int().min(1).max(3).nullable(),
  examId: z.string(),
  dailyMinutes: DailyMinutes,
  targetDate: z.iso.date(),
});
export type PublicPreviewChoice = z.infer<typeof PublicPreviewChoice>;

export const PublicFinish = z.object({
  by: z.iso.date(),
  line: z.string(),
  after: z.boolean(),
  fits: z.object({ minutes: DailyMinutes, line: z.string() }).nullable(),
});
export type PublicFinish = z.infer<typeof PublicFinish>;

/** Where one daily time on offer finishes: the day the last live note ends, and whether that is after the exam. */
export const PublicFinishAt = z.object({ minutes: DailyMinutes, by: z.iso.date(), after: z.boolean() });
export type PublicFinishAt = z.infer<typeof PublicFinishAt>;

export const PublicPathPreview = z.object({
  options: PublicPreviewOptions,
  chosen: PublicPreviewChoice,
  /** "Resident · Medicine · 1st year · 15 min" */
  summary: z.string(),
  /** "17 months" */
  headline: z.string(),
  /** "to your exit exam, usually May 2028" */
  toExam: z.string(),
  /** "Once through Medicine": "by Nov 2027", then "First mock": "Sun 3 Jan". */
  facts: z.array(z.object({ label: z.string(), value: z.string() })),
  /** What a doctor who starts now reads first. Null while nothing is published for the subject. */
  tonight: z.object({ title: z.string(), minutes: z.number().int().positive() }).nullable(),
  /** The next topics in the path's order (three at most). `day`: "Tonight", "Mon", or "21 Dec" from a week on. */
  upNext: z.array(z.object({ title: z.string(), date: z.iso.date(), day: z.string() })).max(3),
  /** How many notes are published for the subject, and the line that says so. */
  live: z.object({ count: z.number().int().nonnegative(), line: z.string() }),
  /**
   * When she finishes every live note once at this daily time (ADR-0034), and the server's sentence for it, always with
   * the year: "At 30 min a day you finish all 173 notes by Sun 16 May 2027, about 17 months before your exit exam."
   * `after`: the finish falls after the exam (the app shows the sentence in amber). `fits`: the least daily time on
   * offer that finishes before the exam, with its words ("finishes before it"); null when none does, or none is needed.
   * Null while nothing is published.
   */
  finish: PublicFinish.nullable(),
  /** The same finish at every daily time on offer, in order (ADR-0042: the time step shows all four). Empty while nothing is published. */
  finishes: z.array(PublicFinishAt).default([]),
  preview: PathPreview,
});
export type PublicPathPreview = z.infer<typeof PublicPathPreview>;

/**
 * The Ask Rx demo (ADR-0021; docs/domains/learning.md, "The website's demo"): the one line of the one note a visitor
 * may ask about, and the day's share for one visitor. The website shows this paragraph from its own stored copy and
 * the server cuts the same sentence from the live note: `selected` is that sentence, word for word, and while the
 * live note does not read so at `range` the demo answers DEPENDENCY_UNAVAILABLE (the site shows its stored example).
 */
export const ASK_DEMO = {
  topic: 'fever-of-unknown-origin',
  block: 'b-fuo-stills-detail',
  /** UTF-16 units in the block's text, as an Ask Rx anchor's range. */
  range: [126, 223],
  selected: 'The evanescent salmon-pink rash on the trunk and limbs comes with the fever and fades as it falls',
  /** The depth the note is read at. */
  segment: 'resident',
  /** Answers a visitor gets in an India day. */
  perVisitor: 3,
} as const satisfies { topic: string; block: string; range: readonly [number, number]; selected: string; segment: SegmentId; perVisitor: number };

/** The header that carries the website's secret (`WEBSITE_API_KEY` on both sides). Only the site's server sends it. */
export const WEBSITE_KEY_HEADER = 'x-website-key';

/**
 * A typed question. `visitor` is the id in the site's own cookie (random, made by the site, kept 2 days at most).
 * `ip` is the visitor's address as the site's trusted proxy hop wrote it, never a header the browser can set; the
 * site leaves it out when it does not know it, and then nothing is answered (DEMO_LIMIT, `cap: 'shared'`).
 */
export const AskDemoBody = z.strictObject({
  question: z.string().trim().min(2).max(RX_QUESTION_MAX),
  visitor: z.string().regex(/^[A-Za-z0-9_-]{16,64}$/, 'a random id of 16 to 64 letters, digits, - or _'),
  ip: z.union([z.ipv4(), z.ipv6()]).optional(),
});
export type AskDemoBody = z.infer<typeof AskDemoBody>;

/**
 * Rx's answer, shaped as a doctor's is, without marks (the site shows one paragraph, not the note). `notInNote`: the
 * note does not answer that; it counted all the same. `left`: answers this visitor has left today.
 */
export const AskDemoResponse = z.object({
  state: z.enum(['answer', 'notInNote']),
  answer: RxAnswer.nullable(),
  notInNote: RxNotInNote.nullable(),
  left: z.number().int().nonnegative(),
});
export type AskDemoResponse = z.infer<typeof AskDemoResponse>;

export const publicSiteRoutes = {
  /** The default choice: a first-year resident on the pilot subject, 15 minutes a night. */
  pathPreview: route({ method: 'GET', path: '/v1/public/path-preview', response: PublicPathPreview }),
  /**
   * One choice. A choice the catalogue does not offer is VALIDATION_FAILED, as is a `date` onboarding would refuse.
   * May be cached for five minutes.
   */
  pathPreviewFor: route({ method: 'GET', path: '/v1/public/path-preview/:segment/:specialtyId/:residencyYear/:examId/:minutes', params: PublicPreviewParams, query: PublicPreviewQuery, response: PublicPathPreview }),
  /** Every live note's title, by subject and part (ADR-0047). May be cached for five minutes. */
  notes: route({ method: 'GET', path: '/v1/public/notes', response: PublicNotes }),
  /** The newest signed-off updates, over all subjects (ADR-0047). May be cached for five minutes. */
  updates: route({ method: 'GET', path: '/v1/public/updates', response: PublicUpdates }),
  /** One of them, whole. NOT_FOUND for a draft, a withdrawn one and no such slug alike. May be cached for five minutes. */
  update: route({ method: 'GET', path: '/v1/public/updates/:slug', params: UpdateParams, response: PublicUpdate }),
  /**
   * A visitor's typed question about `ASK_DEMO`. Needs `WEBSITE_KEY_HEADER`. Never cached. DEMO_LIMIT (429, with
   * `left`, `cap` and `retryAfterSeconds`) once the visitor's or the shared share of the day is used; RATE_LIMITED
   * for a burst from one address; DEPENDENCY_UNAVAILABLE when Rx is busy, down or switched off: none of those cost
   * the visitor an answer.
   */
  askDemo: route({ method: 'POST', path: '/v1/public/ask-demo', body: AskDemoBody, response: AskDemoResponse }),
  /**
   * "Tell me when it opens" (ADR-0022). Needs `WEBSITE_KEY_HEADER`. Never cached. DEPENDENCY_UNAVAILABLE while the list
   * is switched off; RATE_LIMITED (with `retryAfterSeconds`, and `cap`: `visitor` for this
   * address's share, `shared` for the day's) once an address's or the
   * day's share is used.
   */
  waitlistJoin: route({ method: 'POST', path: '/v1/public/waitlist', body: WaitlistJoinBody, response: WaitlistResponse }),
  /** Takes a number off every list. Same key and switch as joining; leaves have their own, larger share per address. */
  waitlistLeave: route({ method: 'POST', path: '/v1/public/waitlist/leave', body: WaitlistLeaveBody, response: WaitlistResponse }),
} as const;

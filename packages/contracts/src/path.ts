import { z } from 'zod';
import { DailyMinutes, SegmentId } from './curriculum';
import { Slug } from './content-blocks';
import { ListeningResume } from './learning-listen';
import { libraryRoutes } from './library';
import { libraryBookRoutes } from './library-book';
import { pathFinishesRoutes } from './path-finishes';
import { pathPlanRoutes } from './path-plan';
import { ThisWeek } from './path-this-week';
import { pathWeeksRoutes } from './path-weeks';
import { pathWeeksPreviewRoutes } from './path-weeks-preview';
import { pathWeeksSayRoutes } from './path-weeks-say';
import { route } from './route';

/** Where a doctor resumes onboarding: the stage step, the goal step, or done (home). */
export const OnboardingStep = z.enum(['stage', 'goal', 'done']);
export type OnboardingStep = z.infer<typeof OnboardingStep>;

/**
 * What the goal step shows under the daily-time chips, computed by the server's planner (rule 7) from the live topic
 * map of the doctor's textbook; see docs/domains/path.md.
 */
export const PathPreview = z.object({
  /** Whole months from today to the exam ("That's 17 months"). */
  monthsLeft: z.number().int().nonnegative(),
  daysLeft: z.number().int().nonnegative(),
  /** Full passes through the path that fit before the exam at this daily time. 0: not even one. */
  rounds: z.number().int().nonnegative(),
  /** When those rounds are done; with 0 rounds, when one pass would be (after the exam). */
  pathDoneBy: z.iso.date(),
  firstMock: z.iso.date(),
  /** Rounds at every daily time on offer, for "15 min gives one round · 45 min gives three". */
  roundsByMinutes: z.array(z.object({ minutes: DailyMinutes, rounds: z.number().int().nonnegative() })),
  /**
   * True while the published topics add up to less than the textbook's planned pass: the length of a pass is then the
   * curriculum's estimate, not the sum of real notes. False once the live map is at least that long.
   */
  provisional: z.boolean(),
});
export type PathPreview = z.infer<typeof PathPreview>;

/** "HH:MM" on a 24-hour clock. */
export const ReminderTime = z.string().regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/, 'a time as HH:MM');

/** An IANA time zone name as a device reports it ("Asia/Kolkata"); the server checks it is one it knows. */
export const TimeZoneId = z.string().min(1).max(64).regex(/^[A-Za-z0-9_+\-/]+$/, 'a time zone name');

/**
 * The daily reminder (spine step 9): a time in the doctor's time zone, and the channels they chose. Sending it is a
 * later item; the choice is the server's from now on.
 */
export const Reminder = z.object({ time: ReminderTime, timezone: TimeZoneId, push: z.boolean(), whatsapp: z.boolean() });
export type Reminder = z.infer<typeof Reminder>;
/** Set or change the reminder, or `{ off: true }` to turn it off: no time, no channels (the time zone is kept). */
export const ReminderOff = z.object({ off: z.literal(true) }).strict();
export const PutReminderBody = z.union([Reminder.strict(), ReminderOff]);
export type PutReminderBody = z.infer<typeof PutReminderBody>;
/** `reminder` is null once it is turned off. */
export const ReminderResponse = z.object({ reminder: Reminder.nullable() });
export type ReminderResponse = z.infer<typeof ReminderResponse>;

export const PathProfile = z.object({
  segment: SegmentId.nullable(),
  residencyYear: z.number().int().min(1).max(3).nullable(),
  specialtyId: z.string().nullable(),
  examId: z.string().nullable(),
  targetDate: z.iso.date().nullable(),
  /** 'calendar': the exam's usual date for the doctor's batch. 'doctor': the doctor changed it. */
  targetDateSetBy: z.enum(['calendar', 'doctor']).nullable(),
  dailyMinutes: DailyMinutes.nullable(),
  /** The textbook Rx set for this goal ("set by Rx"). */
  textbook: z.string().nullable(),
  step: OnboardingStep,
  completedAt: z.iso.datetime().nullable(),
  /** Present once there is an exam date and a daily time. */
  preview: PathPreview.nullable(),
  /** When Rx reminds the doctor each day; null until they set it after their first win, or once they turn it off. */
  reminder: Reminder.nullable(),
  /** The doctor's time zone, from their device (onboarding's finishing save, or the reminder); null before either. */
  timezone: TimeZoneId.nullable(),
});
export type PathProfile = z.infer<typeof PathProfile>;

/** `profile` is null until the doctor's first onboarding save. */
export const PathProfileResponse = z.object({ profile: PathProfile.nullable() });
export type PathProfileResponse = z.infer<typeof PathProfileResponse>;

/**
 * Save some answers. Anything left out keeps its value. The server fills what follows from an answer: a new stage
 * gets its usual exam (and specialty) when the old ones don't apply; a new exam or residency year gets the exam's
 * usual date unless `targetDate` is given. `complete: true` finishes onboarding and needs every answer. `timezone`: the
 * device's IANA zone (the app sends it with `complete`), so Today's days are the doctor's own before any reminder.
 */
export const UpdatePathProfileBody = z
  .object({
    segment: SegmentId,
    residencyYear: z.number().int().min(1).max(3).nullable(),
    specialtyId: z.string().min(1).nullable(),
    examId: z.string().min(1),
    targetDate: z.iso.date(),
    dailyMinutes: DailyMinutes,
    complete: z.literal(true),
    timezone: TimeZoneId,
  })
  .partial()
  .strict();
export type UpdatePathProfileBody = z.input<typeof UpdatePathProfileBody>;

/** A topic as Today shows it, with the doctor's own time estimate. */
export const TodayTopic = z.object({
  slug: z.string(),
  title: z.string(),
  chapter: z.object({ number: z.number().int(), title: z.string() }),
  highYield: z.boolean(),
  /** The doctor's estimate: the note's minutes at their depth, adjusted by their reading pace once there is one. */
  minutes: z.number().int().positive(),
  /** The note's minutes at their depth, before the pace adjustment. */
  noteMinutes: z.number().int().positive(),
  checks: z.number().int().nonnegative(),
  sections: z.array(z.string()),
  /** The free taster topic (spine step 8): never metered. */
  taster: z.boolean(),
});
export type TodayTopic = z.infer<typeof TodayTopic>;

/**
 * Today's "Resume listening from <section>" (R1-25 P7; server plan §6, v2 L7; approved board E1): the note the doctor
 * stopped listening to part way, where, and when. `today` is true when it is the topic Today offers (session or next):
 * that note's place wins whatever its age; otherwise it is the latest unfinished listen place of the last 7 days in any
 * live note, with that note's `slug` and `title`. Opening it starts Listen at `sectionId` / `sentenceId` (the note's own
 * state carries the same place). A note no longer live, finished by listening, or finished (Finish topic) after the
 * place was saved is never offered; a sentence or section a republish removed falls back to its section's start or the
 * note's start.
 */
export const TodayListening = ListeningResume.extend({ slug: Slug, title: z.string(), today: z.boolean() });
export type TodayListening = z.infer<typeof TodayListening>;

/**
 * The session's note as it lies open on Today (ADR-0045): its first words, with the ones the note itself sets in bold,
 * and, for a note she is part-way through, the minutes left and the section she stopped in.
 */
export const TodayPage = z.object({
  slug: Slug,
  lead: z.array(z.object({ text: z.string().min(1), key: z.boolean() })),
  left: z.object({ minutes: z.number().int().positive(), section: z.string().nullable() }).nullable(),
});
export type TodayPage = z.infer<typeof TodayPage>;

/**
 * Today (spine step 10): one ordered session (recall, then the topic, then questions) planned to the daily time, with
 * Rx's one-line reason, the exam countdown and the doctor's progress. Every number is the server's.
 *
 * `status`: `ready` a session to start (the first unread topic: the plan lays what is unread from today, so it is
 * today's whenever nothing was finished today); `doneToday` something was finished today and today's time holds no
 * further topic (`next` is tomorrow's, an optional extra); `noTopics` nothing is published for the doctor's textbook yet; `pathDone` every live topic is finished;
 * `dayOff` the doctor set today off (Your weeks, D-53): no session, `next` is the topic the plan picks up with on
 * `day.resumes` (a head start), and the day stays a day off whatever is read on it.
 */
export const Today = z.object({
  status: z.enum(['ready', 'doneToday', 'noTopics', 'pathDone', 'dayOff']),
  /** The doctor's date today, in their device's time zone (sent with onboarding and the reminder; India before either). */
  date: z.iso.date(),
  exam: z.object({ id: z.string(), name: z.string(), date: z.iso.date(), daysLeft: z.number().int().nonnegative(), monthsLeft: z.number().int().nonnegative() }),
  dailyMinutes: DailyMinutes,
  /** False while the days gone by have asked for a topic the doctor has not read; null before the plan has a day behind it. */
  onPace: z.boolean().nullable(),
  session: z
    .object({
      /** Planned minutes of this session: recall's minutes (when shown) plus the topic's reading time at the doctor's pace (questions add theirs once they exist). */
      minutes: z.number().int().positive(),
      /** Today's recall (R1-07): the cards still to rate and their minutes. Null when none are still to rate (see `recall` below for a recall already done today), and always null while the server's RECALL_IN_TODAY is off. */
      recall: z.object({ cards: z.number().int().positive(), minutes: z.number().int().positive() }).nullable(),
      topic: TodayTopic,
      /** A question set after the note. Null until there is a question bank to draw from. */
      questions: z.object({ count: z.number().int().positive(), minutes: z.number().int().positive(), title: z.string() }).nullable(),
      reason: z.string(),
    })
    .nullable(),
  /**
   * Today's recall (R1-07), whatever the session holds: `cards` still to rate and their `minutes`, and `answered`, the
   * ratings already given in today's recall session (recall is done for today when `cards` is 0 and `answered` is not).
   * Null when nothing is due and nothing was rated today, and while the server's RECALL_IN_TODAY is off. It is here as
   * well as in `session.recall` so a doctor with no topic left today can still reach their due cards.
   */
  recall: z.object({ cards: z.number().int().nonnegative(), minutes: z.number().int().nonnegative(), answered: z.number().int().nonnegative() }).nullable(),
  /** With `doneToday`: tomorrow's topic; with `dayOff`: the topic the plan picks up with. Either may be started now as an extra. */
  next: TodayTopic.nullable(),
  /** True until the doctor finishes their first topic ("No recall yet. Cards start after your first topic."). */
  firstDay: z.boolean(),
  progress: z.object({
    topicsDone: z.number().int().nonnegative(),
    topicsTotal: z.number().int().nonnegative(),
    /**
     * Whole percent of the path's topics finished: `topicsDone` of `topicsTotal`, so the bar and the count always agree
     * (fit-and-finish round 2, A36).
     */
    percent: z.number().int().min(0).max(100),
    week: z.number().int().positive(),
    weeks: z.number().int().positive(),
    /** The path's chapters in plan order with how much of each is done. */
    chapters: z.array(z.object({ number: z.number().int(), title: z.string(), done: z.number().int().nonnegative(), total: z.number().int().positive() })),
  }),
  /** Monday to Sunday of this week: whether the doctor read or answered anything that day. */
  /**
   * `off`: the doctor set that day off (Your weeks), past or still ahead; a day off that was read on is `active` too
   * and shows its tick. The streak passes over a day off that was not read on, and counts one that was. (`off` is
   * always sent; it is optional here only until the app's own fixtures carry it.)
   */
  /** `before`: the day comes before the path began (no ring, not a missed day; premium pass, ADR-0033 boards). Always sent; optional for older fixtures. */
  week: z.object({ days: z.array(z.object({ date: z.iso.date(), active: z.boolean(), off: z.boolean().optional(), before: z.boolean().optional() })).length(7), streak: z.number().int().nonnegative() }),
  /**
   * The day the path's last unread topic is laid on, the same date the Path shows (`PathPlan.finishBy`), so one finish
   * date shows everywhere (premium pass, R1-252). Null with nothing left. Always sent; optional for older fixtures.
   */
  finishBy: z.iso.date().nullable().optional(),
  /**
   * The first unread topic laid on a day after today, with that day ("Next, on Monday"; R1-252). Null when none is.
   * Always sent; optional for older fixtures.
   */
  later: z.object({ topic: TodayTopic, on: z.iso.date() }).nullable().optional(),
  /**
   * Today's reading time (Your weeks). `set`: the doctor set this day and it differs from the daily time (`minutes`
   * below `dailyMinutes` is a short day, above a long one, 0 a day off). On a day off `resumes` is the next day with
   * reading time, null when none comes before the exam; `next` is the topic it picks up with, and the day stays a
   * day off whatever is read on it. Always sent; optional here only until the app's own fixtures carry it.
   */
  day: z.object({ minutes: z.number().int().nonnegative(), set: z.boolean(), resumes: z.iso.date().nullable() }).optional(),
  /** On a day off: a topic was finished today, so it was read ahead ("You read ahead today."). Always sent; optional for older fixtures. */
  readAhead: z.boolean().optional(),
  /** "Resume listening from <section>" (R1-25 P7), or null. Always sent; optional here only until the app's own fixtures carry it. */
  listening: TodayListening.nullable().optional(),
  /**
   * The open page of the session's note, or null: no session, a goal-switch preview, or it could not be read (Today
   * never waits on it). Always sent; optional for older fixtures and an API a version behind.
   */
  page: TodayPage.nullable().optional(),
  /**
   * The week's notes and the plan's one line, for Today's week card (ADR-0036). Null while nothing is published for the
   * doctor's textbook. Always sent; optional here for an API a version behind the app, and for older fixtures.
   */
  thisWeek: ThisWeek.nullable().optional(),
  /** The first mock on the plan, if it is still ahead. */
  firstMock: z.iso.date().nullable(),
  reminder: Reminder.nullable(),
});
export type Today = z.infer<typeof Today>;
/** `today` is null until onboarding is finished. */
export const TodayResponse = z.object({ today: Today.nullable() });
export type TodayResponse = z.infer<typeof TodayResponse>;

/**
 * A switch of stage or goal (spine step 14, R1-10), as a change to the saved goal: any subset of the goal's answers,
 * filled and checked by the same rules as onboarding. Confirmed with `PUT /v1/path/profile` (`complete: true`);
 * previewed, without saving anything, with `POST /v1/path/switch/preview`.
 */
export const SwitchBody = UpdatePathProfileBody.omit({ complete: true, timezone: true }).strict();
export type SwitchBody = z.input<typeof SwitchBody>;

/**
 * What a change would do, before the doctor confirms (nothing is saved): the goal as the server would keep it (with
 * its preview), whether it differs from the saved one, whether it is a switch that starts the plan again today
 * (`restarts`: stage, year, specialty, exam or date changed; false for a change of daily time alone, which re-lays the
 * same plan from its own start), Today as it would be planned, and the finished topics: those on the new goal's path
 * (`topicsKept`) and those that stay finished in the doctor's history but are not on it (`topicsElsewhere`).
 */
export const SwitchPreviewResponse = z.object({
  profile: PathProfile,
  changed: z.boolean(),
  restarts: z.boolean(),
  today: Today.nullable(),
  topicsKept: z.number().int().nonnegative(),
  topicsElsewhere: z.number().int().nonnegative(),
});
export type SwitchPreviewResponse = z.infer<typeof SwitchPreviewResponse>;

/** A goal as the history keeps it. */
export const GoalSnapshot = z.object({
  segment: SegmentId.nullable(),
  residencyYear: z.number().int().nullable(),
  specialtyId: z.string().nullable(),
  examId: z.string().nullable(),
  targetDate: z.iso.date().nullable(),
  dailyMinutes: z.number().int().nullable(),
});
export type GoalSnapshot = z.infer<typeof GoalSnapshot>;

/** One switch: the goal before and after, when, and the topics finished on the earlier plan. */
export const GoalChange = z.object({ changedAt: z.iso.datetime(), from: GoalSnapshot, to: GoalSnapshot, topicsFinished: z.number().int().nonnegative() });
export type GoalChange = z.infer<typeof GoalChange>;
/** The doctor's switches, newest first (at most 20). */
export const GoalHistoryResponse = z.object({ changes: z.array(GoalChange) });
export type GoalHistoryResponse = z.infer<typeof GoalHistoryResponse>;

export const pathRoutes = {
  getProfile: route({ method: 'GET', path: '/v1/path/profile', response: PathProfileResponse, auth: true }),
  updateProfile: route({ method: 'PUT', path: '/v1/path/profile', body: UpdatePathProfileBody, response: PathProfileResponse, auth: true }),
  putReminder: route({ method: 'PUT', path: '/v1/path/reminder', body: PutReminderBody, response: ReminderResponse, auth: true }),
  today: route({ method: 'GET', path: '/v1/today', response: TodayResponse, auth: true }),
  previewSwitch: route({ method: 'POST', path: '/v1/path/switch/preview', body: SwitchBody, response: SwitchPreviewResponse, auth: true }),
  goalHistory: route({ method: 'GET', path: '/v1/path/history', response: GoalHistoryResponse, auth: true }),
  ...libraryRoutes,
  ...libraryBookRoutes,
  ...pathPlanRoutes,
  ...pathFinishesRoutes,
  ...pathWeeksRoutes,
  ...pathWeeksPreviewRoutes,
  ...pathWeeksSayRoutes,
} as const;

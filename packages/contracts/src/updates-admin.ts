import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { route } from './route';
import { UpdateDocument } from './update-doc';
import { UpdatePlace } from './update-places';
import { UpdateArticle } from './updates';

/**
 * Checking updates before doctors see them (ADR-0038 §4). An update is a draft until an admin doctor signs off the exact
 * words they read (`hash`). A claim is `supported` when its quote is in the original; `look` when the machine could not
 * be sure, so the signing doctor says they read it in the original; `unsourced` when it rests on nothing, which cannot
 * be signed off at all.
 */
export const ClaimState = z.enum(['supported', 'look', 'unsourced']);
export type ClaimState = z.infer<typeof ClaimState>;
export const ClaimCheck = z.object({
  id: ContentId,
  text: z.string(),
  state: ClaimState,
  /** Why, in a few words a doctor reads ("The words were not found in the original"). */
  why: z.string(),
  quote: z.string().nullable(),
  url: z.string().nullable(),
  sourceName: z.string(),
});
export type ClaimCheck = z.infer<typeof ClaimCheck>;

/**
 * The second reading of a draft, by a model that did not write it: under way, done, or `missing` when it could not be
 * made. Nothing is signed off while it runs; when it is missing, the claims say so and the doctor reads every line.
 */
export const SecondReading = z.enum(['running', 'done', 'missing']);
export type SecondReading = z.infer<typeof SecondReading>;

export const DraftState = z.enum(['ready', 'sentBack']);
export const AdminUpdateSummary = z.object({
  id: z.uuid(),
  slug: Slug,
  title: z.string(),
  specialties: z.array(z.string()),
  sourceName: z.string(),
  publishedOn: z.iso.date(),
  /** `engine`: written by the content engine. `hand`: sent in by a person. */
  origin: z.enum(['engine', 'hand']),
  draft: z.object({ state: DraftState, sentBackFor: z.string().nullable(), look: z.number().int(), unsourced: z.number().int(), secondReading: SecondReading, updatedAt: z.iso.datetime() }).nullable(),
  live: z.object({ version: z.number().int(), checkedBy: z.string(), checkedAt: z.iso.datetime() }).nullable(),
  withdrawn: z.object({ reason: z.string(), at: z.iso.datetime() }).nullable(),
});
export type AdminUpdateSummary = z.infer<typeof AdminUpdateSummary>;

export const EngineDay = z.object({
  specialtyId: z.string(),
  day: z.iso.date(),
  state: z.enum(['running', 'done', 'failed']),
  found: z.number().int(),
  written: z.number().int(),
  /** What it did, in one line. */
  note: z.string(),
});
export type EngineDay = z.infer<typeof EngineDay>;

export const AdminUpdateList = z.object({
  updates: z.array(AdminUpdateSummary),
  questionsWaiting: z.number().int(),
  engine: z.object({ on: z.boolean(), days: z.array(EngineDay) }),
});
export type AdminUpdateList = z.infer<typeof AdminUpdateList>;

export const AdminUpdateDetail = AdminUpdateSummary.extend({
  /** The draft exactly as doctors would see it, with what the sign-off needs. Null: nothing waits. */
  review: z
    .object({
      hash: z.string(),
      article: UpdateArticle,
      claims: z.array(ClaimCheck),
      secondReading: SecondReading,
      /** Words of the update the page itself does not show: what a screen reader says, and lines on notes not live yet. */
      unseen: z.array(z.object({ where: z.string(), words: z.string() })),
      /** For a claim to look at, by its id: the places whose words speak of it, for the doctor to change (ADR-0043). */
      places: z.record(z.string(), z.array(UpdatePlace)).default({}),
    })
    .nullable(),
});
export type AdminUpdateDetail = z.infer<typeof AdminUpdateDetail>;

export const AdminUpdateParams = z.object({ id: z.uuid() }).strict();
export const CORRECTION_MAX = 240;
export const PublishUpdateBody = z
  .object({ hash: z.string().regex(/^[0-9a-f]{64}$/), /** The `look` claims the signing doctor read in the original themselves. */ seen: z.array(ContentId).max(500), /** Over a live version, always given: what that one said wrong, in one line doctors will see, or null when only wording or pictures changed. */ correction: z.string().trim().min(10).max(CORRECTION_MAX).nullable().optional() })
  .strict();
export type PublishUpdateBody = z.infer<typeof PublishUpdateBody>;
/** The reviewing doctor's own words in the draft that was on screen (`hash`), each at its place. */
export const RewordUpdateBody = z
  .object({ hash: z.string().regex(/^[0-9a-f]{64}$/), changes: z.array(z.object({ at: z.string().min(1).max(120), words: z.string().trim().min(1).max(700) }).strict()).min(1).max(20) })
  .strict();
export type RewordUpdateBody = z.infer<typeof RewordUpdateBody>;
const Reason = z.string().trim().min(5).max(500);
/** Only the draft that was on screen is thrown away. */
export const DiscardUpdateBody = z.object({ hash: z.string().regex(/^[0-9a-f]{64}$/) }).strict();
export const SendBackUpdateBody = z.object({ hash: z.string().regex(/^[0-9a-f]{64}$/), reason: Reason }).strict();
export const WithdrawUpdateBody = z.object({ reason: Reason }).strict();

export const AdminUpdateQuestion = z.object({ id: z.uuid(), slug: Slug, title: z.string(), words: z.string(), askedAt: z.iso.datetime(), /** Rx had no answer and passed it on; false: the doctor sent it. */ byRx: z.boolean().default(false) });
export const AdminUpdateQuestions = z.object({ questions: z.array(AdminUpdateQuestion) });
export type AdminUpdateQuestions = z.infer<typeof AdminUpdateQuestions>;
export const AnswerUpdateQuestionBody = z.object({ words: z.string().trim().min(5).max(1200) }).strict();
export const ClosedUpdateQuestion = z.object({ id: z.uuid() });
export const AnsweredUpdateQuestion = z.object({ id: z.uuid(), by: z.string() });

export const RunEngineBody = z.object({ specialtyId: Slug }).strict();
/** The run goes on in the background: `started` false when the engine is off or that specialty's day is running. */
export const RunEngineResponse = z.object({ started: z.boolean(), why: z.string() });
export type RunEngineResponse = z.infer<typeof RunEngineResponse>;

/** An update with its drawings is a few hundred KiB at most. */
export const UPDATE_BODY_LIMIT = 1024 * 1024;
const admin = '/v1/admin/updates';
const at = `${admin}/:id` as const;
export const updateAdminRoutes = {
  list: route({ method: 'GET', path: admin, response: AdminUpdateList, admin: true }),
  detail: route({ method: 'GET', path: at, params: AdminUpdateParams, response: AdminUpdateDetail, admin: true }),
  /** Saves a draft (by slug), new or in place of the one waiting, and checks it. What doctors see does not change. */
  draft: route({ method: 'POST', path: admin, body: UpdateDocument, response: AdminUpdateDetail, admin: true, bodyLimit: UPDATE_BODY_LIMIT }),
  discard: route({ method: 'POST', path: `${at}/discard`, params: AdminUpdateParams, body: DiscardUpdateBody, response: z.object({ id: z.uuid() }), admin: true }),
  publish: route({ method: 'POST', path: `${at}/publish`, params: AdminUpdateParams, body: PublishUpdateBody, response: AdminUpdateDetail, admin: true }),
  /** Changes a few words of the draft and checks the whole of it again. */
  reword: route({ method: 'POST', path: `${at}/words`, params: AdminUpdateParams, body: RewordUpdateBody, response: AdminUpdateDetail, admin: true }),
  sendBack: route({ method: 'POST', path: `${at}/send-back`, params: AdminUpdateParams, body: SendBackUpdateBody, response: AdminUpdateDetail, admin: true }),
  withdraw: route({ method: 'POST', path: `${at}/withdraw`, params: AdminUpdateParams, body: WithdrawUpdateBody, response: AdminUpdateDetail, admin: true }),
  questions: route({ method: 'GET', path: '/v1/admin/update-questions', response: AdminUpdateQuestions, admin: true }),
  answer: route({ method: 'POST', path: '/v1/admin/update-questions/:id/answer', params: AdminUpdateParams, body: AnswerUpdateQuestionBody, response: AnsweredUpdateQuestion, admin: true }),
  /** Leaves a question without an answer (it is not about the update, or cannot be answered here). An answer may still follow. */
  close: route({ method: 'POST', path: '/v1/admin/update-questions/:id/close', params: AdminUpdateParams, response: ClosedUpdateQuestion, admin: true }),
  run: route({ method: 'POST', path: '/v1/admin/update-engine/run', body: RunEngineBody, response: RunEngineResponse, admin: true }),
} as const;

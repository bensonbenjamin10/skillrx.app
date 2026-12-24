import { z } from 'zod';
import { Slug } from './content-blocks';
import { AdminDraft, BlockIdChanges, ContentHash, ImportIssue, LearnerState, SlugParams } from './content';
import { ConceptCheck } from './concepts';
import { route } from './route';

/**
 * The content pack (R1-270, ADR-0037): the notes of the repository's `content/` folder, as this build ships them. An
 * admin loads them as drafts by name, so a reviewed file reaches the server as it was merged, never retyped on the
 * way. Loading makes a draft and nothing else: learners see it only after a sign-off.
 */

/**
 * Where the pack's note stands against what the server holds.
 * `new`: the topic was never stored. `changed`: it differs from every version stored, and no draft is open.
 * `live`: it is what learners read. `waiting`: it is the open draft. `draft_open`: another draft is open.
 * `earlier`: the server held this text before and moved on (superseded, withdrawn or discarded).
 */
export const PackState = z.enum(['new', 'changed', 'live', 'waiting', 'draft_open', 'earlier']);
export type PackState = z.infer<typeof PackState>;

export const PackTopic = z.object({
  slug: Slug,
  title: z.string(),
  book: Slug,
  chapter: z.number().int(),
  order: z.number().int(),
  contentHash: ContentHash,
  state: PackState,
});
export type PackTopic = z.infer<typeof PackTopic>;

/** `unreadable`: files that did not pass this build's document rules, by path; they cannot be loaded. */
export const PackList = z.object({ topics: z.array(PackTopic), unreadable: z.array(z.string()) });
export type PackList = z.infer<typeof PackList>;

export const PackTopicDetail = PackTopic.extend({
  /** The live version it would replace: its number and hash. Null when nothing is live. */
  live: z.object({ version: z.number().int(), contentHash: ContentHash }).nullable(),
  learnerState: LearnerState,
  /** Against the last published version, live or since withdrawn: true when only concepts, concept links and the concepts questions name differ; null when none was published. */
  onlyConcepts: z.boolean().nullable(),
  /** Concept links in the note. */
  links: z.number().int().min(0),
  blocks: z.number().int(),
  /** Why the import would refuse it (the chapter is missing, a kept id changed its type): empty when it can be loaded. */
  issues: z.array(ImportIssue),
  /** Block ids against the last published version; null when there are issues. */
  changes: BlockIdChanges.nullable(),
  concepts: ConceptCheck.nullable(),
});
export type PackTopicDetail = z.infer<typeof PackTopicDetail>;

/** The hash and the live hash the preview showed: a different build, a note signed off since, or a note whose state is not `new` or `changed` answers `409 CONFLICT`. */
export const PackLoadBody = z.object({ contentHash: ContentHash, liveHash: ContentHash.nullable() }).strict();
export type PackLoadBody = z.infer<typeof PackLoadBody>;

const base = '/v1/admin/content/pack' as const;

export const contentPackRoutes = {
  list: route({ method: 'GET', path: base, response: PackList, admin: true }),
  topic: route({ method: 'GET', path: `${base}/:slug`, params: SlugParams, response: PackTopicDetail, admin: true }),
  /** Imports the pack's note as the topic's draft, with every rule and audit row of the import route. */
  load: route({ method: 'POST', path: `${base}/:slug/draft`, params: SlugParams, body: PackLoadBody, response: AdminDraft, admin: true }),
} as const;

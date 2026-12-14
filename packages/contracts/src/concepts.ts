import { z } from 'zod';
import { ContentId, ReadRichText, RichText, Slug } from './content-blocks';
import { route } from './route';

/**
 * Concept links (R1-20, ADR-0025: a concept is declared by the note that teaches it). The home note declares each
 * concept it teaches in `concepts`; any note links one by a span's `concept` slug; a question names what it tests in
 * `concepts`. The rows behind the routes are written from the signed document when it goes live (content context).
 * The whole contract is here so the app can build against it; each route comes with its server code (R1-20b, R1-20c).
 */

/** A definition is read whole in the peek, never cut: on a 390 phone this is about four lines (design, 14 Dec). */
export const CONCEPT_DEFINITION_MAX = 200;
/** Links are sparse (board rule C1): in one part (a paragraph, a row, an item) at most this many concept spans. */
export const CONCEPT_SPANS_PER_PART = 2;

/** A concept as its home note declares it. Signed off with the note (canon 06). */
export const ConceptDecl = z
  .object({
    slug: Slug,
    name: z.string().min(1).max(80),
    /** Plain words with bold and italic only; at most CONCEPT_DEFINITION_MAX characters of text. */
    definition: RichText,
    /** The block of this note that teaches it: "Open in note" lands there. Shown at every depth. */
    block: ContentId,
  })
  .strict();
export type ConceptDecl = z.infer<typeof ConceptDecl>;

// ---- The note read, GET /v1/topics/:slug (the same for every doctor) ----

/**
 * A concept linked or declared in the note, with its home. Only concepts whose home note is live are listed: a link
 * to any other reads as plain text.
 */
export const ConceptPeek = z.object({
  slug: Slug,
  name: z.string(),
  definition: ReadRichText,
  home: z.object({
    topic: Slug,
    title: z.string(),
    /** The section (level-1 heading) the teaching block sits in; null before the note's first section. */
    section: z.string().nullable(),
    block: ContentId,
  }),
  /** Its home is this note: the peek offers "Go to section". */
  here: z.boolean(),
});
export type ConceptPeek = z.infer<typeof ConceptPeek>;

// ---- Her standing, GET /v1/learning/topics/:slug/state (per doctor; sent from R1-20b) ----

/**
 * One row per concept of the note read's `concepts`. `missed` and `right`: questions naming the concept (in any live
 * note) whose latest counted answer is wrong or right. The app draws the missed link from two misses.
 */
export const ConceptStanding = z.object({
  slug: Slug,
  missed: z.number().int().min(0),
  right: z.number().int().min(0),
  /** "In your cards". */
  carded: z.boolean(),
  /** False: "Its note isn't in your book" (no Open in note). */
  homeInYourBook: z.boolean(),
  /** False: its home note would not open now ("Opens tomorrow"), by the reading gate's rule. */
  opensNow: z.boolean(),
});
export type ConceptStanding = z.infer<typeof ConceptStanding>;

// ---- Loaded after the peek opens, and at the note's end (R1-20c) ----

/** A place a concept is linked: her book, her depth. */
export const ConceptPlace = z.object({
  topic: Slug,
  title: z.string(),
  section: z.string().nullable(),
  block: ContentId,
  part: z.string().nullable(),
});
export type ConceptPlace = z.infer<typeof ConceptPlace>;

/** GET /v1/concepts/:slug/places?from=<topic>: "Also in". Never its home note (that is "Taught in"). */
export const ConceptPlaces = z.object({
  /** The sections of `from` that link it, one per section at her depth, in reading order (the app leaves out the one it opened from). */
  inThisNote: z.array(ConceptPlace.omit({ topic: true, title: true })),
  /** One per note (its first link), her book and her depth, in book order; never `from`, never its home. */
  otherNotes: z.array(ConceptPlace).max(20),
  otherNotesTotal: z.number().int().min(0),
});
export type ConceptPlaces = z.infer<typeof ConceptPlaces>;

/**
 * GET /v1/topics/:slug/backlinks: links in other live notes of her book, at her depth, to concepts this note teaches,
 * one per (note, section), in book order. `line` is the words around the link (its paragraph, item or step, cut; in a table, its row read across, cells joined
 * with " · ", the linked cell kept whole).
 */
export const Backlinks = z.object({
  places: z.array(ConceptPlace.extend({ line: z.string() })).max(20),
  /** "This note comes up in N other places". */
  total: z.number().int().min(0),
});
export type Backlinks = z.infer<typeof Backlinks>;

/** POST /v1/cards/concepts/:slug (Save as card): 200 again with `created: false`; NOT_FOUND when it has no live home. */
export const ConceptCardMade = z.object({ cardId: z.uuid(), created: z.boolean() });
export type ConceptCardMade = z.infer<typeof ConceptCardMade>;

const ConceptParams = z.object({ slug: Slug }).strict();
/** `from`: the note the peek was opened in (left out: `inThisNote` is empty). */
export const ConceptPlacesQuery = z.object({ from: Slug.optional() }).strict();
export type ConceptPlacesQuery = z.infer<typeof ConceptPlacesQuery>;

/** POST /v1/admin/content/concepts/rebuild: the concept rows of one live note, or of all, written again from their documents. */
export const ConceptRebuildBody = z.object({ topic: Slug.optional() }).strict();
export type ConceptRebuildBody = z.infer<typeof ConceptRebuildBody>;
export const ConceptRebuildResponse = z.object({
  notes: z.number().int().min(0),
  homes: z.number().int().min(0),
  links: z.number().int().min(0),
  questions: z.number().int().min(0),
  /** Live notes whose rows could not be written (another live note teaches one of their concepts); their old rows stay. */
  refused: z.array(z.object({ topic: Slug, slugs: z.array(Slug) })),
  /** Live notes whose rebuild failed for another reason (its typed code); their old rows stay and the others go on. */
  failed: z.array(z.object({ topic: Slug, code: z.string() })),
});
export type ConceptRebuildResponse = z.infer<typeof ConceptRebuildResponse>;

/** GET /v1/admin/content/concepts: the concept rows of live notes (the connector's `check_concepts`). */
export const ConceptRowsQuery = z.object({ topic: Slug.optional() }).strict();
export type ConceptRowsQuery = z.infer<typeof ConceptRowsQuery>;
export const ConceptRowsStatus = z.object({
  liveNotes: z.number().int().min(0),
  /** Live notes whose signed document declares at least one concept. */
  teaching: z.number().int().min(0),
  homes: z.number().int().min(0),
  links: z.number().int().min(0),
  questions: z.number().int().min(0),
  /** Live notes whose rows teach fewer concepts than their document declares (refused or never written), by slug. */
  behind: z.array(z.object({ topic: Slug, declared: z.number().int().min(0), homes: z.number().int().min(0) })),
});
export type ConceptRowsStatus = z.infer<typeof ConceptRowsStatus>;
const CardIdParams = z.object({ id: z.uuid() }).strict();

/** Her concept cards (R1-20b; recall is free: neither asks the meter), "Also in" and the note's backlinks (R1-20c). */
export const conceptRoutes = {
  places: route({ method: 'GET', path: '/v1/concepts/:slug/places', params: ConceptParams, query: ConceptPlacesQuery, response: ConceptPlaces, auth: true }),
  backlinks: route({ method: 'GET', path: '/v1/topics/:slug/backlinks', params: ConceptParams, response: Backlinks, auth: true }),
  rebuild: route({ method: 'POST', path: '/v1/admin/content/concepts/rebuild', body: ConceptRebuildBody, response: ConceptRebuildResponse, admin: true }),
  /** Query: `ConceptRowsQuery`; NOT_FOUND for a named note that is not live. */
  rows: route({ method: 'GET', path: '/v1/admin/content/concepts', response: ConceptRowsStatus, admin: true }),
  /** Save as card: once per doctor and concept; again answers the same card with `created: false`. */
  saveCard: route({ method: 'POST', path: '/v1/cards/concepts/:slug', params: ConceptParams, response: ConceptCardMade, auth: true }),
  /**
   * Undo a Save: 204, no body. Only a concept card she saved that was never rated, reported, checked or put in a
   * recall session; else 409 CONFLICT (the app offers "Set aside"). Another doctor's card or none: NOT_FOUND.
   */
  undoCard: route({ method: 'DELETE', path: '/v1/cards/:id', params: CardIdParams, response: z.null(), auth: true }),
} as const;

// ---- Admin: what a document does with concepts (validate, the draft, the live version) ----

export const ConceptCheck = z.object({
  /** Declared by this note. */
  declared: z.array(Slug),
  /** Linked here, not declared here, and no live note teaches it yet: plain text until its home goes live. */
  notYetDefined: z.array(Slug),
  /** Declared here but already taught by another live note: sign-off refuses until one of them gives it up. */
  taken: z.array(z.object({ slug: Slug, topic: Slug, title: z.string() })),
  /** Declared by the live version but not by this one: the live notes linking it read it as plain text once this is signed off. */
  noLongerDeclared: z.array(z.object({ slug: Slug, linkedBy: z.number().int().min(0) })),
});
export type ConceptCheck = z.infer<typeof ConceptCheck>;

import { z } from 'zod';
import { ActiveId, ACTIVE_MOMENT_KINDS, Sha256Hex } from './active';
import { ContentId, Slug } from './content-blocks';
import { MediaSource } from './content-media';

/**
 * Alpha active lessons in the media library (ADR-0008 §6). A lesson is the content side's signed export, copied into
 * our bucket file by file and pinned by the sha256 of its signed manifest (which binds every file, the tutor pack and
 * the proof). It plays only from a live note that pins it, in a sandbox, under a short-lived run link.
 */

/** Our budget for one lesson (ADR-0008 §5): a tighter cap than Alpha's 25 MB, for low-end Android and offline. */
export const LESSON_MAX_BYTES = 12 * 1024 * 1024;
/** And its length: a lesson in a note is at most 20 minutes. */
export const LESSON_MAX_SECONDS = 20 * 60;

/**
 * Import a lesson under our id from the content side's export folder at `from`, on an https host the server allows
 * (`ACTIVE_LESSON_SOURCE_HOSTS`): `manifest.json`, `tutor.json`, `proof.json`, `signature.json` and `package/<path>` for
 * every file. The host is not trusted: the signature and every file's sha256 are checked before anything is kept.
 */
export const ImportLessonBody = z
  .object({
    from: z
      .url({ protocol: /^https$/, error: 'the export folder is an https url' })
      .refine((u) => u.endsWith('/') && !u.includes('?') && !u.includes('#'), 'the export folder url ends with / (no query)'),
    source: MediaSource,
  })
  .strict()
  .superRefine((b, ctx) => {
    if (!['partner', 'commissioned', 'own'].includes(b.source.origin))
      ctx.addIssue({ code: 'custom', path: ['source', 'origin'], message: "an active lesson is a partner's, commissioned or our own" });
    if (b.source.licence === 'youtube-embed') ctx.addIssue({ code: 'custom', path: ['source', 'licence'], message: 'youtube-embed is only for a video' });
  });
export type ImportLessonBody = z.infer<typeof ImportLessonBody>;

export const LessonIdParams = z.object({ id: ContentId }).strict();
/** A lesson as run from a note: the topic it is in and our media id. */
export const NoteLessonParams = z.object({ topic: Slug, id: ContentId }).strict();

/**
 * A run of a lesson: the sandboxed page to open (`runUrl`, under a run token that ends at `expiresAt`) and what the host
 * needs to talk to it over the bridge, from the signed manifest. Never anything about the doctor.
 */
export const LessonRun = z.object({
  id: z.string(),
  contentHash: Sha256Hex,
  runUrl: z.url(),
  expiresAt: z.iso.datetime(),
  title: z.string(),
  /** The lesson's typical length, rounded up to minutes. */
  minutes: z.number().int(),
  lang: z.string(),
  resume: z.boolean(),
  moments: z.array(z.object({ id: ActiveId, kind: z.enum(ACTIVE_MOMENT_KINDS), title: z.string() })),
  targets: z.array(z.object({ id: ActiveId, label: z.string() })),
});
export type LessonRun = z.infer<typeof LessonRun>;

/** Where a run's files are served (not JSON): `<api>/v1/active/r/<token>/<path>`. Alpha's player v3 reads its content hash from this exact path. */
export const ACTIVE_RUN_PREFIX = '/v1/active/r/';

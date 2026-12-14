import { z } from 'zod';
import { ContentId, Slug } from './content-blocks';
import { MediaSource } from './content-media';
import { knownLicence, recordedSource, StatedSource } from './media-licence';

/**
 * Videos in the media library (ADR-0008 §4, D-33). A video is not stored by us: the library entry names its host and
 * the host's reference, its length, and our own reviewed transcript, and is pinned by a hash over those
 * (`videoManifestHash`), so a note pins exactly the video, length and words a doctor signed off. A signed-in doctor
 * asks for a play grant; the host's adapter answers with what the one player needs.
 *
 * - `youtube`: a public YouTube video, played in YouTube's own player (youtube-nocookie), never downloaded. The grant
 *   is the video id and the start and end.
 * - `cloudflare-stream`, `vimeo`: our own recordings, played as HLS from a short-lived signed link.
 */

export const VIDEO_PROVIDERS = ['youtube', 'cloudflare-stream', 'vimeo'] as const;
export type VideoProvider = (typeof VIDEO_PROVIDERS)[number];

/** The longest video the library takes (a note's block allows 30 minutes; a range of a longer lecture is fine). */
export const VIDEO_MAX_SECONDS = 4 * 60 * 60;
/** Our transcript of a video: plain text, at most this long. */
export const TRANSCRIPT_MAX_CHARS = 200_000;

/** A host's reference, as each host writes it. */
export const VIDEO_REF: Record<VideoProvider, RegExp> = {
  youtube: /^[A-Za-z0-9_-]{11}$/,
  'cloudflare-stream': /^[0-9a-f]{32}$/,
  vimeo: /^\d{5,12}$/,
};

/** A part is at least this long (plan F7). */
export const VIDEO_PART_MIN_SECONDS = 5;
/** The hosts a part can be taken on: Stream cuts a clip; YouTube plays a range. Vimeo has no clip, so its parts are refused. */
export const VIDEO_PART_PROVIDERS: readonly VideoProvider[] = ['youtube', 'cloudflare-stream'];

const LectureSeconds = z.number().int().min(0).max(VIDEO_MAX_SECONDS);
/**
 * Import a part of a video already in the library (R1-105, ADR-0027): `of` names the whole lecture by our id; `from`
 * and `to` are in its seconds. The part is its own library entry with its own id and its own transcript (the words of
 * the part only), so a note, Rx, search and an older app only ever see the part.
 */
export const ImportVideoPart = z.object({ of: ContentId, from: LectureSeconds, to: LectureSeconds }).strict();
export type ImportVideoPart = z.infer<typeof ImportVideoPart>;

/** The fields of a video import, before the checks that span them. */
const ImportVideoFields = z
  .object({
    provider: z.enum(VIDEO_PROVIDERS),
    /** The host's id: an 11-character YouTube id, a Stream uid, or a Vimeo number. Left out for a part (it is the lecture's, or the cut's). */
    ref: z.string().min(1).max(64).optional(),
    /** A part of a library video (see `ImportVideoPart`). */
    part: ImportVideoPart.optional(),
    title: z.string().min(1).max(200),
    durationSec: z.number().int().min(5).max(VIDEO_MAX_SECONDS),
    /** Our own reviewed transcript in English (required before a video can go live, ADR-0008 §4). */
    transcript: z.string().trim().min(20, 'a transcript is the words of the video; this is too short').max(TRANSCRIPT_MAX_CHARS),
    /** The video carries English captions (YouTube's own, or ours on Stream or Vimeo). */
    captions: z.literal(true, { error: 'every video needs English captions before it can go live' }),
    source: MediaSource,
  })
  .strict();

/**
 * Import a video under our id. The id is ours for good; the same video, length and transcript again is a retry, and
 * anything different under a used id is refused (a pin never changes). A YouTube video is played in YouTube's own
 * player under its embed terms, so it is recorded as origin `youtube`, licence `youtube-embed`, and nothing else is.
 * Whose recording a hosted video is, and under what licence, is the content head's to state (ADR-0024).
 */
export const ImportVideoBody = ImportVideoFields.superRefine((b, ctx) => {
  if (b.part) {
    if (b.ref !== undefined) ctx.addIssue({ code: 'custom', path: ['ref'], message: "a part has no ref of its own: it is the lecture's (YouTube) or the cut's (Stream)" });
    if (!VIDEO_PART_PROVIDERS.includes(b.provider))
      ctx.addIssue({ code: 'custom', path: ['provider'], message: `${b.provider} cannot cut a part; cut it on ${b.provider} and import the clip as its own video` });
    if (b.part.to - b.part.from < VIDEO_PART_MIN_SECONDS)
      ctx.addIssue({ code: 'custom', path: ['part', 'to'], message: `a part runs at least ${VIDEO_PART_MIN_SECONDS} s after its start` });
  } else if (b.ref === undefined) ctx.addIssue({ code: 'custom', path: ['ref'], message: "the host's video id is required" });
  else if (!VIDEO_REF[b.provider].test(b.ref)) ctx.addIssue({ code: 'custom', path: ['ref'], message: `not a ${b.provider} video id` });
  const youtube = b.provider === 'youtube';
  if (youtube !== (b.source.origin === 'youtube') || youtube !== (b.source.licence === 'youtube-embed'))
    ctx.addIssue({ code: 'custom', path: ['source'], message: 'a YouTube video has origin youtube and licence youtube-embed; a video on our own host has neither' });
});
export type ImportVideoBody = z.infer<typeof ImportVideoBody>;

/** A video as the content head states it on the admin connector: the licence in the source's own words. */
export const StatedVideo = ImportVideoFields.extend({ source: StatedSource });
export type StatedVideo = z.infer<typeof StatedVideo>;
/**
 * What the import route is sent for it: the same video, its source as the library records it. A YouTube video plays
 * in YouTube's own player, so it is recorded as origin `youtube`, licence `youtube-embed`, whatever licence its page
 * states ("Standard YouTube Licence", "Creative Commons"); words that are not simply "YouTube embed" are kept in `stated`.
 */
export function recordedVideo(v: StatedVideo): z.input<typeof ImportVideoBody> {
  if (v.provider !== 'youtube') return { ...v, source: recordedSource(v.source) };
  const { licence, agreement: _none, ...rest } = v.source;
  return { ...v, source: { ...rest, origin: 'youtube', licence: 'youtube-embed', ...(knownLicence(licence) === 'youtube-embed' ? {} : { stated: licence }) } };
}

/** The text the manifest hash is taken over. One rule for the server that pins and anyone who checks a pin. */
export const videoManifest = (provider: VideoProvider, ref: string, durationSec: number, transcriptSha256: string): string =>
  `skillrx-video-v1\n${provider}\n${ref}\n${durationSec}\n${transcriptSha256}`;
/**
 * A part's manifest (v2): the lecture it is taken from and where, never the host's id of a Stream cut (that exists
 * only after the cut, so a retry must find the part before cutting again). A whole video keeps v1: no pin moves.
 */
export const videoPartManifest = (provider: VideoProvider, durationSec: number, transcriptSha256: string, part: ImportVideoPart): string =>
  `skillrx-video-v2\n${provider}\n${durationSec}\n${transcriptSha256}\n${part.of}\n${part.from}\n${part.to}`;

/** Where a part sits in its lecture, on the wire: the lecture's seconds and the lecture's length. */
export const VideoPart = z.object({ from: z.number().int(), to: z.number().int(), sourceSec: z.number().int() });
export type VideoPart = z.infer<typeof VideoPart>;

/**
 * The one mapping from a part's own time to its host's time (YouTube plays the lecture, so its player is told the
 * lecture's seconds). `range` is in the part's time (0 to its length, as chapters and play links are); the answer
 * always ends inside the part, so the player stops at the part's end. Used by the server's grant and by the app's
 * player (the app sets the embed's start and end from this, never from the part's own time).
 */
export function hostRange(part: Pick<VideoPart, 'from' | 'to'>, range: { start?: number | null; end?: number | null }): { start: number; end: number } {
  const start = Math.min(part.from + Math.max(0, range.start ?? 0), part.to);
  const end = range.end === undefined || range.end === null ? part.to : Math.min(part.from + range.end, part.to);
  return { start, end: Math.max(end, start) };
}

/**
 * Ask to play a video in a note, optionally a range of it (a `play` link or a chapter). The route names the note it is
 * played from: a doctor may play a video exactly when a live note they can read pins it (ADR-0008 §4, the topic's rule).
 */
export const PlayVideoBody = z
  .object({
    start: z.number().int().min(0).optional(),
    end: z.number().int().min(1).optional(),
    /**
     * The app knows parts (R1-105): it maps a YouTube part's times with `hostRange`. Without it a YouTube part answers
     * VIDEO_NEEDS_UPDATE, so an app that would play the lecture from its start never plays the wrong minutes.
     */
    parts: z.literal(true).optional(),
  })
  .strict()
  .refine((b) => b.start === undefined || b.end === undefined || b.end > b.start, { message: 'end comes after start', path: ['end'] });
export type PlayVideoBody = z.infer<typeof PlayVideoBody>;

/** How the one player plays it. */
export const VideoPlay = z.discriminatedUnion('kind', [
  /** YouTube's IFrame player on youtube-nocookie. */
  z.object({ kind: z.literal('youtube'), videoId: z.string(), embedUrl: z.url() }),
  /** An HLS stream from a signed link that stops working at `expiresAt`: ask for a new grant then, and resume. */
  z.object({ kind: z.literal('hls'), url: z.url(), expiresAt: z.iso.datetime() }),
  /** A single MP4 file from a signed link (Vimeo without HLS), with the same expiry rule. */
  z.object({ kind: z.literal('file'), url: z.url(), expiresAt: z.iso.datetime() }),
]);
export type VideoPlay = z.infer<typeof VideoPlay>;

export const VideoGrant = z.object({
  id: z.string(),
  provider: z.enum(VIDEO_PROVIDERS),
  title: z.string(),
  durationSec: z.number().int(),
  start: z.number().int().nullable(),
  end: z.number().int().nullable(),
  poster: z.url().nullable(),
  /** The credit line learners see under the player. */
  credit: z.string(),
  play: VideoPlay,
  /**
   * A part of a lecture: where it sits in the lecture. On YouTube the player plays the lecture, so the app sets the
   * embed's start and end with `hostRange(part, range)`; a Stream part is its own cut and plays from 0. Absent or null:
   * a whole video. `start` and `end` above stay in the part's own time.
   */
  part: VideoPart.nullable().optional(),
});
export type VideoGrant = z.infer<typeof VideoGrant>;

export const VideoTranscript = z.object({ id: z.string(), text: z.string() });

/**
 * A video's poster for the note, before anyone plays it: asked when the note shows the video, so it is not a play
 * (no grant spent, nothing logged as watched). Null when the host has none or the video is still being prepared.
 */
export const VideoPoster = z.object({ id: z.string(), poster: z.url().nullable(), part: VideoPart.nullable().optional() });
/** The poster's query: `parts=1` from an app that knows parts (as `PlayVideoBody.parts`). */
export const VideoPosterQuery = z.object({ parts: z.literal('1').optional() });
export type VideoPoster = z.infer<typeof VideoPoster>;

export const VideoIdParams = z.object({ id: ContentId }).strict();
/** A video as played from a note: the topic it is in and our media id. */
export const NoteVideoParams = z.object({ topic: Slug, id: ContentId }).strict();

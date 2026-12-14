import { z } from 'zod';
import { ContentId, Sha256 } from './content-blocks';
import { MediaSource } from './content-media';
import { ImportVideoBody, NoteVideoParams, PlayVideoBody, VIDEO_PROVIDERS, VideoGrant, VideoIdParams, VideoPart, VideoPoster, VideoPosterQuery, VideoTranscript } from './media-video';
import { route } from './route';

/**
 * The media library (ADR-0008 §4): admin imports and the shared rules for serving a picture. Images are ours: import
 * stores the original and WebP sizes in our bucket, content-addressed by the original's sha256, and the API serves
 * them at `/media/<sha256>/<width>.webp?p=<pass>` to signed-in doctors only (Benson, 12 Dec): the pass is a short-lived
 * signed token from `GET /v1/media/pass`, because a picture tag cannot send the bearer token.
 */

/** The widths an image is stored at, when the original is at least that wide. */
export const IMAGE_WIDTHS = [640, 1280, 1920] as const;
/** An original narrower than this on its long side is refused: it would blur on a tablet. */
export const IMAGE_MIN_LONG_SIDE = 640;
/** The most pixels an original may have: past this it is a decompression bomb, not a figure. */
export const IMAGE_MAX_PIXELS = 50_000_000;
/** ADR-0008 §5: the size a tablet loads (1280 wide) weighs at most this much. */
export const IMAGE_TABLET_BYTES = 350 * 1024;
/** The largest original accepted (ADR-0008 §5). */
export const IMAGE_MAX_BYTES = 8 * 1024 * 1024;

/**
 * The widths stored for an original `width` pixels wide: each standard width narrower than it, then the original's
 * own width capped at the largest. Never upscaled. One rule for the server that makes them and the reader that asks.
 */
export function imageVariantWidths(width: number): number[] {
  const cap = IMAGE_WIDTHS[2];
  const top = Math.min(width, cap);
  return [...IMAGE_WIDTHS.filter((w) => w < top), top];
}

/** The path a stored size is served at, under the API's base url. */
export const imagePath = (sha256: string, width: number): string => `/media/${sha256}/${width}.webp`;

/** The query parameter that carries a picture pass. */
export const MEDIA_PASS_PARAM = 'p';

/** The path and pass of a stored size: what a signed-in doctor's reader loads. */
export const picturePath = (sha256: string, width: number, pass: string): string =>
  `${imagePath(sha256, width)}?${MEDIA_PASS_PARAM}=${encodeURIComponent(pass)}`;

/**
 * A signed-in doctor's pass to load pictures. One pass is issued per 12-hour window and stays good for at least 24
 * hours, so a picture's url stays the same for half a day and the device's cache keeps working.
 */
export const MediaPass = z.object({ pass: z.string().min(1), expiresAt: z.iso.datetime() });
export type MediaPass = z.infer<typeof MediaPass>;

/** The size to load for a box `cssWidth` wide at `scale` device pixels: the smallest that covers it, else the largest. */
export function pickImageWidth(originalWidth: number, cssWidth: number, scale: number): number {
  const widths = imageVariantWidths(originalWidth);
  const need = cssWidth * scale;
  return widths.find((w) => w >= need) ?? widths[widths.length - 1]!;
}

/**
 * Import a picture into the library under our id: from an https url on an open-licence source the server allows
 * (Wikimedia Commons, PMC), or as base64 bytes. Exactly one of `url` and `data`. The id is ours for good; importing
 * the same file again is a retry, a different file under a used id is refused (a pin must never change).
 */
export const ImportImageBody = z
  .object({
    url: z.url({ protocol: /^https$/, error: 'an image url is https' }).optional(),
    data: z.base64().max(Math.ceil(IMAGE_MAX_BYTES / 3) * 4, 'an image is at most 8 MB').optional(),
    source: MediaSource,
  })
  .strict()
  .refine((b) => (b.url === undefined) !== (b.data === undefined), { message: 'give the picture as `url` or `data`, one of them', path: ['url'] });
export type ImportImageBody = z.infer<typeof ImportImageBody>;

export const MediaIdParams = z.object({ id: ContentId }).strict();

const MediaVariant = z.object({ width: z.number().int(), height: z.number().int(), bytes: z.number().int() });
export const AdminMedia = z.object({
  id: z.string(),
  kind: z.enum(['image', 'video']),
  status: z.enum(['ready', 'processing', 'unavailable']),
  sha256: Sha256,
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
  bytes: z.number().int(),
  contentType: z.string(),
  variants: z.array(MediaVariant),
  provenance: z.record(z.string(), z.unknown()),
  /** A video's host and the host's id; null for a picture. */
  provider: z.enum(VIDEO_PROVIDERS).nullable(),
  providerRef: z.string().nullable(),
  /** A video's title and length; null for a picture. */
  title: z.string().nullable(),
  durationSec: z.number().int().nullable(),
  /** A part of another library video (R1-105): that video's id, where the part sits in it, and its length. */
  part: VideoPart.extend({ of: z.string() }).nullable().optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type AdminMedia = z.infer<typeof AdminMedia>;
export const AdminMediaList = z.object({ media: z.array(AdminMedia) });

/**
 * Which of these hashes the library holds, for sign-off's check and its preview: `held` the ready pictures (by file
 * sha256), `videos` the videos (by manifest sha256, with their status: ready, still processing, or gone from their host).
 */
export const HeldPicturesBody = z.object({ sha256: z.array(Sha256).max(64) }).strict();
export const HeldPicturesResponse = z.object({
  held: z.array(z.object({ sha256: Sha256, width: z.number().int(), height: z.number().int(), licence: z.string(), agreement: z.string().optional(), credit: z.string(), tabletBytes: z.number().int() })),
  videos: z.array(z.object({ id: z.string(), sha256: Sha256, status: z.enum(['ready', 'processing', 'unavailable']), durationSec: z.number().int(), licence: z.string(), agreement: z.string().optional(), credit: z.string(), provider: z.enum(VIDEO_PROVIDERS).optional(), part: VideoPart.nullable().optional() })).default([]),
});

/** An import body may carry 8 MB as base64 (about 10.7 MiB) plus the source. */
export const MEDIA_IMPORT_BODY_LIMIT = 12 * 1024 * 1024;

const admin = '/v1/admin/media' as const;
export const mediaRoutes = {
  pass: route({ method: 'GET', path: '/v1/media/pass', response: MediaPass, auth: true }),
  importImage: route({ method: 'PUT', path: `${admin}/images/:id`, params: MediaIdParams, body: ImportImageBody, response: AdminMedia, admin: true, bodyLimit: MEDIA_IMPORT_BODY_LIMIT }),
  list: route({ method: 'GET', path: admin, response: AdminMediaList, admin: true }),
  get: route({ method: 'GET', path: `${admin}/:id`, params: MediaIdParams, response: AdminMedia, admin: true }),
  held: route({ method: 'POST', path: `${admin}/held`, body: HeldPicturesBody, response: HeldPicturesResponse, admin: true }),
  importVideo: route({ method: 'PUT', path: `${admin}/videos/:id`, params: VideoIdParams, body: ImportVideoBody, response: AdminMedia, admin: true, bodyLimit: MEDIA_IMPORT_BODY_LIMIT }),
  /** Ask the host again about a video still being prepared (a Stream cut): ready, unavailable, or as it is. */
  checkVideo: route({ method: 'POST', path: `${admin}/videos/:id/check`, params: VideoIdParams, response: AdminMedia, admin: true }),
  playVideo: route({ method: 'POST', path: '/v1/topics/:topic/videos/:id/play', params: NoteVideoParams, body: PlayVideoBody, response: VideoGrant, auth: true }),
  transcript: route({ method: 'GET', path: '/v1/topics/:topic/videos/:id/transcript', params: NoteVideoParams, response: VideoTranscript, auth: true }),
  videoPoster: route({ method: 'GET', path: '/v1/topics/:topic/videos/:id/poster', params: NoteVideoParams, query: VideoPosterQuery, response: VideoPoster, auth: true }),
} as const;

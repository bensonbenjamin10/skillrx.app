import { z } from 'zod';
import { type Obj, strictObject } from './schema-mode';

/**
 * The media blocks of a note (ADR-0008 §1 and §3, schema version 2): images, labelled images, video, and the
 * draft-only media slot. Defined once and built per mode by `defineBlocks` (./content-blocks). A document never holds a
 * provider id or a URL for video: it holds our media library id pinned by its manifest hash, so the asset a doctor
 * signed off cannot change behind the id. Active lessons are our own steps in the note (./content-lesson, ADR-0012).
 */

const ID = /^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$|^[a-z0-9]$/;
const Id = z.string().regex(ID, 'an id is 1–64 lowercase letters, digits or dashes, not starting or ending with a dash');
const Hash = z.string().regex(/^[0-9a-f]{64}$/, 'a sha256 is 64 lowercase hex characters');
const line = (max: number) => z.string().min(1).max(max);
/** Seconds into a video. Two hours is far past the 30-minute budget, so a typo in minutes is caught by the budget. */
export const Seconds = z.number().int().min(0).max(7200);
/** Seconds into a whole lecture a part is taken from: up to the library's longest video (4 hours, `VIDEO_MAX_SECONDS`). */
export const SourceSeconds = z.number().int().min(0).max(4 * 60 * 60);

/**
 * The licences the library knows by name (ADR-0008 §3, ADR-0011). Non-commercial and no-derivatives licences are
 * accepted as Medico does: Benson obtains the permission for each (12 Dec 2026), and the library lists them as needing
 * it. A licence that is not here is never a refusal (ADR-0024): it is recorded as `agreement` / `LEGAL-PENDING` with
 * the source's own words in `stated` (./media-licence).
 */
export const MEDIA_LICENCES = [
  'agreement', 'cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'cc0', 'public-domain', 'own', 'youtube-embed',
  'cc-by-nc-4.0', 'cc-by-nc-sa-4.0', 'cc-by-nd-4.0', 'cc-by-nc-nd-4.0', 'cc-by-nc-3.0', 'cc-by-nc-sa-3.0', 'cc-by-nd-3.0', 'cc-by-nc-nd-3.0',
] as const;
export type MediaLicence = (typeof MEDIA_LICENCES)[number];
/** A licence whose use in a paid product needs the rights holder's permission (non-commercial or no-derivatives), recorded by Benson. */
export const needsPermission = (licence: string): boolean => /^cc-by-(nc|nd|nc-sa|nc-nd)-/.test(licence);
/** A no-derivatives licence: the picture is shown as it is, never redrawn, cropped or generated from. */
export const noDerivatives = (licence: string): boolean => /-nd-/.test(licence);
/**
 * `generated`: a simulated teaching image made with an image model (an X-ray, a rash, a smear), never a patient's, used
 * when no real image can be had (Medico's figure SOP, Benson 5 Oct and 12 Dec 2026). Licence `own`; its credit says
 * "Simulated" so a doctor never mistakes it for a real case.
 */
export const MEDIA_ORIGINS = ['licensed-book', 'open-licence', 'own', 'redrawn', 'generated', 'commissioned', 'partner', 'youtube'] as const;
/** The word a generated picture's credit carries. */
export const SIMULATED_CREDIT = /\bsimulated\b/i;

/**
 * The small objects links and media are made of, built per mode like every content schema (./schema-mode): strict for
 * authoring, stripping unknown keys for reading, so a field added to one later never breaks an older reader.
 */
export function defineLinks(obj: Obj) {
  /** An addressable place in a note: a block, or a part of one, written `block#part` ("ie-duke#row-major-1"). */
  const Anchor = obj({ block: Id, part: Id.optional() });
  /** A range of a video block in this note: a chapter, or from/to seconds (inside the video), or the whole video. */
  const PlayRange = obj({ block: Id, chapter: Id.optional(), from: Seconds.optional(), to: Seconds.optional() });
  /** A media library entry by our id, pinned by its manifest hash (image: the file's sha256). */
  const MediaPin = obj({ id: Id, sha256: Hash });
  /** Where a media block came from and under what licence. `credit` is the line learners see. */
  const MediaSource = obj({
    origin: z.enum(MEDIA_ORIGINS),
    title: line(300),
    author: line(200).optional(),
    /** Where it came from (never where we serve it). */
    from: z.url({ protocol: /^https$/, error: 'a source url is https' }).optional(),
    licence: z.enum(MEDIA_LICENCES),
    /** The legal team's agreement reference; required when `licence` is `agreement`. `LEGAL-PENDING`: waiting for them. */
    agreement: z.string().regex(/^[A-Z0-9-]{3,40}$/, 'an agreement reference is 3–40 capital letters, digits or dashes').optional(),
    /**
     * The licence in the source's own words ("CC BY 2.0"), kept when it is not one on our list: the content head's
     * picture goes in all the same, as `agreement` / `LEGAL-PENDING`, for the legal team to clear (ADR-0024).
     */
    stated: line(120).optional(),
    /** What a Decode-style redraw was drawn from; required when `origin` is `redrawn`. */
    redrawnFrom: line(300).optional(),
    page: z.number().int().positive().optional(),
    credit: line(300),
    retrievedAt: z.iso.date(),
  });
  return { Anchor, PlayRange, MediaPin, MediaSource };
}
export type Links = ReturnType<typeof defineLinks>;

/** What a media slot asks for: the block that will replace it. */
export const MEDIA_WANTS = ['image', 'labelled-image', 'video', 'active-lesson'] as const;

/** The media blocks for one mode. `base` is every block's id, page and segments; `RichText` is that mode's text. */
export function defineMedia<B extends z.ZodRawShape, R extends z.ZodType>(obj: Obj, base: B, RichText: R, links: Links) {
  const { MediaPin, MediaSource } = links;
  const block = <T extends string, S extends z.ZodRawShape>(type: T, shape: S) => obj({ type: z.literal(type), ...base, ...shape });

  /** What `image` and `labelled-image` share: our stored copy by hash, alt text, caption, source and licence. */
  const picture = {
    kind: z.enum(['photo', 'scan', 'micrograph', 'diagram', 'flowchart']),
    asset: obj({ sha256: Hash, width: z.number().int().min(1).max(20_000), height: z.number().int().min(1).max(20_000) }),
    alt: line(500),
    /** Required when the meaning is in the shape (a diagram or flowchart): what a screen reader says instead. */
    longDescription: RichText.optional(),
    caption: RichText.optional(),
    source: MediaSource,
    zoom: z.boolean().default(true),
    /** What listen mode says for it; else the caption, else the alt text. */
    listen: line(400).optional(),
  };

  /** A photo, scan, micrograph, diagram or flowchart. */
  const ImageBlock = block('image', picture);

  /** A label on a picture: a point as a share of width (`x`) and height (`y`), its text, and an optional detail. */
  const ImageLabel = obj({
    id: Id,
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
    text: line(120),
    detail: RichText.optional(),
    /** Make a recall card from it (default yes). */
    card: z.boolean().default(true),
  });
  /** A picture with labels a doctor can hide and reveal one by one to test themselves. */
  const LabelledImageBlock = block('labelled-image', {
    ...picture,
    /** The short line above the picture ("TEE view, labelled"); without it the picture has no title row text. */
    title: line(80).optional(),
    labels: z.array(ImageLabel).min(1).max(30),
    selfTest: z.boolean().default(true),
  });

  /** A chapter of a video, in seconds. */
  const VideoChapter = obj({ id: Id, from: Seconds, to: Seconds, title: line(120) });
  /**
   * Where a part sits in the lecture it was taken from (R1-105, ADR-0027): from and to in the lecture's own seconds,
   * and the lecture's length, for "Plays 12:40 to 13:48 · of a 48 min lecture". The block's length, chapters and play
   * links are in the part's own time (0 to `durationSec`). Required by sign-off exactly when the pinned entry is a part.
   */
  const VideoPart = obj({ from: SourceSeconds, to: SourceSeconds, sourceSec: SourceSeconds });
  /** A hosted video by our media id. Captions, transcript, poster and the provider reference live in the library entry. */
  const VideoBlock = block('video', {
    title: line(200),
    video: MediaPin,
    part: VideoPart.optional(),
    durationSec: z.number().int().min(5).max(1800),
    chapters: z.array(VideoChapter).max(20).default([]),
    source: MediaSource,
    /** Listen mode may play the sound alone (a talk, not a picture someone must see). */
    audioStandsAlone: z.boolean().default(false),
    listen: line(400).optional(),
  });

  /** Drafts only: where a picture, video or lesson should go before the asset is ready. Publish refuses any. */
  const MediaSlotBlock = block('media-slot', { wants: z.enum(MEDIA_WANTS), brief: line(600), teaches: line(200) });

  return { ImageLabel, ImageBlock, LabelledImageBlock, VideoChapter, VideoPart, VideoBlock, MediaSlotBlock };
}

/** The authoring (strict) links, for use outside a block schema. */
export const { Anchor, PlayRange, MediaPin, MediaSource } = defineLinks(strictObject);
export type Anchor = z.infer<typeof Anchor>;
export type PlayRange = z.infer<typeof PlayRange>;
export type MediaSource = z.infer<typeof MediaSource>;

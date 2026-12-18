# ADR-0008 — The note is a typed block model with media, native from day one

> **Lessons superseded (12 Dec 2026):** everything here about active lessons as Alpha packages (§1 table row, §3, §4, §5,
> §6, §12 and the draft `ActiveLessonBlock`) is replaced by [ADR-0012](ADR-0012-lessons-are-our-own-steps-in-the-note.md):
> a lesson is our own typed steps inside the note. The rest of this ADR stands.

- **Status:** Accepted (Benson approved the plan, 12 Dec 2026, 00:19 IST). Founder's answers recorded at the end (D-33); the rest keep their defaults until he answers.
- **Date:** 2026-12-11
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** ADR-0003 (content packs are data), ADR-0009 (every learner action is agent-callable), canon 04, 05, 07;
  Medico `VideoProvider` port (`themedico/services/core/src/modules/catalog/content-gen/ports/video-provider.ts`);
  Alpha ADR-0050 (active lessons)

## Context

A note is typed blocks (`packages/contracts/src/content-blocks.ts`, `CONTENT_SCHEMA_VERSION = 1`), rendered one by one
in `apps/learner/src/reader/BlockView.tsx`. Media is thin: one `figure` (https url on an allowed host, sha256, alt,
caption, credit), no figure in any committed pack, no video, no labels, no interactive lesson.

Benson's direction (11 Dec 2026): media is part of the note from day one, not an attachment. Everything the reader
does with a block (recall cards, search, listen mode, concept links, ink, offline, and Rx acting on the screen,
ADR-0009) must work on media too, so every block **and every part of a block** needs a stable address. Today only
blocks and algorithm nodes have ids: nothing can point at "row 3 of the Duke table" or "label 4". And the pipeline
(canon 04) has no step that plans media; its drafting brief lives in Drive (the Medico PG notes SOP and images SOP),
not in `docs/agents/`, which holds only `dev-loop.md` and `environment.md`.

## Decision

### 1. Schema version 2: four media blocks, existing blocks kept

`CONTENT_SCHEMA_VERSION` becomes 2. Every v1 block type stays except `figure`, which v2 replaces with `image`.
No committed pack has a figure, and nothing real is published (`docs/domains/content.md`). If a v1 version is live at
the cut-over, the API upgrades it on read with one pure function in contracts (`upgradeV1`, row ids `r1…rn`), so
the reader never fails on what was signed off. New blocks:

| Type | What it is |
| --- | --- |
| `image` | A photo, scan, micrograph, diagram or flowchart: our stored copy by hash, alt text, optional long description, caption, source and licence, credit, zoom on by default. |
| `labelled-image` | An image plus labels (id, point as a share of width and height, text, optional detail). Labels can be hidden for self-test and revealed one by one. Each label can become a recall card. |
| `video` | A hosted stream by our own media id, poster, duration, chapters (id, from, to, title), captions and a reviewed transcript held in the media library, source and licence. Any text span can link to "play this range". |
| `active-lesson` | An Alpha active lesson, imported as its signed package and pinned by its content hash (§6), with a fallback text for when it cannot run. |

Draft-only: `media-slot` (`wants`, `brief`, `teaches`). The pipeline writes one where a picture, video or active lesson
should go but the asset is not ready. A draft may hold slots; publish refuses any, and the reader never sees one.

### 2. Every block and every addressable part has a stable id

An **anchor** is `{ block, part? }`, written `block#part` (`ie-duke#row-major-1`). Parts with ids in v2: table rows,
case steps, algorithm nodes (already), list items, summary points, image labels and video chapters. Part ids are unique
within their block and follow the block-id rules already enforced at import: kept across versions, a removed one must be
accepted by name at sign-off (`acceptRemovedPartIds`, beside `acceptRemovedBlockIds`), and a kept id keeps its kind.
A video moment is an anchor plus time (`{ block, part?, at }`, seconds).

The anchor is the one address used by recall cards (`sourceBlockId` gains `sourcePart`), search results (open at the
part), listen mode (where it is reading), concept links and backlinks, ink (anchored to block or part, content
version and coordinates relative to it, canon 07), saved items, offline packs, and every action in ADR-0009.

### 3. Licensing and provenance on every media block

Every `image`, `labelled-image`, `video` and `active-lesson` carries a `source`: origin (`licensed-book`,
`open-licence`, `own`, `redrawn`, `commissioned`, `partner`, `youtube`), title, author, the page it came from, licence
(`agreement`, `cc-by-4.0`, `cc-by-sa-4.0`, `cc0`, `public-domain`, `own`, `youtube-embed`; the last is valid only on
a `video` from `youtube`, which plays in YouTube's player and is never rehosted), the agreement reference when the licence is
an agreement, `redrawnFrom` for a Decode-style redraw, the credit line learners see, and when it was retrieved.

*Extended by ADR-0010 (origin `generated`) and ADR-0011 (non-commercial and no-derivatives licences), 12 Dec 2026.
Changed by ADR-0024 (14 Dec 2026): the licence list is no longer a gate, and a picture comes from any public address;
a licence that is not on the list is recorded as `agreement` / `LEGAL-PENDING` with the source's words in `stated`.*

- Non-commercial licences (any `-nc-`) are refused: SkillRx is paid. *(Superseded by ADR-0011: accepted with Benson's permission.)* The licence list is closed; adding one is a
  contracts change.
- An `agreement` licence must name an agreement the content config knows (Benson's legal team's register, D-13).
- The credit line is shown on the block and on the trust line's sources list.
- The signing doctor signs off the media along with the words: the version's `contentHash` covers each media block's pin
  (image sha256; video and active-lesson library manifest hashes, which bind duration, captions, transcript and poster).
  A reviewed picture or transcript cannot be swapped behind the same id.

### 4. Storage and streaming, behind ports

- **Images, posters, captions, transcripts and active-lesson packages** go to our bucket through the existing
  `ObjectStoragePort` (Cloudflare R2, ADR-0001 §8), content-addressed (`media/<sha256>/<width>.webp`). Import rehosts
  every image, Commons included: we serve only copies we hold (Medico learned this in MIG-010, where ferried images
  were links into someone else's bucket). `CONTENT_ASSET_HOSTS` becomes our asset host only. Import makes WebP
  variants at 640, 1280 and 1920 wide; the reader picks one from the layout seam's media width.
- **Video** goes through a new `VideoPort`, with the shape of Medico's `VideoProvider`: a document holds our media id,
  never a provider id or a URL; the adapter turns the library entry's provider reference into a **playback grant minted
  per doctor on demand** (`POST /v1/media/videos/:id/play`, the same access rule as reading the topic), and reads
  status, duration and caption tracks. **Three adapters, all first-class** (Benson, 12 Dec 2026, D-33):
  - **Cloudflare Stream** for our own recordings: signed playback tokens, HLS, WebVTT captions; one vendor with R2 and
    RealtimeKit.
  - **Vimeo** for our own recordings too: signed, short-lived playback URLs, exactly as Medico's production
    `VideoProvider` does. Either host may hold a recording; the library entry records which.
  - **YouTube** for good public videos we did not make: played through YouTube's own embedded player
    (`youtube-nocookie.com`, IFrame Player API on the web, the same player in a WebView on phones and tablets). YouTube
    gives no signed URL, so the grant is the video id plus the allowed start and end; the server still decides whether
    the doctor may play it. We never download or rehost a YouTube video. Its captions are not ours to trust, so the
    library holds our own reviewed transcript for Rx, search and listen mode. A daily check marks a YouTube entry
    `unavailable` if the owner removes or privates it; the block then shows its fallback text and the admin connector
    lists it for replacement. YouTube may show its own branding or ads in the player; we accept that for borrowed videos
    and use our own hosts when that is not acceptable.
  - **The embedded player is one component for every host.** Chapters, play-range links, Rx's "play this range"
    (ADR-0009) and resume all work the same on Stream, Vimeo and YouTube, including for a video embedded as a lesson
    inside a note. `check:vendors` keeps each vendor name in `services/core/src/adapters/<vendor>` only (the YouTube
    player's client wrapper lives in one learner adapter file, allow-listed with its reason).
- **The media library** is the `content` context's: `content.media` (id, kind, status, provenance, manifest hash,
  provider reference held for the adapter, transcript text for search and Rx grounding). Admin routes
  `PUT /v1/admin/media/...` are used by the pipeline and the admin connector (ADR-0004), which reuses them.

### 5. Size budgets (checked at import and by `content:validate`)

| What | Budget |
| --- | --- |
| Image upload | ≤ 8 MB original, ≥ 640 px on the long side; served variant ≤ 350 KB at 1280 wide |
| Images per topic | ≤ 16 (image and labelled-image together); ≤ 4 MB of variants at tablet width for offline |
| Labels | ≤ 30 per labelled image, text ≤ 120 characters |
| Video | ≤ 30 min per video block, ≤ 20 chapters, a chapter ≥ 5 s; ≤ 3 video blocks and ≤ 40 min per topic |
| Active lesson | ≤ 12 MB package (Alpha allows 25 MB; our offline and low-end Android budget is tighter), ≤ 20 min |
| Taster topic | ≤ 2 MB of media before the first block shows; video never autoplays |
| Document | unchanged: ≤ 300 blocks, 2 MiB body (media are references, never inline) |

### 6. Active lessons: import Alpha's signed package, not a live link

> **Superseded by [ADR-0012](ADR-0012-lessons-are-our-own-steps-in-the-note.md)** (Benson, 12 Dec 2026): a lesson is our
> own typed steps inside the note, drawn by our app. The text below is kept as history.

An Alpha active lesson (Alpha ADR-0050) is a crafted lesson that runs as a **signed web package** (engine, script,
voice with word timings, poster; a manifest binding every file's hash and a tutor pack of concept, misconceptions,
per-moment hints and pointable targets; Ed25519-signed by a publisher key, today the Solvico content engine). It runs
sandboxed (a WebView; on the web `iframe sandbox="allow-scripts"`, never `allow-same-origin`) under a short-lived run
token and talks to the host only through a versioned zod bridge (`@alpha/content` `active/`: moment results, help,
stuck, done; host commands point, show me, replay). Three ways to embed one:

- **By id through Alpha's `/v1` API.** Rejected: a SkillRx doctor is not a learner in an Alpha tenant, so every play
  crosses two products' auth; the note depends on Alpha being up; Alpha could change the lesson after our doctor
  signed off; no offline.
- **A link out to Alpha.** Rejected: it leaves the note, loses Rx and recall, and breaks canon 05 item 6.
- **Exported signed package (chosen).** Imported into our media library, signature checked against
  `ACTIVE_LESSON_PUBLISHER_KEYS` (public keys, platform config), stored through `ObjectStoragePort`, pinned by its
  manifest `contentHash`, served by `services/core` under a run token and sandboxed as Alpha does. Bridge v1 and
  package v1 schemas are copied into `packages/contracts/src/active/` with a test pinning them to Alpha's (a
  cross-repo dependency would couple two release trains). The tutor pack grounds Rx; host commands become actions
  (ADR-0009); moment results are learning records in `learning`, never marks or mastery (Alpha ADR-0050 §5). Store
  policy readings are Alpha's (Play's web-view exemption, Apple 4.7): re-read both before shipping.

### 7. Listen mode with pictures, video and lessons

> **Superseded in part by [ADR-0028](ADR-0028-listen-audio-is-recorded-at-publish-behind-a-voice-port.md)** (14 Dec 2026):
> the labelled-image spoken self-test is deferred (Listen reads each label), and a video's line is E7's "Video, 1 minute
> 8 seconds." with a media cue asking "Play its sound? Say play, or skip." The app waits 5 seconds: "play" plays the
> sound when it stands alone; "skip" or no answer passes the video and adds it to Watch later ("Added to Watch later."
> with Undo); with the screen off it adds it without asking (ADR-0028's amendment of 14 Dec 2026: the approved board
> wins; the add is the doctor's own player acting on her silence, not an Rx mark under ADR-0009 §3). The rest of this
> section stands.

Listen mode reads the note aloud and moves the reading line with it (an action, ADR-0009). With media:

- **Image:** reads the block's `listen` line if written, else the caption, else the alt text; then "the picture is in
  your note". It never reads a credit or a URL.
- **Labelled image:** says how many labels there are, then reads each label in order. With self-test on, it becomes a
  spoken check: "What is label 3?"; the answer counts the same as a tap.
- **Video:** says the title and length and asks whether to play. It plays the sound alone only when the author set
  `audioStandsAlone`, otherwise it reads the `listen` line (a summary from the transcript) and adds the video to
  "Watch later" in My marks. It never plays a picture nobody is looking at.
- **Active lesson:** says one is here, adds it to Watch later and moves on. It needs the screen.

### 8. Offline behaviour

The offline pack of a note (built when offline reading is built; today the reader degrades to alt text) holds the
document, the image variant for the device's width class, labelled images with labels, video posters, chapters,
captions and transcripts, and active-lesson fallback texts. Video and active lessons stream by default; a downloaded
copy is a separate, explicit per-item download (open question 3). Offline, an image that is not held shows its alt
text (as `FigureView` does today), a video shows its poster, "Needs a connection", and its chapters and transcript, an
active lesson shows its fallback text. Nothing blanks and nothing blocks the next block.

### 9. Accessibility

- Alt text is required on every image and labelled image (≤ 500 characters); a diagram whose meaning is in its shape
  also has a `longDescription`. Labels are real accessible elements in reading order, never only drawn pixels.
- A video is publishable only with captions (WebVTT, English at least) and a reviewed transcript; the transcript is
  readable in the reader and is what search, listen mode and Rx use. Nothing autoplays; reduced motion is respected.
- An active lesson's package must declare captions for its voice (its word timings) and a keyboard path on the web;
  its fallback text is always one tap away.
- Every control (zoom, label reveal, play range, chapters) is reachable by keyboard on the web and labelled for screen
  readers, and meets the reader's AA token tests.

### 10. Layout on phone, tablet and web

Media width comes from the layout seam (`useReaderLayout`), never from a screen (CLAUDE.md §3 rule 9). The seam gains
`mediaWidth` and a `stage` region.

- **Phone:** media spans the content width, wider than the text measure. Tap to zoom opens a full-screen viewer (pinch,
  double-tap); labels show as numbered pins with the legend below; video plays inline at 16:9, chapters fold under it,
  and turning the phone sideways goes full screen.
- **Tablet portrait:** media at the full content width; legends sit beside the image when it fits, otherwise below.
  Explanations keep the side panel.
- **Tablet landscape and web (≥ 1194):** the side panel doubles as a **stage**. A video, labelled image or active
  lesson can be pinned there and keeps playing while the doctor reads on and the note scrolls beside it (the split
  Medico uses for lesson and notes, TAB-014). The stage is also where Rx shows things (ADR-0009).
- Every new block view and the stage go through the design gate (canon 05): phone, tablet and web frames approved
  before code.

### 11. Content pipeline changes

- **Drafting brief and prompts move into the repo:** `docs/agents/content-drafting.md` and
  `docs/agents/content-media.md`, from the Drive SOPs, versioned with the contract so a schema change and its prompt
  change land in one PR. The brief gains a **media plan step**: for each level-1 section, the drafter says whether a
  picture, labelled image, video range or active lesson teaches it better than prose, and writes an `image` or
  `labelled-image` it can source under an allowed licence, or a `media-slot` with a brief. It assigns stable part ids
  and writes `listen` lines and play-range links.
- **The review model** checks the media plan: missing media where the book relies on a picture, decorative media
  (removed, canon 04 step 4), alt text that does not describe, labels that do not match the picture.
- **`tools/src/validate-content.ts`** runs the v2 contract and adds: part-id uniqueness and anchors that resolve
  (play-range and `show` links, cards, walkthroughs); licence rules; captions and transcript present; chapters ordered,
  non-overlapping and within the duration; label points within 0–1; the budgets in §5; and a count of open
  `media-slot`s per topic, reported but not failing (a draft may hold them).
- **The import contract** (`TopicDocument`, `documentIssues`) enforces all of it on the server, plus media existence
  and pins against `content.media`. Publish refuses slots and unready media.

### 12. The five Medicine pilots are rewritten as the showcase

FUO (the taster), infective endocarditis, community-acquired pneumonia, DKA and AKI are rewritten in schema v2. Each
gets stable part ids and media where it teaches; between them they show every media block, including at least one
video with chapters and a play-range link, a labelled image with self-test, and one active lesson. **Infective
endocarditis gets the first Alpha active lesson** (Benson, 12 Dec 2026); the others use our own recordings or good
YouTube videos where a video teaches better than prose. Each also carries a walkthrough (ADR-0009). They go through review and sign-off like any note.

### Draft schemas (illustrative; the real change lands in `packages/contracts` with its tests)

```ts
export const CONTENT_SCHEMA_VERSION = 2;
const Seconds = z.number().int().min(0).max(7200);
const line = (max: number) => z.string().min(1).max(max);

/** An addressable place: a block, or a part of one ("ie-duke#row-major-1"). */
export const Anchor = z.object({ block: ContentId, part: ContentId.optional() }).strict();
/** A media library entry, pinned by its manifest hash: the signed-off asset cannot change behind the id. */
export const MediaPin = z.object({ id: Slug, sha256: Sha256 }).strict();

export const MediaSource = z.object({
  origin: z.enum(['licensed-book', 'open-licence', 'own', 'redrawn', 'commissioned', 'partner', 'youtube']),
  title: line(300), author: line(200).optional(),
  from: z.url({ protocol: /^https$/ }).optional(),            // where it came from, never where we serve it
  licence: z.enum(['agreement', 'cc-by-4.0', 'cc-by-sa-4.0', 'cc0', 'public-domain', 'own', 'youtube-embed']),
  agreement: z.string().regex(/^[A-Z0-9-]{3,40}$/).optional(), // required when licence is 'agreement'
  redrawnFrom: line(300).optional(), credit: line(300), retrievedAt: z.iso.date(),
}).strict();

const picture = {
  kind: z.enum(['photo', 'scan', 'micrograph', 'diagram', 'flowchart']),
  asset: z.object({ sha256: Sha256, width: z.number().int().positive(), height: z.number().int().positive() }).strict(),
  alt: line(500), longDescription: RichText.optional(), caption: RichText.optional(),
  source: MediaSource, zoom: z.boolean().default(true), listen: line(400).optional(),
};
export const ImageBlock = block('image', picture);
export const ImageLabel = z.object({
  id: ContentId, x: z.number().min(0).max(1), y: z.number().min(0).max(1), // a share of width and height
  text: line(120), detail: RichText.optional(), card: z.boolean().default(true), // card: an auto recall card
}).strict();
export const LabelledImageBlock = block('labelled-image', { ...picture, labels: z.array(ImageLabel).min(1).max(30), selfTest: z.boolean().default(true) });

export const VideoChapter = z.object({ id: ContentId, from: Seconds, to: Seconds, title: line(120) }).strict();
export const VideoBlock = block('video', {
  title: line(200), video: MediaPin, // captions, transcript, poster and provider ref live in the library entry
  durationSec: z.number().int().min(5).max(1800), chapters: z.array(VideoChapter).max(20).default([]),
  source: MediaSource, audioStandsAlone: z.boolean().default(false), listen: line(400).optional(),
});
export const ActiveLessonBlock = block('active-lesson', {
  title: line(200), lesson: MediaPin,  // sha256 = the signed package manifest's contentHash
  minutes: z.number().int().min(1).max(20), fallback: RichText, source: MediaSource,
});
export const MediaSlotBlock = block('media-slot', { // drafts only; publish refuses it
  wants: z.enum(['image', 'labelled-image', 'video', 'active-lesson']), brief: line(600), teaches: line(200),
});

/** v2 parts with ids: table rows, list items and summary points, case steps (each gains `id`). */
export const TableRow = z.object({ id: ContentId, cells: z.array(RichText).min(1).max(8) }).strict();
export const ListItem = z.object({ id: ContentId, text: RichText }).strict();
/** Span links: a concept (v1), a place in the note (`go`), or a range of a video in this topic (`play`); at most one. */
export const PlayRange = z.object({ block: ContentId, chapter: ContentId.optional(), from: Seconds.optional(), to: Seconds.optional() }).strict();
```

## Consequences

- A note can teach with pictures, video and active lessons, and every part of it is addressable by recall, search,
  listen, ink, saved items, offline packs and Rx. Labelled images become a natural recall card.
- The schema change touches contracts, the importer, `content:validate`, the reader (four views and the stage), the
  sample fixture and every committed pack. The pilots are rewritten anyway (§12), so no migration of real data.
- New infrastructure: `VideoPort` and its first adapter, `content.media`, an image variant job, the active-lesson
  run-token route and sandbox. The API serves HTML for the first time (the active-lesson page), so the run route gets
  its own rate limit and CSP; a CDN for package bytes is a later decision.
- Video egress costs money per minute watched; the play route logs `MEDIA_PLAY` with topic, video and doctor.
- Reading the note on the web exposes images (unsigned, hash-pathed CDN URLs) and video (signed, short-lived).
- One-way doors: the anchor format, part ids, and Alpha's package and bridge v1.
- Fields are added without breaking installed apps: read schemas tolerate additive fields (an unknown key is dropped),
  authoring schemas stay strict, and core deploys before content using a new field is imported
  (`docs/domains/content.md`, "Additive fields"). A new block type is not additive and needs a schema version.

## Alternatives considered

- **Keep `figure` and add fields.** Rejected: a picture, a labelled picture and a flowchart behave differently in the
  reader, recall and listen mode; one type with modes is the god-block we avoid.
- **Media as attachments beside the note** (a gallery). Rejected: media teach in place; a wrong pick must link back
  to the exact label or chapter that teaches it.
- **Positional part addresses** ("row 3"). Rejected: inserting a row would move ink, cards and saved items.
- **Our own video hosting on R2 with HLS packaging.** Rejected for now: transcoding, captions and signed playback are
  what a stream host does; the port keeps it possible.
- **Active lessons by id over Alpha's API, or a link out:** see §6.
- **A separate media-plan file beside each topic** instead of `media-slot` blocks. Rejected: a slot sits where the
  media will go, so reviewers read the plan in place, and publish can refuse it in one rule.

## Founder's answers (12 Dec 2026, D-33)

1. **Video host:** both Cloudflare Stream and Vimeo, each with signed playback as Medico does for Vimeo, plus YouTube as a
   third first-class provider (§4). Embedded lessons may be YouTube too.
2. **Where video comes from:** good YouTube videos, and recordings we make ourselves. The licence question for the
   textbooks' companion videos and figures stays with the legal team (D-13).
5. **First active lesson:** infective endocarditis (§12). The publisher question (Solvico) stays open.

## Still open

3. **Offline video and active lessons:** may a doctor download them (licence, storage, DRM), or stream only? YouTube
   videos are stream only in any case. Default until answered: stream only.
4. **Share-alike images** (CC BY-SA): accept with attribution, or CC BY and CC0 only? Default: accept with attribution.
6. **The taster's media budget:** default is a labelled image and one short video range.
7. **Media review:** default is that the signing doctor reviews transcripts and labels.

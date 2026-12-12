# Media in a note: plan, source, write (the brief)

How a drafter plans and writes the media of a note (ADR-0008; canon 04 steps 2 and 4). Versioned with the contract:
the schema is `packages/contracts/src/content-media.ts`, the rules `content-media-issues.ts`. Media is part of the
note from day one, not an attachment: a picture sits where it teaches.

**Today:** a draft may hold media blocks and slots, and `content:validate` and import check them. Pictures go into
the media library first: `import_image` on the admin connector (an open-licence url) or `PUT /v1/admin/media/images/:id`
(a url or the bytes), then copy the entry's `sha256`, `width` and `height` into the block's `asset` (`list_media` shows
them). Sign-off refuses a picture the library does not hold at that exact size or that the block credits differently from
the import, and refuses media types the reader cannot show yet (`MEDIA_LIVE_TYPES`: pictures since R1-28 part 2b,
video since R1-31, lessons after). A video block's `video` pin is the `{id, sha256}` that `list_media` gives; sign-off
refuses it unless the library holds that entry ready on its host, the block's `durationSec` is within 2 seconds of the
length the import recorded, and its `source` licence and credit are the import's. Slots are always refused. A labelled image may carry a short `title` (up to 80 characters, "TEE view,
labelled") shown above the picture beside Test me; the `alt` stays the full description a screen reader speaks.
A picture opens full screen with "Tap to zoom" unless the block sets `zoom: false`; a labelled image always can, and
its pins and their names (Labels switch) go with it.

## 1. Plan: does media teach this better than prose?

For every level-1 section, decide one of:

| Choose | When |
| --- | --- |
| `image` | The finding is visual: a rash, a fundus, an ECG, a CT, a smear, a specimen; or a schematic makes a mechanism clear. |
| `labelled-image` | The doctor must name parts: anatomy, an echo view, an X-ray's signs. Labels become recall cards and a self-test. |
| `video` | Movement or sound: a murmur, a gait, a procedure, an echo loop. A range of a longer video is fine (`play` links, chapters). |
| `active-lesson` | A crafted Alpha lesson exists for it (infective endocarditis has the first). |
| nothing | Prose, a table or an algorithm teaches it. Decorative pictures are removed, never added. |

When the asset is not ready, write a `media-slot` in its place:
`{ "type": "media-slot", "id": "b-ie-janeway-slot", "wants": "image", "brief": "Photo of Janeway lesions on the sole, open licence", "teaches": "what Janeway lesions look like" }`.
A slot is a plan, never something a learner sees; sign-off refuses it.

## 2. Source, in this order (the Medico picture SOP, Benson 12 Dec 2026)

SkillRx sources pictures the way Medico's notes and mock papers already do (Drive: "SOP — PG notes correction to
print-ready book", Pictures; "figure-job-report-2026-10-05"). Real images first; removal is the last resort.

1. **Real images, open licence:** Wikimedia Commons, PMC open access, Europe PMC (`import_image` fetches from these by
   url). Licences: `cc-by` and `cc-by-sa` (3.0, 4.0; with attribution), `cc0`, `public-domain`; and, as Medico does,
   non-commercial and no-derivatives (`cc-by-nc`, `-nc-sa`, `-nd`, `-nc-nd`, 3.0 and 4.0): Benson obtains the
   permission for each, and the library lists them as "needs permission" (ADR-0011). A no-derivatives picture is shown
   as it is: never cropped, redrawn or generated from (labels drawn over it in the reader are fine).
2. **The licensed book's own figures** only under an agreement the legal team holds (`licence: "agreement"`,
   `agreement: "<their reference>"`, D-13).
3. **Draw it in code** when the figure is a flowchart, pathway, graph, ECG strip or schematic, or a real diagram is
   wrong: a Decode-style hand-drawn schematic (`origin: "redrawn"`, `redrawnFrom: "Harrison's 21e Fig. 128-2"`,
   `licence: "own"`; or `origin: "own"` when drawn from nothing). Text in the picture is exact. No dashes or ≥ / ≤
   glyphs in drawn text (they do not render).
4. **Generate a simulated teaching image** when only a clinical picture will do and no real one can be had (an X-ray,
   CT, MRI, a rash, a fundus, a smear): an image model (GPT Image or Nano Banana Pro through Higgsfield), labels added
   in code if needed. `origin: "generated"`, `licence: "own"`, and a credit that says so: "Simulated teaching image,
   SkillRx". Never a patient's picture, never an unclothed child; if a correct one cannot be made, do not use it.
   A correct-looking image of this kind that already exists may stay. A drawn or generated picture reaches the library
   as bytes, `PUT /v1/admin/media/images/:id` with `data` (base64, up to 8 MB); `import_image` on the connector only
   fetches urls from the open-licence hosts (ADR-0010).
5. **Video:** our own recordings (Cloudflare Stream or Vimeo, `origin: "own"`) or a good public YouTube video
   (`origin: "youtube"`, `licence: "youtube-embed"`; played in YouTube's player, never downloaded or rehosted). Every
   video needs English captions and our own reviewed transcript in the library before it can go live. Add it with
   `import_video` on the connector (or `PUT /v1/admin/media/videos/:id`): the host's id, the exact length in seconds,
   the transcript, and the source; then pin the entry's `id` and `sha256` in the block's `video`. A corrected
   transcript is a new entry under a new id (a pin never changes).
6. **Active lesson** (an Alpha lesson, ADR-0008 §6): only the content side's **signed** export, never a lesson we
   write. Add it with `import_active_lesson` on the connector (or `PUT /v1/admin/media/lessons/:id`) from the export
   folder's https url on an allowed host, with `origin: "partner"` and the agreement as licence; the server checks the
   signature and every file. Pin the entry's `id` and `sha256` in the block's `lesson`, with `minutes` from
   `list_media`, and write `fallback`: the same point in words, for when the lesson cannot run. Publish refuses an
   active-lesson block until the reader can show it (R1-32 part B).
7. **Remove** a decorative picture; never add one.

Record where it came from (`from`, an https url), `title`, `author`, `retrievedAt`, and the `credit` line learners see
("Photo: J. Smith, CC BY 4.0, Wikimedia Commons").

**How the work runs** (as in the Medico SOP): at most 2 sourcing agents at once (Commons rate-limits a shared address);
download with curl and keep the exact files you upload in one folder per topic. **Look at every picture** on the
topic's contact sheet before review: `pnpm content:sheet content/<subject>/<topic>.json --images <folder>` (paths from
the repo root; files are matched to blocks by the sha256 of their bytes, so keep them as uploaded) writes one page with
every picture, its labels pinned where the reader pins them, alt text, caption, credit and licence, and flags what
must be fixed (a missing, unreadable or wrongly sized file, an open slot; it exits 1) and what a person must look at (a licence
that needs Benson's permission, a generated picture, a missing caption). The same picture used twice in a topic is one
library entry: reuse its `asset` and say where it first appears ("see the picture above") rather than upload it again. Typical catches: left and right
mislabelled, leader lines to the wrong structure, a caption claiming more than the picture shows, a micrograph too
small to read or with an orphan leader line, text or a patient's name burned into a scan (crop it). Then a **separate
checker** works the teaching point (or the question) from the picture alone and compares it with the note; a rejected
picture is redone, up to three rounds. Pictures that came from an image model are listed for a clinician's look.


## 3. Write the block

- **Alt text** (`alt`, ≤ 500) says what the picture shows, as a doctor would describe it to a colleague on the phone:
  "Painless red macules on the sole of the foot", not "image of foot". A `diagram` or `flowchart` also has a
  `longDescription` (its meaning is in its shape).
- **Caption** says why it is here, in one line. **`listen`** is what listen mode says instead of showing it.
- **Labels** (`labelled-image`): points as shares of width and height (0–1), text ≤ 120, ≤ 30 labels, ids like
  `l-vegetation`. Set `card: false` on a label not worth recalling.
- **Video:** `durationSec` ≤ 30 min, chapters in order, at least 5 s, inside the video, ≤ 20; `audioStandsAlone`
  only when the sound teaches without the picture. Link from the text with `play`.
- **Budgets per topic:** ≤ 16 pictures, ≤ 3 videos, ≤ 40 minutes of video; the taster stays light (a labelled image
  and one short range).
- Media blocks hold **our** ids and hashes (`asset.sha256`, `video`/`lesson` pins), never a provider id or a URL: the
  pipeline uploads the asset to the media library and writes the pin.

## 4. Example (fictional)

```jsonc
{ "type": "labelled-image", "id": "b-ie-echo", "kind": "scan",
  "asset": { "sha256": "<sha256 of our stored copy>", "width": 1600, "height": 1200 },
  "alt": "Transoesophageal echo, mid-oesophageal view, a mobile mass on the mitral valve's atrial side",
  "caption": "A vegetation moves with the valve; an abscess does not.",
  "source": { "origin": "open-licence", "title": "Mitral valve vegetation", "licence": "cc-by-4.0",
              "from": "https://commons.wikimedia.org/…", "credit": "Echo: A. Author, CC BY 4.0", "retrievedAt": "2026-12-12" },
  "labels": [{ "id": "l-vegetation", "x": 0.42, "y": 0.38, "text": "Vegetation" },
             { "id": "l-la", "x": 0.30, "y": 0.20, "text": "Left atrium", "card": false }] }
```

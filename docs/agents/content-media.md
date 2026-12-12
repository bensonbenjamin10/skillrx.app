# Media in a note: plan, source, write (the brief)

How a drafter plans and writes the media of a note (ADR-0008; canon 04 steps 2 and 4). Versioned with the contract:
the schema is `packages/contracts/src/content-media.ts`, the rules `content-media-issues.ts`. Media is part of the
note from day one, not an attachment: a picture sits where it teaches.

**Today:** a draft may hold media blocks and slots, and `content:validate` and import check them. Pictures go into
the media library first: `import_image` on the admin connector (an open-licence url) or `PUT /v1/admin/media/images/:id`
(a url or the bytes), then copy the entry's `sha256`, `width` and `height` into the block's `asset` (`list_media` shows
them). Sign-off refuses a picture the library does not hold at that exact size or that the block credits differently from
the import, and refuses media types the reader cannot show yet (`MEDIA_LIVE_TYPES`: pictures since R1-28 part 2b;
video and lessons after). Slots are always refused. A labelled image may carry a short `title` (up to 80 characters, "TEE view,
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

## 2. Source, in this order

1. **Open-licence real images:** Wikimedia Commons, PMC open access. Licences we accept: `cc-by-4.0`, `cc-by-sa-4.0`
   (with attribution), `cc0`, `public-domain`. **Never a non-commercial licence** (`-nc-`): SkillRx is paid.
2. **The licensed book's own figures** only under an agreement the legal team holds (`licence: "agreement"`,
   `agreement: "<their reference>"`, D-13).
3. **Redraw** a wrong, missing or unlicensable diagram as a Decode-style schematic (`origin: "redrawn"`,
   `redrawnFrom: "Harrison's 21e Fig. 128-2"`, `licence: "own"`).
4. **Video:** our own recordings (Cloudflare Stream or Vimeo, `origin: "own"`) or a good public YouTube video
   (`origin: "youtube"`, `licence: "youtube-embed"`; played in YouTube's player, never downloaded or rehosted). Every
   video needs English captions and our own reviewed transcript in the library before it can go live.

Record where it came from (`from`, an https url), `title`, `author`, `retrievedAt`, and the `credit` line learners see
("Photo: J. Smith, CC BY 4.0, Wikimedia Commons"). Every picture is checked on a contact sheet before review.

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

# ADR-0028 — Listen audio is recorded at publish, per section, behind a voice port

- **Status:** Accepted (server thread, 14 Dec 2026, under Benson's standing approval to build what was planned and merge
  it after a separate review, D-42; the boards it serves are Listen's E1–E10, H1, H4, H5). Benson decided its five open
  points on 15 Dec 2026 ("Decided" below); only which teacher is cloned, and that teacher's written consent, remain open.
- **Date:** 2026-12-14
- **Deciders:** server thread, after a separate review of its plan (project files
  `skillrx/design/reviews/listen/server-plan.md`, v2 wins; review `server-plan-review.md`, go with conditions, every
  finding answered; P1 review `pr186-review.md`)
- **Supersedes in part:** ADR-0008 §7 and ADR-0009 §3 (below).

## Context

Listen mode (R1-25, spine step 11) reads a published note aloud, section by section, with the reading line following the
sentence being said, a spoken check where the note asks one, and media cues. The script (what is said, sentence by
sentence) is built on the server only (P1, PR 186). The audio must exist before a doctor presses play, must survive the
screen being off and the phone being offline, and must cost a bounded amount. Its sentence times must be exact, because
the reading line, Ask Rx's anchor, resume and the meter all key off them.

## Decision

1. **Audio is recorded at publish, per section, per voice, content-addressed.** One MP3 file per distinct section
   variant (depth), per question and for the fixed phrases, keyed by the sha256 of its spoken words, its kind and the
   voice key. Same key, same file: reused across versions, variants and notes, so a republish re-records only the
   sections whose words changed, with no diff code. Nothing waits for Benson beyond his sign-off.
2. **A voice port we own, `VOICES`, in content.** `Voice.synthesize(sentences) → { mp3, marks, charsBilled }` with typed
   `VoiceFailure` codes. The vendor lives only in `services/core/src/adapters/<vendor>` (`check:vendors`). No key, no
   voice: the voice is null, the manifest says `unavailable`, boot never fails. P2a binds only the local **dev voice**
   (silence in the shape of speech, `DEV_VOICE=true` with `APP_ENV=local`, refused elsewhere).
3. **Standard voice: Google Cloud Text-to-Speech** (`v1beta1 text:synthesize`, SSML `<mark>` with
   `enableTimePointing: SSML_MARK`, an en-IN Neural2 or WaveNet voice at 24 kHz) — P2b. **Teacher's voice: ElevenLabs**
   (`with-timestamps`, a consented clone per teacher) — P3.
4. **The recorder runs in process** (ADR-0006, ADR-0014's pattern), every minute and nudged after a publish commits.
   **Nothing of Listen is written in the publish transaction**: the recorder is the only writer of `listen_scripts`, so
   a publish can never fail because of Listen. A build that throws is recorded (`LISTEN_SCRIPT_FAILED`, three tries,
   then it waits for `record_listen`). A stored script is rebuilt when the running code's stamp (rules version, recording
   version, lexicon `version`, compared in that order) is newer than the one it was built with, never when it is older,
   so a lexicon or rules fix reaches the audio and two replicas in a deploy never flip-flop; keys are content-addressed,
   so only sections whose spoken words changed are recorded again (backfill priority).
5. **Rows are claimed one at a time on a lease** (`claimed_until`, `lease_token`, 10 minutes) in a short transaction
   under advisory lock 1203 (`platform/locks.ts`); vendor and bucket calls run outside any transaction under an
   8-minute cap; a finish counts only while the lease holds, and each claim writes its own file
   (`listen/<key>/<lease token>.mp3`, named by the row's `object_key`), re-checking the lease before the put and deleting
   its own file if the finish loses, so a late writer never replaces the bytes the row describes. A crashed row is claimed
   again once its lease lapses, at most 8 tries in all: a lapsed lease on a row tried 8 times is failed
   (`LISTEN_LEASE_EXPIRED`). The tick stops claiming after 4 minutes. Replicas share work through `skip locked`, not a
   tick lock.
6. **MP3 durations come from every frame's own header** (version, layer, rate, bitrate, padding: MPEG-2 Layer III is
   576 samples a frame, MPEG-1 1152). Chunks are joined frame by frame in pure TypeScript (no ffmpeg); chunks of
   different formats are refused (`LISTEN_MP3_MIXED`).
7. **Readiness is per section.** A voice is `ready`, `partial` (the phrases and at least one section), `recording`,
   `none` or `unavailable`; the app plays ready sections and says "This part isn't recorded yet." for the rest. A
   missing question file never blocks a voice: the app shows the check on screen.
8. **Audio is served like pictures, through the media pass:** `GET /media/listen/<key>.mp3?p=<pass>` answers a 302 to
   where the bytes are (a short-lived signed bucket URL from P2b; the local in-memory bucket's byte route in P2a), so
   bytes and Range requests never pass through Railway.
9. **Cost guard:** a daily character budget per voice (`LISTEN_DAILY_CHARS_STANDARD`, 1,000,000) summed from an
   append-only spend record (`content.listen_spend`, one row per billed vendor call, written as the call returns), so a
   re-recorded file, a failed attempt and a lost lease all count, plus the estimates of rows under a lease; a per-file
   cap (`LISTEN_MAX_SECTION_CHARS`, 20,000: an outsized section fails alone); and a voice that refuses our key or quota
   pauses for an hour without marking anything. The pause is held per process: each replica asks once an hour, which
   is acceptable at one or two replicas.
10. **Speech recognition runs on the device** (P5 and the app): the server never hears audio; a spoken answer is graded
    as a tap is.

### What this supersedes

- **ADR-0008 §7** — *Labelled image:* the spoken self-test ("What is label 3?") is deferred; Listen reads each label.
  *Video* (amended 14 Dec 2026, see "Amendment: the video cue waits 5 seconds" below): "says the title and length and
  asks whether to play" becomes E7's line "Video, 1 minute 8 seconds." (then the `listen` line if written) and a media
  cue asking "Play its sound? Say play, or skip." The app waits **5 seconds**; "skip" or no answer passes the video and
  adds it to Watch later, with Undo; with the screen off it adds without asking.
- **ADR-0009 §3** — "only the doctor's tap records an attempt": the doctor's **spoken** answer to a `check.run` prompt
  also records one (`source: "voice"`, from R1-25 P5). Rx still never answers for the doctor; spoken commands ("pause",
  "again", "skip") dispatch view actions only.
- **Canon 07** ("every answer records confidence") changes with P5: a spoken answer records `unasked`.

### Amendment: the video cue waits 5 seconds (14 Dec 2026, PR 197 review M3)

This ADR first recorded "no 5-second auto-skip". The approved board (E7: "Play its sound | Skip"; with no answer in
5 s, Rx skips and adds it) wins over our ADRs, so that line was the bug and is corrected here:

> *Video:* E7's line "Video, 1 minute 8 seconds." (then the `listen` line if written) and a media cue asking "Play its
> sound? Say play, or skip." The app waits **5 seconds** for "play", "skip" or a tap. "Play" plays the sound only when
> `audioStandsAlone`. "Skip" or **no answer in 5 seconds** passes the video and adds it to Watch later (`source:
> 'listen'`), saying "Added to Watch later." with **Undo** in the caption line. With the screen off it does not ask: it
> adds the video and moves on. An active lesson is always added and passed. The automatic add is the doctor's own
> player acting on her silence, visible and undoable, not an Rx mark under ADR-0009 §3.

The server is unchanged by this: every one of these is an add with `source: 'listen'` (`docs/domains/learning.md`,
Watch later).

## Consequences

- A doctor can listen to a note within minutes of its sign-off; a republished note keeps its unchanged sections playable
  and records the changed ones first (priority 0, new notes 1, backfill 2).
- Three new content tables, no doctor data (`content.listen_scripts`, `content.listen_recordings`,
  `content.listen_spend`, erasure fate `none`).
- Listening is unmetered until P4: the manifest and the audio route serve a whole note to any signed-in doctor, as the
  reader serves its text. **The app's Listen release waits for P4** (the meter by clock time).
- Inserting a level-1 heading re-records every later section ("Section N." is spoken): a known cost, rare.
- A monthly sweep, under the script write's lock (1203/2), deletes files no topic's live, last-scripted or
  last-withdrawn version uses (rows and objects), and chunks a failed or lost row left behind (from the spend record).
  A live note's planned file with no row counts as pending in `listen_status` and is queued again by the next tick.
- Locally the in-memory bucket is lost on a restart; the dev voice's key names its process, so a new process records
  again instead of serving files it lost.

## Decided (Benson, 15 Dec 2026: "agreed" to all five recommendations)

1. Stop at the limit: the end of the block playing (reading's rule). One constant (P4).
2. A teacher's cloned voice for paid listening, one teacher, only with their written consent and a way to withdraw it
   (P3). **Still open:** which teacher, and the consent itself; until then everyone hears the standard Google voice.
3. "Rx" is always said "Rex", with `content:validate` warning on "Rx" meaning a prescription.
4. Offline listening for free doctors: allowed, within their daily minutes (counted from offline spans, P4). Known
   limit: a free doctor can download every pack, as with offline reading.
5. Daily budgets: 1M characters for the Google voice, 200k for the cloned voice, raised by env; list prices checked
   before the first full run.

## Alternatives considered

- **Device text-to-speech:** no teacher's voice, poor quality with the screen off, timings differ per device. Rejected.
- **Gemini TTS:** returns raw PCM with no timings (one call per sentence, or a separate aligner, on a preview model).
  Rejected.
- **Recording on first play:** the first listener waits, and cost is unbounded. Rejected.
- **Server speech recognition:** cost, and uploading a doctor's voice, for a five-way choice. Rejected.
- **An outbox row in the publish transaction:** after-commit plus backfill needs no write in the publish path at all.
- **Serving the previous version's audio for a changed section:** its anchors no longer match the live note. Rejected.

## Addendum (R1-182, 15 Dec 2026): core keeps the bucket's CORS rule and checks seeking at start

The web player plays MP3s straight from the bucket by presigned link and must seek, so two owner actions of the P2b
gate (`docs/domains/content.md`, actions 3 and 4) become core's own job. Railway offers the rule two other ways (the
bucket's **Settings → Browser access (CORS)** in its dashboard, and `aws s3api put-bucket-cors` with the bucket's keys);
core manages it instead of either, because core already holds read-write keys and knows each environment's origins.
**Do not set the bucket's CORS in Railway's dashboard:** core replaces any such rule at its next start, and its log
line counts what it replaced. A future need (say, browser uploads by PUT) goes into `domain/bucket-cors.ts`.

- **Port.** `BucketSetup` (`BUCKET_SETUP`, content's `service/bucket-ports.ts`) beside `ObjectStore`: `ensureCors(rule)`
  and `rangeProbe(key, origin)`. Only `S3Store` has it (hand-written SigV4, no SDK); the in-memory bucket and no bucket
  bind null. The check is also off with `APP_ENV=local`, so a developer who copies a deployed bucket's keys into a
  local `.env` never rewrites that bucket's rule with local origins; it never runs locally or in tests.
- **The rule** (`domain/bucket-cors.ts`): `AllowedOrigin` = this environment's own `CORS_ORIGINS` and `LEARNER_WEB_URL`,
  each reduced to its origin, https only, no `*`, deduplicated; `AllowedMethod` GET, HEAD; `AllowedHeader` Range;
  `ExposeHeader` Content-Range, Accept-Ranges, Content-Length, Content-Type, ETag; `MaxAgeSeconds` 3600. So staging
  and production each get their own origins with no extra step. With no https origin nothing is written (an empty rule
  would only remove the bucket's CORS).
- **Idempotent write.** GetBucketCors (404 `NoSuchCORSConfiguration` is "none"), compared as sets (methods upper-case,
  header names lower-case); PutBucketCors only when the configuration is not exactly that one rule, with the
  `Content-MD5` S3 requires on this call (base64 MD5 of the body), signed. **Core owns the bucket's whole CORS
  configuration:** a rule added by hand or in the dashboard is replaced at the next boot, and `STORAGE_CORS_SET` says
  how many rules it replaced (`replaced`). A store that does not implement the CORS calls (501, or `NotImplemented`)
  is `STORAGE_CORS_UNSUPPORTED`, not an outage.
- **Range probe.** A presigned GET (60 s) of the newest ready Listen recording's file (`ListenStore.latestReadyFile`,
  content's own repository) with `Range: bytes=0-1` and the first allowed origin as `Origin`. OK is 206 with
  `Content-Range: bytes 0-1/<size>`; a 200 means the bucket ignored Range, a 403 that it refused the link.
- **When.** 3 s after boot, in the background, each call bounded at 10 s; never throws and never fails boot. Switch:
  `STORAGE_CORS_ENSURE` (default true). Logs: `STORAGE_CORS_SET` (with origins and `replaced`), `STORAGE_CORS_OK`,
  `STORAGE_CORS_SKIPPED`, `STORAGE_CORS_FAILED` (`reason` the store's typed code), `STORAGE_RANGE_OK` (key, status,
  Content-Range, and `corsAllowed: true` when an origin was sent: the proof the rule is honoured),
  `STORAGE_RANGE_NO_CORS` (warn: 206, but the origin was not echoed), `STORAGE_RANGE_FAILED` (status or `reason`),
  `STORAGE_RANGE_SKIPPED`, `STORAGE_CHECK_FAILED`. Never a key secret or a link.
- **Why CORS at all.** The current player (`new Audio()`, no `crossOrigin`) makes a no-cors media request, which seeks
  without CORS. The rule is there for a future `crossOrigin`, fetch or MSE player; the probe still proves it.
- **Found on the way:** the signer encoded an empty query value as `/` (`?cors` signed as `cors=/`), so any bucket
  subresource call would have been refused. Fixed, and tested against AWS's GET Bucket Lifecycle example.

The P2b gate's action 4 is now read from a staging deploy's logs (`STORAGE_RANGE_OK`) once one pilot note is recorded;
the egress price is still to be noted by hand.

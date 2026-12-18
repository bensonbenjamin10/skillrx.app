# ADR-0027 — A video part is its own library entry

- **Status:** Accepted (server thread, 14 Dec 2026, under Benson's standing approval to build what was planned and merge it after a separate review, D-42; the boards it serves are D-50: ClipPhone, ClipEndPhone, ClipPortrait, ClipTablet, ClipWeb, ClipStates). One point differs from the design plan's wording (the cut happens at import, not at publish; see 2). Benson confirmed it on 15 Dec 2026 (Decision Log D-82, Decided: "do as you suggested").
- **Date:** 2026-12-14
- **Deciders:** server thread, after a separate review of its plan (`design/reviews/video-part/server-plan-review.md`, go with conditions, every finding taken)

## Context

A note often needs one minute of a 48-minute lecture (plan F, `links-pen-listen-clip-plan-v2`). ADR-0008 §4 pins a
video by our id and a manifest hash over its host, length and our transcript, and says chapters, play ranges, Rx's
range and resume work the same on every host. A range inside a long video breaks two promises: an older app, Rx and
search would see the whole lecture, and the meter's budget would count the lecture, not the part. Our own recordings
can be cut on their host; YouTube videos cannot (we never download them).

## Decision

1. **A part is its own library entry** (`content.media` `part_of`, `part_from`, `part_to`, `source_duration_sec`), with
   its own id, its own length (to − from) and its own reviewed transcript (the words of the part only). A note pins the
   part, so its length, chapters, play links, Rx's ranges, grounding and the transcript route are all in the part's own
   time (0 to its length) and only ever the part's. A part's pin is a v2 manifest over the lecture's id and the range,
   never a host id; a whole video keeps v1, so no pin moved.
2. **Own recordings are cut at import** (Cloudflare Stream's clip: a new Stream video, signed urls required), not at
   publish as the design plan put it: publish stays one database transaction with no host call, the cut is encoded
   before sign-off like any video, and the clip really is the whole video to every app version. A cut is named on the
   host by our id and pin, so an import retried after a lost reply adopts the cut instead of making another; a cut whose
   import lost a race is deleted. `check_video` asks the host again for a cut still being prepared (ready only once the
   host measures our length; unavailable if the encode failed).
3. **YouTube parts play a range of the lecture** in YouTube's own player with YouTube's own times. One function,
   `hostRange` in packages/contracts, maps part time to the lecture's time, for the server's grant and the app's player
   alike; the grant always ends at the part's end. An app that does not say it knows parts (`parts: true`) is refused a
   YouTube part (`VIDEO_NEEDS_UPDATE`) rather than shown the lecture from its start. A YouTube part has no chapters
   (sign-off refuses them); text play links into it stay. Rx's clips come from chapters, so Rx has no clip of a YouTube
   part.
4. **Vimeo parts are refused** (no clip API): cut on Vimeo and import the clip as its own video.
5. **The note's block says where the part sits** (`part: { from, to, sourceSec }`), exactly as the library holds it
   (sign-off checks both ways), so every app draws "Plays 12:40 to 13:48 · of a 48 min lecture" from the note alone,
   offline too. A part is the same work as its lecture: same host, licence, origin and credit.
6. **Resume under 2 minutes, the end card and the scrubber are the app's**, read from the part's length.

This amends ADR-0008 §4's "the same on every host": a YouTube part has no chapters, and Vimeo has no parts.

## Consequences

- An older app plays a Stream part correctly and is refused a YouTube part (it shows its error state).
- Unpinned cuts cost host storage and do not inherit Stream's scheduled deletion (open, recorded in content.md).
- A future YouTube availability check must mark a lecture's parts unavailable with it (open).

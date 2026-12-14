# ADR-0009 — Every learner action is agent-callable through one action layer

- **Status:** Accepted (Benson approved the plan, 12 Dec 2026, 00:19 IST). Founder's answers recorded at the end (D-33); the rest keep their defaults until he answers.
- **Date:** 2026-12-11
- **Deciders:** Benson (product owner); claude (architecture)
- **Related:** ADR-0008 (anchors and media blocks), ADR-0004 (the admin connector acts through the admin's own routes),
  canon 07 (concept links, Ask about this, listen mode, pen); Alpha ADR-0050 §6 (tutor `lessonActions`) and
  ADR-0070 (staff act from their own AI, with exactly their role's permissions)

## Context

Canon 07 promises a reader in which the doctor scrolls, opens a block, highlights, writes with a pen, peeks a
concept, plays a video range, reveals a label, asks Rx, runs a quick check and opens a comparison. Most of it is still
to build (R1-20 concept links, R1-21 Ask about this, R1-22 saved, R1-24 pen, R1-25 listen mode). What exists today
moves the reader in several ad-hoc ways: the explanation's "back to the teaching block", recall's "Open in note"
(`/topic/:slug?at=`, `blockFor`), the resume to a saved place.

Benson's direction (11 Dec 2026): Rx should be able to act as a teacher, using the whole screen as a canvas: point at a
label, play the 40 seconds of the echo that matter, highlight the row of the table that answers the doctor's question,
then hand them a quick check. If each feature gets its own handler, Rx needs a bespoke path into each one, and the two
paths drift: Rx can do something the doctor cannot, or does it in a way no one can see or undo. Our other products
already show the safe shape. Alpha's tutor replies carry at most three validated `lessonActions` (point, show me,
replay) that run only when the learner taps them. SkillRx's admin connector (ADR-0004) acts only through the admin's
own routes, guarded and audited as if the admin had clicked.

## Decision

### 1. One action registry, defined once in contracts

`packages/contracts/src/actions.ts` defines each learner action once: a name, a version, a zod input that addresses
its target by ADR-0008 anchor, its **class**, and its **inverse**. The UI and every agent invoke actions only through
it. The first set:

| Action | Input | Class | Inverse |
| --- | --- | --- | --- |
| `reader.open` | anchor (block or part), topic slug if another note | view | back to the previous place |
| `concept.peek` | concept slug, the anchor it was tapped from | view | close the peek |
| `media.playRange` | video anchor, chapter or `from`/`to` | view | stop and return to the place |
| `image.showLabel` | labelled-image anchor, label id, show or hide | view | the previous label state |
| `compare.open` | two anchors or two concept slugs | view | close the comparison |
| `reader.highlight` | anchor, character range within a part | mark | remove the highlight |
| `reader.ink` | anchor, strokes relative to the block (canon 07) | mark | remove the strokes |
| `check.run` | question id in this topic | prompt | close the check unanswered |
| `rx.ask` | the question, the anchors it is about | ask | none (an answer is not a change) |

Classes decide what an agent may do (§3): **view** changes only what is on screen; **mark** writes the doctor's
own data; **prompt** puts something in front of the doctor for them to act on; **ask** calls Rx. Answering a check,
saving, buying, changing settings and anything outside the reader are not actions in this registry at all.

### 2. One dispatcher on the client, the same path for a finger and for Rx

`apps/learner/src/actions/` holds `dispatch(action, origin)`, where origin is `doctor` or `rx` (with Rx's turn id).
It validates the input against the contract, checks permission (§3), runs the handler, records the event (§4) and
pushes the inverse on the undo stack (§5). Every reader control calls `dispatch`; so do span links (`go`, `play`,
ADR-0008), listen mode as it moves the reading line, and Rx.

Handlers talk to the screen through one interface, `ReaderSurface` (scroll to an anchor, open a panel, show on the
stage, draw an overlay, focus a check), implemented by the reading view. This is the client's hexagon: the dispatcher
and handlers depend on the interface, the React tree implements it, and tests drive the dispatcher with a fake
surface. Mark actions call their owner's `/v1` route in `learning` (highlights, ink); there is no generic
"do an action" endpoint on the server, which would become a god route reaching into every context.

On the server, Rx's replies (the `ai` context's grounded answers) gain an optional `actions` list typed by the same
contract. The server validates each one before it reaches the app: the schema, the anchors against the version the
doctor is reading (through content's exported service, never its tables), the doctor's access, and the per-reply cap.
An invalid action is dropped and logged `RX_ACTION_DROPPED` with its code, never repaired or guessed.

### 3. Permissions: Rx can only do what the doctor could, and visibly

> **Superseded in part by [ADR-0028](ADR-0028-listen-audio-is-recorded-at-publish-behind-a-voice-port.md)** (14 Dec 2026):
> the doctor's spoken answer to a `check.run` prompt also records an attempt (`source: "voice"`, R1-25 P5). Rx still
> never answers for the doctor. The rest of this section stands.

- **Subset, not superset.** An Rx action passes the same checks as the doctor's tap, plus: it targets the note the
  doctor has open or one they may open (the meter applies as always; Rx cannot open a note past the limit); it is a
  view, prompt or ask action, or a mark action as an overlay (below).
- **Rx never answers for the doctor.** `check.run` opens the question; only the doctor's tap records an attempt.
- **Rx's marks are an overlay until the doctor keeps them.** A highlight or stroke by Rx is drawn on a separate layer,
  in Rx's colour, and disappears when the teaching ends, unless the doctor taps **Keep**. Kept, it becomes the doctor's
  own mark through the ordinary route, with `origin: rx` recorded. Rx never writes into the doctor's ink or highlights.
- **Always visible.** Every Rx action shows where it happens and who did it: a pointer or pulse at the anchor and a
  line in an Rx strip ("Rx is showing you the Duke criteria · Stop · Undo"). Nothing Rx does is silent or off screen.
- **Two modes.** By default Rx **suggests**: its actions arrive as chips the doctor taps, as in Alpha. In **Teach me**,
  which the doctor starts on a section, and only while the doctor's **"Let Rx move the screen"** switch is on (in the
  Rx strip and in settings; Benson, 12 Dec 2026, D-33), Rx moves the screen when the teaching needs it: scrolls to an
  anchor, opens a part, plays a video range. With the switch off, every step waits for a tap. Rx runs view, prompt and
  overlay actions itself, one step at a time, at most one
  every 1.5 s and at most 20 per teaching, with Stop and Pause always on screen. Leaving the reader, scrolling by hand
  or any tap outside the Rx strip pauses it.
- **Grounded teaching.** In Teach me, Rx follows a **walkthrough** written by the pipeline and signed off with the
  note (§7) where one exists; it improvises only view actions whose anchors come from the blocks it retrieved.

### 4. Audit trail

Every dispatch produces an `ActionEvent`: id, action and version, anchor, origin, Rx turn id, time, result (`done`,
`refused` with a typed code, `undone`, `kept`). The doctor sees the session's Rx events as "What Rx did" in the Rx
strip. The server keeps **Rx-originated** events in `learning.rx_actions` (sent in batches with client ids, so a retry
records once), 90 days, for review, support and Rx quality; the doctor's own view actions are not stored (noise and
privacy), and their marks are already rows of their own. Refusals log typed codes (`ACTION_REFUSED_ACCESS`,
`ACTION_REFUSED_ANCHOR`, `ACTION_RATE_LIMITED`).

### 5. Stop and undo

- **Stop** ends the teaching at once: the queue is dropped, Rx-started playback pauses, overlays stay on screen until
  the doctor closes them or keeps them.
- **Undo** reverses the last action from its declared inverse; **Undo all** returns the screen to where the doctor
  was before Rx started (the return point, as concept links keep one). A kept mark is removed through its owner's
  delete route.
- The doctor can turn Rx's acting off in settings (suggestions still appear as text).

### 6. The smallest first slice

One real flow, on things that already exist: **a doctor finishes recall, Rx names blocks to re-read, the doctor taps
one, the note opens at that block with "Rx brought you here · Back", and Back returns them.**

1. `actions.ts` with `reader.open` and `check.run` only; the dispatcher, `ReaderSurface`, event log and undo stack.
2. Move the existing callers onto it: the explanation's "back to the teaching block", recall's "Open in note" and the
   resume-to-place, all as `reader.open` with origin `doctor`. Behaviour unchanged; one path.
3. Rx in recall's done screen (`GET /v1/recall/sessions/:id/rx`, `reread`) returns its blocks as `reader.open`
   actions, validated on the server; the app shows them as chips and dispatches them with origin `rx`.
4. `learning.rx_actions` with the batched event route; the "Rx brought you here · Back" strip; Undo.
5. A narrative test: recall → done → Rx chip → note at the block → Back → the recall done screen, with the event
   recorded once; a refused anchor (a withdrawn block) dropped with its code.

Then, in order: Ask about this (R1-21) answering with actions; peek and compare (R1-20) as view actions; Teach me
with walkthroughs and media actions once ADR-0008's blocks render; highlights and ink (R1-22, R1-24) as mark actions;
listen mode (R1-25) driving `reader.open` and `check.run`. Each LEDGER row names its actions. The strip, chips and
Teach me controls go through the design gate first (canon 05).

### 6a. What was built first (13 Dec 2026, R1-48)

The order above changed when Benson put Ask Rx ahead of the rest (13 Dec 2026). The action layer's first use is Ask
Rx's **Show me**, not recall's re-read chips:

- **Built:** `actions.ts` with `reader.open` and `reader.highlight` (as Rx's overlay); the dispatcher, `ReaderSurface`,
  the event log and the undo stack (`apps/learner/src/actions/`); source chips, Show me's steps and the tappable
  numbers all go through `dispatch`. Two more refusal codes than section 4 names: `ACTION_REFUSED_INPUT` (the input or
  origin is off the contract) and `ACTION_UNAVAILABLE` (an action this build cannot run for that origin, such as a
  doctor's own highlight before the highlighter exists).
- **Stop and the overlay.** Section 5 says overlays stay after Stop. The approved Show-me boards ("Ask Rx, richer",
  13 Dec 2026) say "Marks go when you finish." with "Keep them" beside it, and Stop removes them. The boards are later
  and are what is built: Rx's marks go at Stop, Done, a new question or closing Ask Rx.
- **Not built yet:** steps 2 to 5 above (the older callers onto `reader.open`, recall's chips as actions,
  `learning.rx_actions` and its batched route, "What Rx did", Undo as a control); "Keep them" in the app (its routes are on the server:
  `learning.md`, "Highlights", R1-51); server-validated `actions` in Rx's replies (Show me builds its actions on the device from the
  answer's `marks`, which the server has already validated against the version the doctor reads). LEDGER R1-49.
- **Pausing.** A tap, a click or the wheel on the note pauses Rx's own stepping. Scrolling with the keyboard does not
  yet.
- **Pictures and video (R1-50).** `image.showLabel` and `media.playRange` are in the registry and the dispatcher, for
  Ask Rx's answers. `image.showLabel` takes a label's anchor (block and part) and only lights it: it does not scroll,
  and its inverse un-lights it; bringing the picture into view is a `reader.open` at the same anchor. It has no "hide"
  input yet (the table in section 1): nothing calls for one. `media.playRange` takes the video's anchor (the chapter as
  its part, when the range is one) and `from`/`to` in seconds; its inverse stops the video and leaves the screen where
  it is, because the doctor may have read on. A handler is refused with `ACTION_REFUSED_ANCHOR` when the place is not
  a label or not a video. **Rx never starts a video by itself:** the dispatcher refuses a `media.playRange` whose
  origin is `rx` with `auto` (`ACTION_UNAVAILABLE`), whoever asks for it; while Rx moves the screen its step at a video
  is a `reader.open` that brings the video into view, and the part plays only on a step or a tap of the doctor's own.
  A lit label and a video Rx started count as drawn: the event log never lets go of their inverses while they are on.
  One video plays in a note at a time (`nowPlaying.ts`): every player claims it as it starts, and the one before stops.

### 7. Content pipeline changes

- **Walkthroughs.** The topic document gains `walkthroughs`: per section, an ordered list of view and prompt actions
  with a line Rx says at each step ("Look at the vegetation on the mitral leaflet" → `media.playRange` → `check.run`),
  segment-aware, typed by the same action contract. The drafting brief (`docs/agents/content-drafting.md`, ADR-0008
  §11) writes one per level-1 section where showing beats reading; the review model checks that each step's anchor
  teaches what the line says.
- **`tools/src/validate-content.ts`** and the import contract check walkthroughs: valid actions only, anchors that
  resolve in this document, no mark or ask actions, the step cap, and that every `check.run` names a question placed
  after the block that teaches it (the retention rule, canon 07).
- **The five Medicine pilots**, rewritten in schema v2 (ADR-0008 §12), each carry at least one walkthrough, so the
  showcase shows Rx teaching across text, a table row, a label and a video range.

## Consequences

- One definition per action: the doctor, span links, listen mode and Rx share it, so a feature built once is
  reachable by Rx without new plumbing, and Rx cannot reach what the doctor cannot.
- Every later reader feature (R1-20 to R1-25) is built as actions; this ADR should land before they start.
- A client-side application layer and a `ReaderSurface` interface in the learner app; one new table in `learning`;
  Rx's reply contract gains `actions`. No new server context and no generic action endpoint.
- Rx overlays, the Rx strip, Teach me and Keep are new UI that needs boards.
- One-way doors: action names and versions (a changed input is a new version; old versions stay readable in the log),
  and the rule that Rx never answers or writes for the doctor without a tap.

## Alternatives considered

- **Each feature its own Rx integration.** Rejected: the drift this ADR exists to stop.
- **Tap-to-run only, as Alpha.** Kept as the default; rejected as the only mode because Benson wants Rx able to teach
  on the canvas. Teach me is opt-in per section, visible, paced and stoppable.
- **A server-side action endpoint executing everything.** Rejected: it would reach into learning, content and ai at
  once, and most actions change only the screen.
- **Rx writing marks directly.** Rejected: the doctor's notes are theirs; an overlay plus Keep gives the same teaching
  without putting words in their margin.
- **Logging every doctor view action.** Rejected: a scroll log is surveillance, not learning data.
- **Moving the admin connector (ADR-0004) onto this layer.** Out of scope: it acts on admin routes, not on a reader.

## Founder's answers (12 Dec 2026, D-33)

1. **Teach me:** Rx may move the screen when needed, behind a switch the doctor controls ("Let Rx move the screen",
   §3). Default for the switch until boards are approved: off, so the first Teach me asks once.

## Still open (defaults apply)

2. **Rx's marks:** overlay until the doctor taps Keep (default), or kept automatically in Rx's colour?
3. **Improvising:** default is view actions on retrieved anchors only, outside reviewed walkthroughs.
4. **Voice:** default is that spoken commands in listen mode dispatch view actions only.
5. **Retention:** default 90 days for the Rx action log, used to improve walkthroughs only in aggregate.
6. **Off switch:** default is "Let Rx point things out" on for every segment.

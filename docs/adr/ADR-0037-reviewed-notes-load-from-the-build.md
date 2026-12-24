# ADR-0037 — Reviewed notes load from the build, by name

- **Status:** Accepted for the build (Benson, 24 Dec 2026: concept links on "All 820 remaining notes", as drafts he signs off in batches)
- **Date:** 2026-12-24
- **Deciders:** Benson; content thread

## Context

A note reaches the server as a whole document sent through the admin connector by a model (`import_topic_draft`). That
is about 25,000 tokens a note, and each send is a chance to retype a word. Adding concept links to every note changes
820 of them at once and changes no wording. Sending 820 documents that way would cost about 20 million tokens.

The reviewed files are already in the repository under `content/`, and the server is built from that repository.

## Decision

1. **The build ships its content folder, and the server reads it.** The content context has a read-only port
   (`ContentPack`) over `content/<subject>/<slug>.json`. Its list and hashes are worked out once per build, at the
   first ask.
2. **An admin loads notes by name.** `GET /v1/admin/content/pack`, `GET …/pack/:slug`, `POST …/pack/:slug/draft`, and
   the connector's `load_topic_drafts` (up to 50 a card). A load is the ordinary draft import: same rules, same audit
   row, and a sign-off is still needed before a learner sees anything.
3. **What is loaded is what was previewed.** A load names the pack's hash and the live version's hash. If either moved,
   it answers `CONFLICT`.
4. **Nothing newer is written over.** A note with another draft open is passed over, and so is a file whose text the
   server held before and moved on from: the repository is behind there, not ahead.
5. **In bulk, only links load.** The server compares each note with its last published version word for word. New notes
   and notes where only concepts and their links differ load in bulk. A note whose wording differs may be older than a
   correction signed off on the server, so it is left out and named, as is one that was withdrawn or discarded; each
   loads only when an admin names it, and its card says the wording changes.

## Consequences

- A change across many notes is one reviewed pull request, then a few cards. No document passes through a model.
- A content change needs a deploy before it can be loaded. Railway builds `core` when `services/core/**` or
  `packages/**` change, not for `content/**` alone, so a content-only merge needs a redeploy of `core` by hand.
- The server's image must hold `content/`. Without it the routes answer `DEPENDENCY_UNAVAILABLE`.
- A correction made on the server must be brought back to the repository; until then its note is left out of every
  bulk load, which is how the difference is noticed.

## Alternatives considered

- **A connector tool that takes compact link patches:** cheaper than whole notes, but still about half a million tokens
  through a model, with a second format to keep in step with the import contract.
- **Import on deploy:** drafts would appear without an admin asking, and a bad merge would fill the sign-off queue.

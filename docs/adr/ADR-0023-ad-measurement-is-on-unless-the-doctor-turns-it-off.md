# ADR-0023 — Ad measurement is on unless the doctor turns it off, and the server keeps the proof

- **Status:** Accepted (Benson: the way, Decision Log D-68, 14 Dec 2026 01:00 IST; the 16 frames with the switch in the
  notice, D-70, 14 Dec 2026 01:25 IST). The server readings in §6 are the build's own and are open to him.
- **Date:** 2026-12-14
- **Deciders:** Benson (product), claude (server stream; the rules were written by the design stream and approved with
  the frames: `design/reviews/ad-measurement-consent/spec.md` in the project files)
- **Related:** ADR-0019 (account deletion: what is kept), ADR-0020 (the website, which asks on its own banner),
  `docs/domains/identity.md` "Ad measurement".

## Context

SkillRx will tell Meta and Google when a doctor signs up, finishes her first note, pays or gets a refund, so the team
can see which ads work. Benson chose the way Medico does it: no question is asked; ad measurement is named in the
sign-in terms line; a notice behind that line explains it and holds a switch; the same switch is in Me. He chose it
knowing the design stream's warning that consent taken by continuing carries a legal risk under India's data law. That
puts the weight on the record: SkillRx must be able to show, for every account that is on, what she was shown and
when, and must never treat an account as on without that.

Nothing in core sends anything to Meta or Google yet. This decision covers the choice, its proof and the rules a
sender must keep when one is built.

## Decision

1. **The choice lives on the account** (`identity.doctors.ad_measurement`), off by default. Every account that existed
   before this shipped is therefore off, and is never switched on for her.
2. **Every change is a row in `identity.ad_measurement_changes`, which is only ever inserted into:** the value, where
   it was set (`sign_up`, `sign_in`, `me`), whether she moved the notice's switch herself, the notice's version, a
   SHA-256 of the words of that version on the surface she saw (the sign-in screens or the Me screen), the app's
   version, the terms version agreed to in the same step, and the database's own time and order (`seq`), taken while
   the account's row is locked, so the newest row always equals the account's value. An account's first row is the
   choice it started with: for an untouched sign-up the record is "by continuing, notice version N".
3. **The words live in the contract, by version** (`AD_NOTICES` in `packages/contracts`). Words under a version never
   change (a test pins their hashes); a change in substance is a new version. **A yes needs words this server holds:**
   a sign-up under an unknown version starts off, and "on" from Me under an unknown version is refused. Off is always
   taken.
4. **Sign-up takes the notice's value; signing in again can only turn it off.** The code step sends the switch's value,
   whether she touched it, the notice's version and the app's version. A new account takes the value as sent. With no
   field (an older build, whose terms line never named this) a new account starts off. For an account that exists,
   "off" is applied and "on" is ignored. Nothing about an account's own value is read or answered before the code is
   right.
5. **Me sets the value itself**, never a flip (`PUT /v1/me/ad-measurement`); the same value twice changes nothing and
   is not an error. The session (verify and refresh) carries `allowed`; `GET /v1/me` carries it with `firstNoteDone`,
   which picks the Me screen's lede.
6. **The build's readings** (not on the approved frames):
   - The history is deleted with the account (cascade), like everything else kept by doctor id (ADR-0019 keeps only
     money records and the record of the deletion). Keeping proof of consent after an erasure would be a new kept
     record and a change to the privacy text.
   - `notice` and `app` are short labels (letters, digits and `. + _ -`), because they are stored beside the proof.
   - A token that outlives its account gets `ACCOUNT_DELETED`, never an old value.
7. **Rules for the sender, when one is built** (the pure gate `maySend` in `identity/domain/ad-measurement.ts` writes
   them down and is tested; it has no caller until then):
   - An event is sent only if the account is on **when that event is sent**, asked again on every retry and for every
     queued event, for web and store payments alike.
   - Turning it on sends nothing from before: an event that happened before her latest turn-on is never sent.
     The sign-up is the one event with no time to compare: the account's `created_at` is the start of the
     transaction, a moment before its own first row's `clock_timestamp()`. So the sign-up is sent exactly when the
     newest "on" row is the `sign_up` row (she has been on since the account was made); the gate takes that row's
     source (`onSource`), not a time, for it.
   - An event is sent only if the notice she said yes under names it. A new event or an SDK needs a new notice
     version, shown to every doctor before the new thing is sent for her.
   - Nothing is sent for an account waiting to be deleted, or for an admin's account. **"Test accounts" are not
     covered by that**: the sender is configured for production only (staging never sends), and decides any further
     list of accounts to leave out.
   - The sender names the exact fields it sends. If Meta's API is given her network address or browser details, the
     notice and the privacy text must list them first; as approved, they are not sent.
   - When she turns it off, the sender calls Meta's and Google's deletion routes where they exist; it finds each
     "off" of a living account in the history. For a deleted account the history is gone by then, so that call hooks
     into the deletion itself (a `DOCTOR_ERASERS` member, or `identity.erasures`, which outlives the account).
   - The ad's code that came with a Start free link goes with the sign-up event or is dropped at once; nothing holds
     it, and request logs must not keep it.

## Known and left as it is (from the separate review of the build, 14 Dec 2026)

- The switch route has no limit of its own: a signed-in doctor (or an app stuck in a retry loop) who alternates the
  value adds a small row each time. Only the owner of a valid token can do it. A per-doctor limit is a later row if
  the table ever shows it.
- "Only ever inserted into" is a promise kept by the two repository methods, not by a database guard or a CI rule;
  erasure deletes by cascade. A rule that refuses `update` or `delete` on the table can be added with the sender.
- A `me` row's hash covers both ledes of the Me screen (before and after the first note): the row does not say which
  of the two was on her screen. Same version, same events; for the lawyer's list below.

## Consequences

- An account can be on only with a row that names words the server holds; the proof can be read back per doctor.
- The app builds with this contract work against a server one deploy behind (every new field is optional), and an
  older app keeps working against this server: its new accounts start off.
- A new notice version must reach the server before the app that shows it, or that app's sign-ups start off and its
  Me switch cannot turn on (`AD_NOTICE_UNKNOWN` is logged each time).
- The store-app SDKs in the tracking plan (Meta, Firebase) are not covered by this notice and need their own decision.

## Open, for a lawyer before production (copied from the approved spec, not answered here)

Consent taken by continuing, bundled with the terms, for a purpose the service does not need; whether "what they
already have stays with them" may stay in the notice after she turns it off; whether the notice needs the Grievance
Officer's own address; whether it must be offered in an Indian language; that the app is on by default while the
website asks; whether proof of consent should outlive an erased account (§6); and whether a Me row should also
record which of the screen's two ledes she saw.

## Alternatives considered

- **Ask once on Today** (the design stream's recommendation) and **ask at sign-in with two equal buttons**: drawn,
  shown to Benson, not picked (`spec-options.md`).
- **Keep only the current value, no history:** no proof of what she agreed to. Rejected.
- **Hash whatever text the app sends:** the server could not say which words a hash stands for. The words are in the
  contract instead, and the app pins its screens to them.
- **Order the history by the app server's clock:** two changes racing could be recorded in the wrong order. The
  database orders them under the row's lock.

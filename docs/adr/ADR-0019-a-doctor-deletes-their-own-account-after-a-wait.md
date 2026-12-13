# ADR-0019 — A doctor deletes their own account, after a wait they can undo

- **Status:** Accepted for the 30-day wait (point 2) and the confirmation when the deletion is complete (Benson, 13 Dec
  2026, 19:20 IST, on the Delete my account boards' card: "30 days, with the new screen"; Decision Log D-55). Built in
  PR 73 with the defaults below. Point 7 (time left on a web plan is not refunded) has not been on a card and stays
  Benson's to confirm, marked **(Benson)**; the release conditions below stay open.
- **Date:** 2026-12-13
- **Deciders:** Benson (product), claude (server stream)

## Context

Both app stores refuse an app that creates accounts and cannot delete them. Apple's guideline 5.1.1(v) and its
support page, and Google Play's account deletion policy, ask for a deletion that starts inside the app, deletes and
does not only deactivate, says how long it takes, tells a subscriber the store keeps billing, and (Play) can also be
asked for from a web address. CLAUDE.md §1 asks the same of us in its own words: what can be created must be
finishable and cancellable by its owner, through a route.

SkillRx has no console and no support desk yet, so nobody can complete a deletion by hand. Medico, our own running
product, deletes after 30 days with "Keep my account" on signing in again (its ADR-0072); that flow is the model,
and no code is taken from it.

The plan and its two separate reviews are in the project files (`skillrx/design/reviews/
account-deletion-server-plan-v2.md` with its last section, `account-deletion-server-plan-review.md`,
`account-deletion-server-plan-v2-review.md`); the screens' needs are in `delete-account/spec.md`.

## Decision

1. **The doctor asks in the app and the server deletes by itself.** `POST /v1/account/deletion` records the request
   and signs out every device at once. On the day a tick inside the API deletes the account in every context; nobody
   presses anything. The rules are in `docs/domains/identity.md`, "Account deletion".
2. **The wait is one number, `ACCOUNT_DELETION_WINDOW_DAYS`: 30 by default, or 0 for at once. (Benson chose 30, D-55)** With 30 the
   doctor can sign in again before the day and keep the account. With 0 the request deletes in the same call and
   there is no way back, so the screen must then ask for a stronger confirm (the boards draw both). Nothing else in
   the server changes between the two; the app reads the number as `windowDays`.
3. **The day is the doctor's own date.** The account is kept through the whole day before `dueOn` wherever the
   doctor is: the deletion starts no earlier than `dueOn` 12:00 UTC (17:30 in India; in the zones 13 and 14 hours
   ahead of UTC that is the early hours of the day after: late, never early).
4. **Only a present duty blocks a deletion: the admin role.** An admin is refused (`ACCOUNT_HAS_DUTIES`) until the
   team takes the number off `ADMIN_PHONES`. What an admin did before (notes edited and signed off, media added, the
   audit trail, the connector's record of tool calls) is the service's record of who published what; it is kept and
   blocks nothing. A signer's public name as learners saw it stays on the notes they signed.
5. **Everything about the person goes, except the records of money and the record of the deletion.** Each context
   erases its own rows behind one port, and a test names the fate of every table and column of the database
   (`services/core/test/erasure.integration.test.ts`). Kept: `billing.entitlements`, `billing.checkouts`,
   `billing.payment_events` (tax and refunds) and `identity.erasures`. They are **pseudonymous**: the doctor's id and
   the gateway's and the stores' own ids, no name, phone or email. The privacy text must say that these are kept and
   why, and that a signer's public name stays on signed notes.
6. **Reports a doctor filed (on a card, on an Rx answer) are deleted with the account.** They hold the doctor's words.
7. **Time left on a web plan is not refunded when the account is deleted. (Benson)** The screen says so, with the
   paid-until day, before the doctor asks. A store subscription is the store's: we say that it keeps charging and
   how to cancel it there. A plan still running at the deletion is logged (`ERASED_WITH_PLAN`) so that a refund can
   still be decided by hand.
8. **While a request is open** the account works as before, except: no reminders are sent, no new plan can be
   bought (`ACCOUNT_CLOSING`), and a payment only authorised on an order opened earlier is not captured by us. The
   delete screen names the plan whose money is at stake: a renewing store plan first, else a web plan.
9. **The same number can sign up again** the minute the deletion begins. It is a new account with a new id and
   nothing of the old one; a store subscription the person still pays comes to it by the store's transfer (part 1).
10. **No fresh WhatsApp code is asked for before the ask** in release 1: the doctor is signed in and the wait is the
    safety net. If the wait becomes 0, revisit this with the stronger confirm.

## Release conditions (before the stores, LEDGER R1-43)

- **Read Apple's and Google's pages again from the source** and record the sentences here. As fetched on 13 Dec 2026
  (`delete-account/spec.md`), Apple's page says: "Inform the person how long it will take to delete the account and
  provide a confirmation when the deletion is complete." and "If a person has an auto-renewable subscription, notify
  them that billing will continue through Apple and ask them to cancel their subscription before continuing."
- **The confirmation when the deletion is complete is not built.** Benson approved one on 13 Dec (D-55): the device
  that asked shows "Your account has been deleted" once (`skillrx/account-deletion-completion-notice.md` in project
  memory has what the server owes). Background: with a wait, Apple asks for one, and the
  doctor can no longer sign in to be told. Three ways, one must be chosen before the App Store submission: a last
  SMS or WhatsApp message (needs a sender and, for WhatsApp, an approved template); a notice on the device that
  asked (the app keeps the request id and the date; a small route answers by request id whether it is done; the
  `erasures` row already keeps `request_id` and `finished_at` for this); or a wait of 0.
- **A retention period for the kept rows** (`billing.*`, `identity.erasures`), with legal advice: until one is set
  they are kept without limit. The privacy text names what is kept.
- `skillrx.app/delete-account` must exist for Google Play's Data safety form (the public website stream).
- RevenueCat: delete the customer there when its keys exist (not built).

## Consequences

- The stores' requirement is met by the server for both choices of the wait; the screens follow the approved boards.
- A request without its tick would be a promise nobody keeps, so the tick is on by default in every environment and
  logs an error at boot when it is turned off.
- An access token lives 15 minutes and is checked without the database, so a phone can write for an id after its
  account is gone. Every context's eraser therefore runs twice, the second time 20 minutes after the first, and
  billing asks identity whether the doctor still exists before it takes money (part 1).
- Deleting on the day is final. There is no soft delete and no restore: after the day nothing can bring an account
  back.
- Support cannot look up a deleted person by phone. A refund question after a deletion is answered from the
  gateway's own records and the order id.
- `mcp_tool_calls.args_hash` (ops) is a hash of a tool call's arguments and is kept. Since part 3 it is keyed
  (HMAC under a key derived from the server's secret), so someone who reads the table and holds a doctor's number
  or id cannot test whether a call named it. Rows from before part 3 hold a plain hash.
- An admin can start the deletion for a doctor who asked the team from their own number (the connector's
  `delete_doctor_account`). It is the doctor's own ask made for them, recorded as the admin's, with the same wait
  and the same Keep. An admin can withdraw a request an admin made, and never one the doctor made in the app: the
  doctor's own request is their consent, and only they take it back. The server cannot check that the doctor asked; the wait and the sign-in screen are what protect
  a doctor from a mistake, and with no wait only the card's typed code stands between an admin's slip and a
  deletion. If point 1 is decided as "at once", this tool is the one place that deserves a second look.

## Alternatives considered

- **Deactivate and keep the data.** Refused by both stores, and not what the doctor asked for.
- **Delete by a support request or an email.** Refused by Apple; and there is no desk to answer it.
- **Anonymise in place** (blank the name and number, keep the learning rows). Leaves a doctor's answers, saved lines
  and questions to Rx on the server under an id; "pseudonymous" is right for a tax record and wrong for a study
  history. Deleting is simpler to state and to test.
- **A database cascade from `identity.doctors`.** Contexts do not share foreign keys (CLAUDE.md §2), a cascade
  cannot take a context's locks, and it would also delete what must be kept.
- **A separate worker or a cron job.** One more deployable for a job that runs a few times a day; the in-process
  tick under an advisory lock is the pattern reminders already use (ADR-0006).
- **Blocking the deletion while a plan runs.** Makes the doctor wait or cancel first, which Apple's page warns
  against ("unnecessarily difficult"). We say what happens to the plan and let them go.

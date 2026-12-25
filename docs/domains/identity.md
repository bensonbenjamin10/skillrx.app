# identity

Owns the `identity` Postgres schema: doctors (and the name Rx calls them), refresh tokens and the code-send log.
Spine steps 6–7 (ADR-0034: the save step and the code). Where a doctor stands and what they aim for belong to `path` (`path.md`).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `identity.doctors` | `id` uuid pk, `phone_e164` unique, `display_name`, `credentials`, `terms_version`, `terms_accepted_at`, `ad_measurement` (boolean, default false), `created_at` | Created by the first verified sign-in. Terms recorded at every sign-in. `ad_measurement`: "Ad measurement" below. |
| `identity.refresh_tokens` | `id`, `doctor_id` → doctors (cascade), `family_id`, `token_hash` unique, `expires_at`, `rotated_at`, `revoked_at`, `created_at` | Only the SHA-256 of a token is stored. One family per sign-in. |
| `identity.code_sends` | `id`, `phone_e164`, `ip`, `channel`, `created_at` | One row per code sent; feeds the send limits. `ip` is the source key (IPv4 address, IPv6 /48). Purged after 30 days. |
| `identity.code_checks` | `id`, `phone_e164`, `ip`, `outcome` (`wrong` until settled, `approved`, `expired`), `created_at` | One row per check of a code; feeds the try limits. Purged after 30 days. |
| `identity.ad_measurement_changes` | `seq` bigint identity pk, `doctor_id` → doctors (cascade), `allowed`, `source` (`sign_up` · `sign_in` · `me`), `touched`, `notice_version`, `notice_hash`, `app_version`, `terms_version`, `created_at` (the database's `clock_timestamp()`) | Every change of a doctor's ad measurement choice, and the choice a new account started with. Only ever inserted into. Ordered by `seq`. Deleted with the account. |
| `identity.erasures` | `doctor_id` uuid pk (no foreign key: the row outlives the doctor), `request_id`, `requested_at`, `requested_by` (`doctor` · `admin`), `admin_id`, `due_on` (date), `erase_after`, `state` (`pending` · `erasing` · `finished`), `erasing_since`, `finished_at` | One request to delete an account ("Account deletion" below). Keep deletes the row. Holds no phone or name. Kept after the deletion as the record that it was asked for and done. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/terms` | none | The current terms version and the URL of its text. The app shows that text and sends the version back on verify. |
| `POST /v1/auth/start` `{phone, channel?}` | none | Sends a code. Returns the channel used and `alternatives` (after WhatsApp: `['sms']`). `CODE_DELAYED` means sending timed out and the code may still arrive. A number that is not a mobile is `VALIDATION_FAILED`. |
| `POST /v1/auth/verify` `{phone, code, termsVersion, adMeasurement?}` | none | Checks the code; creates the doctor or signs them in; returns a session with `doctor.isNew` and `adMeasurement {allowed}` (the value after this sign-in; see "Ad measurement"). A wrong code is `CODE_INVALID` with `triesLeft`; a lockout is `RATE_LIMITED` with `retryAfterSeconds` (and a `Retry-After` header). With `x-skillrx-client: web` it also sets the refresh cookie. |
| `POST /v1/auth/refresh` `{refreshToken?}` | none | Spends the token and returns a new session in the same family (with `adMeasurement {allowed}`, as verify). A retry within 20 s (lost response, or the app racing itself) gets the same next token. `CONFLICT` means that next token is already spent: use the newest one you hold, do not sign out. With no `refreshToken`, spends the web cookie (needs `x-skillrx-client: web` and a listed Origin, else `FORBIDDEN`), sets the next one and leaves the token out of the body. |
| `POST /v1/auth/sign-out` `{refreshToken?, pushToken?}` | none | Revokes the token's family (the body's, else the web cookie's) and, for the web, clears the cookie. Unknown tokens are ignored. With `pushToken` (the install's Expo push token, which the app sends when it has one) messaging deletes that token through the `DeviceSignOut` port (`platform/devices.ts`), so the install stops getting reminders; a failure there is logged (`SIGN_OUT_PUSH_FORGET_FAILED`) and never fails the sign-out. |
| `GET /v1/me` | bearer | The signed-in doctor, with `role` (`doctor` or `admin`), `credentials` and `publicName` (how a trust line they sign names them; null until they have a display name), `deletion`: the open request to delete the account `{requestedAt, dueOn, daysLeft}`, or null, and `adMeasurement {allowed, firstNoteDone}` ("Ad measurement"). |
| `PATCH /v1/me` `{displayName}` | bearer | Sets what Rx calls the doctor (asked at the save step, ADR-0034; it may be skipped, and is set or changed with the pencil on Me). Trimmed, 1–60 characters. Returns the doctor. |
| `PUT /v1/me/ad-measurement` `{allowed, notice, app?}` | bearer | Me's ad measurement switch (ADR-0023): the value itself. Returns `{allowed, firstNoteDone}`. The same value twice changes nothing. `allowed: true` under a notice version the server does not hold: `VALIDATION_FAILED` on `notice`. An account whose deletion has begun: `ACCOUNT_DELETED` (410). |
| `GET /v1/account/deletion` | bearer | The delete screen's one read: `{windowDays, wouldBeDueOn, request, plan, duties}`. `request` is the open request or null; `plan` the plan that is running (`name`, `source` `web` · `store` · `grant`, `store`, `willRenew`, `paidUntil`) or null; `duties` true for an admin. For an account already deleted: `ACCOUNT_DELETED` (410). |
| `POST /v1/account/deletion` `{requestId}` | bearer | Asks to delete the account. Ends every session at once and returns `{requestedAt, dueOn}`. A request that already stands is answered as it is. An admin: `ACCOUNT_HAS_DUTIES` (409). |
| `POST /v1/account/deletion/keep` | bearer | Keep my account: withdraws the request. `{kept: true}`, also when there was none. Once the deletion has started: `ACCOUNT_DELETED` (410). |
| `GET /v1/admin/account-deletions` | admin | The requests on record: `{windowDays, erasures, more}`, every open one (earliest date first), then those finished in the last 30 days (latest first); at most 200, and `more` says the list was cut there. Each: `doctorId`, `doctor` (`{displayName, phoneLast4}` while the account exists, else null), `requestedAt`, `requestedBy`, `dueOn`, `state` (`pending` · `held` · `stuck` · `erasing` · `overdue` · `finished`), `finishedAt`. |
| `POST /v1/admin/account-deletions/preview` `{phone}` | admin | The account behind a number as typed (any spacing; India's 10 digits, or `+` or `00` and the country code; a foreign number without either is not understood): `{doctorId, displayName, phoneLast4, deletion, requestedBy}`, where `deletion` is what `GET /v1/account/deletion` would tell that doctor and `requestedBy` says who made the request that stands (`doctor` · `admin`, null with none). The number is in the body, never in a URL. No account: `NOT_FOUND`; not a mobile number: `VALIDATION_FAILED`. |
| `POST /v1/admin/doctors/:id/deletion` `{requestId}` | admin | The doctor's ask, made for them: the same rules and answers as `POST /v1/account/deletion`, recorded with `requested_by = admin` and the admin's id. No such doctor: `NOT_FOUND`. |
| `POST /v1/admin/doctors/:id/deletion/keep` | admin | Withdraws a request **an admin made** that is still waiting: `{kept: true}`, also when there was none. A request the doctor made in the app: `CONFLICT` (409), it is theirs alone to keep. Deletion already started: `ACCOUNT_DELETED` (410). |
| `GET /v1/admin/doctors/:id` | admin | One doctor as an admin sees them: `{id, displayName, credentials, publicName}`. No such doctor: `NOT_FOUND`. (The admin connector's credentials preview reads it, ADR-0004.) |
| `PUT /v1/admin/doctors/:id/credentials` `{credentials}` | admin | Sets a doctor's credentials ("MD", one line, 1–60), or clears them with `null`. Returns `{id, displayName, credentials, publicName}`. No such doctor (or a malformed id): `NOT_FOUND`. Logged as `IDENTITY_CREDENTIALS_SET`. |

Other contexts guard routes with `AuthGuard` (any signed-in doctor) or `AdminGuard` (an admin), and read the doctor
with `@CurrentDoctor()`, all from `modules/identity`'s index.

## Ad measurement (ADR-0023; boards AdOn*, D-68 and D-70)

On unless she turns it off. SkillRx will tell Meta and Google when a doctor signs up, finishes her first note, pays or
gets a refund; **nothing in core sends anything yet**. This context keeps her choice and the proof of what she agreed
to. Rules in `domain/ad-measurement.ts`; the words she is shown, by notice version, in contracts' `AD_NOTICES`.

- **At the code step** the app sends `adMeasurement {allowed, touched, notice, app}` with `POST /v1/auth/verify`: the
  notice's switch, whether she moved it, the notice's version and the app's version. A **new account** takes `allowed`
  as sent. With no field (an older build) a new account starts **off**. For an **account that exists**, only "off" is
  applied; "on" is ignored. Accounts from before this shipped are off (the column's default). A field that is not
  whole is `VALIDATION_FAILED` before the code is checked, and spends none of its tries. The meaning of the field is
  worked out before the account is read, so nothing about an account's own value shows before the code is right.
- **A yes needs words the server holds.** A sign-up under a notice version that is not in `AD_NOTICES` starts off, and
  "on" from Me under one is refused; both log `AD_NOTICE_UNKNOWN` with the version. Off is always taken.
- **The session** (`verify`, `refresh`, the refresh answered twice, the web's cookie refresh) carries
  `adMeasurement {allowed}`. **`GET /v1/me`** and `PATCH /v1/me` carry `adMeasurement {allowed, firstNoteDone}`;
  `firstNoteDone` (any finished note, asked of learning through the `FIRST_NOTE` port) picks the Me screen's lede.
- **Me's switch** is `PUT /v1/me/ad-measurement`. It may be set while a request to delete the account waits.
- **The history** (`ad_measurement_changes`): one row for the choice an account started with, then one per real
  change, never for the same value again. A row keeps the notice's version and the SHA-256 of that version's words on
  the surface she saw (`signIn` for `sign_up` and `sign_in` rows, `me` for `me` rows; null for words the server does
  not hold or a build that showed none), the app's version, and for sign-up and sign-in rows the terms version. The
  account's row is locked before a row is added (`Accounts.signIn`, `Accounts.setAdMeasurement`), so the newest row by
  `seq` always equals `doctors.ad_measurement`. `service/ad-notices.test.ts` pins the hashes: editing the words of a
  version fails the build; a change of words is a new version.
- **For a sender, when one is built:** ask the pure gate `maySend(standing, event, occurredAt)` each time an event is
  about to be sent, a retry included: on now, the event happened after her latest turn-on (the sign-up: she has been
  on since the account was made, `onSource` is `sign_up`), her notice names the event, no deletion waiting, not an
  admin. The rest of the sender's duties (production only, the exact fields, the deletion
  calls to Meta and Google) are in ADR-0023 §7. `maySend` has no caller yet.

## Public name

Rx's daily reminder (engagement, R1-13) addresses and reaches a doctor through `DirectoryService.contactOf(id)`: their
E.164 phone (for WhatsApp) and the first word of their display name (null before they gave one).

Billing asks `DirectoryService.exists(id)` before it makes an order, captures a payment or opens a plan: false for an
id that is no doctor, which is what a deleted account's id is (`billing.md`, "An account that is gone").

`DirectoryService.idByPhone(e164)` gives the doctor id for an exact E.164 number, or null: engagement uses it for a
WhatsApp STOP or START reply (R1-212).

Billing's admin plan grants (R1-185) find the account behind a number an admin typed through
`DirectoryService.findByTypedPhone(typed)`: `{ doctorId, displayName, phoneLast4 }`, VALIDATION_FAILED for a number
that is not a mobile one, NOT_FOUND when no account has it (none is created). The typed number is read by
`typedPhoneToE164` (`service/phone.ts`), the same rule as the admin's account deletion preview.

Where Rx names a doctor to others (a note's trust line, `content.md`), it uses `DirectoryService.publicName(id)` from
identity's index, never identity's tables: the display name the doctor chose, then `, ` and the credentials, if any
("A. Rao, MD"); `null` until they have a display name. Credentials are set **only by an admin**, through the admin
route above, so a doctor cannot give themselves a degree on a trust line; a doctor can still change their own display
name (the content context snapshots the public name at sign-off, so a later rename does not rewrite a signed note).
A separate admin route was chosen over an admin-only field on `PATCH /v1/me` because it lets an admin set another
doctor's credentials and keeps `PATCH /v1/me` the same for everyone.

## Account deletion (R1-43, ADR-0019)

A doctor can end their account and its data from Me (both app stores require it). The doctor asks; every device is
signed out; until the day they can sign in again and keep the account; on the day the server deletes it by itself.

**The wait is one number**, `ACCOUNT_DELETION_WINDOW_DAYS` (0 to 90, default 30; ADR-0019). With 0 the request
deletes the account in the same call and there is nothing to keep. Every rule below reads that number; the app reads
it as `windowDays`.

### The request

- `POST /v1/account/deletion {requestId}` records one row in `identity.erasures` and, in the same transaction,
  deletes every refresh token of the doctor under every family's lock, so no device can refresh. **Lock order:** a
  refresh takes its family's lock and then needs a key share on the doctor's row (the foreign key of its next
  token). So the ask holds the doctor's row with a share lock only (enough to stop the deletion's delete, and it lets
  that refresh through), and the deletion takes the family locks before it locks the doctor's row. A refresh in
  flight on another device therefore ends first and neither side fails (PR 73 review, M1: `for update` on the
  doctor's row before the family locks deadlocked). The
  web's refresh cookie is cleared with the answer (without the origin check of sign-out: the bearer token proved who
  asks, and a recorded request is never answered with a refusal). Access tokens already issued work for their
  15 minutes at most. Logged `ACCOUNT_DELETION_REQUESTED`.
- **The day.** `due_on` is the doctor's local date at the ask plus the window (their zone, from `DOCTOR_ZONES`).
  `erase_after` is `due_on` at 12:00 UTC: by then the day before has ended everywhere on earth, whatever the doctor's
  zone, a move or a clock change. So a doctor told "on 12 January" keeps the account through all of 11 January.
  `daysLeft` is `due_on` minus the local date now, never below 0 (the app's chip: 2 or more "N days left", 1 "Last
  day to keep it", 0 "Last chance to keep it"). At the edges of the map: 12:00 UTC is 17:30 that day in India; in
  the few zones 13 or 14 hours ahead of UTC it is already the early hours of the next day (late, never early); in
  those 12 hours behind it is midnight as `due_on` begins, so "Last chance" is never seen there.
- **One request at a time, and it answers the same.** The ask is `insert … on conflict do nothing`; a request that
  already stands is returned as it is, whatever `requestId` came with it, also once the deletion has started. So a
  retry of a lost answer gets the first answer. After Keep there is no row: asking again is a new request with a new
  day (each ask is a new consent). A replay of an old ask after a Keep therefore starts a new request; accepted.
- **No fresh code and no second confirm** before the ask: the doctor is signed in, and the wait is the safety net
  (the boards' rule; ADR-0019 says what changes if the wait is 0).
- **An admin cannot ask**: `ACCOUNT_HAS_DUTIES` (409), "An admin account cannot be deleted here. Ask the SkillRx
  team to remove its admin role first." The only duty is the present admin role (`ADMIN_PHONES`). What an admin did
  in the past (notes edited and signed, media added, the audit trail) is kept and never blocks a deletion.
- A token whose doctor is gone and who has no request on record gets `UNAUTHENTICATED` on all three routes.
- **The admin's door (part 3).** A doctor who cannot reach the app asks the team, from their own number. An admin
  then makes the ask for them, through the connector's `delete_doctor_account` (`ops.md`) or the admin route under
  it. It is the same ask: `AccountDeletionService.ask` with the admin named, so the same wait, the same sign-out of
  every device, the same refusal for an admin's account, and the same Keep, by the doctor after signing in or by an
  admin (`keep_doctor_account`). **An admin withdraws only a request an admin made.** A request the doctor made in
  the app is their own consent: the admin route answers `CONFLICT` and the tool refuses before any card, because the
  doctor, signed out and expecting the deletion, would never learn that the account stayed (PR 74 review, M1). An
  admin's ask for a doctor whose own request already stands changes nothing and answers that request (it stays the
  doctor's); so does a confirm that arrives after the doctor asked themselves. The request row says `requested_by = admin` and holds `admin_id`; the log line
  `ACCOUNT_DELETION_REQUESTED` carries the admin's id. The server cannot check that the doctor asked: the tool's
  card says it is only for a request from that number, the admin confirms on the card (never the model alone), and
  with a wait the doctor's next sign-in shows "Keep your account?". With no wait there is no such net, so the
  confirm needs the card's typed code. An admin finds the account by its number (`preview`), which answers with the
  name and the last four digits only. The list an admin reads says `held` for a request whose date has come while
  the account is an admin's, `stuck` for one whose date passed 10 minutes ago and that has not started (the tick is
  off or failing: `ERASURE_TICK_OFF`, `ERASURE_TICK_FAILED`, `ERASURE_BEGIN_FAILED`), and `overdue` for a deletion
  whose second pass is 10 minutes late (`ERASURE_PASS_FAILED` names the context in the log; the list cannot, since
  a failure is not stored; or the tick is not running).
  The card and its confirm protect the connector. The admin routes under it are guarded as every admin route is, by
  the admin's own sign-in: a call made straight to them is not on a card and leaves the request row and the log
  line, not a row in the connector's call log.

### While the request is open

- The doctor signs in again as usual; `GET /v1/me` carries `deletion` and the app shows the closing screen with
  "Keep my account". Nothing else about the account changes: the path, the notes and a running plan work as before.
- `POST /v1/account/deletion/keep` deletes the row if it is still `pending` (one statement, so it waits for a
  deletion that is starting and then sees what that left). Logged `ACCOUNT_DELETION_KEPT`.
- **No reminders.** The reminders tick drops doctors with an open request before it claims anything
  (`DirectoryService.closingAmong`; `engagement.md`), so no row is written for a day nobody is reminded of.
- **No new plan.** `POST /v1/billing/checkout` answers `ACCOUNT_CLOSING` (409), "This account is set to be deleted.
  Keep the account to buy a plan." (`DirectoryService.closing`; `billing.md`).

### The deletion

An in-process tick (`AccountDeletionScheduler`, every minute, first after 10 s; the pattern of ADR-0006) calls
`AccountDeletionService.tick` under an advisory lock (namespace 1401), so one process at a time does the work. It is
on by default; `ACCOUNT_DELETION_TICK_ENABLED=false` turns it off and logs `ERASURE_TICK_OFF` (an error) at boot,
because a request without its tick is a promise nobody keeps.

1. **Begin**, for each `pending` request whose `erase_after` has come (50 accounts a tick; a request that is held
   or fails is stepped over within the tick, so it never takes the place of one that can start). In one transaction:
   the request row, the doctor's refresh families and then the doctor's row are locked; if the doctor is an admin
   now, the request is **held** (it stays `pending`,
   `ERASURE_HELD_FOR_DUTIES` is logged at most once an hour, and the next tick after the role is removed goes on);
   else the request becomes `erasing`, the doctor's `code_sends` and `code_checks` are deleted by phone, and the
   `doctors` row is deleted (its refresh tokens go with it). From this commit the number is free: the same person
   signing in again is a new doctor with a new id and nothing of the old account. Logged `ACCOUNT_ERASURE_BEGUN`.
2. **First pass.** Every context's eraser runs, each in its own transaction (the port below). One that fails is
   logged (`ERASURE_PASS_FAILED`, with the context and the Postgres code) and the others go on.
3. **Second pass, 20 minutes later** (counted from the moment step 1 really ran, not from the tick's start). An
   access token lives 15 minutes, so a phone could still write for the id after step 1. The erasers run once more; rows found then are logged (`ERASURE_LATE_WRITES`). When every eraser
   ran clean the request is `finished` (`ACCOUNT_ERASED`); else the next tick tries again, every minute, until it is.

- **A plan still running** when the account goes is logged (`ERASED_WITH_PLAN`: source, store, renews, paid until).
  The screen said so before the doctor asked (`plan` in the read). Time left on a web plan is not refunded; a store
  subscription goes on charging until the person cancels it in the store (ADR-0019; `billing.md`, "An account that
  is gone").
- **After the deletion** the old access token gets `UNAUTHENTICATED` from `GET /v1/me` and from a refresh, and
  `ACCOUNT_DELETED` (410) from the read, from Keep and from `PUT /v1/me/ad-measurement` (the app treats that 410 as
  signed out).
- **A sign-in or a refresh that loses the race with step 1** (the doctor's row goes between its two statements)
  fails on the token's foreign key and is refused: verify answers `CODE_EXPIRED` ("That code has expired. Ask for a
  new one."; the code is spent, and the next sign-in starts a new account), refresh answers `UNAUTHENTICATED`.
  Never a 500.
- **No message is sent when the deletion is done**: there is no approved template yet, and the doctor can no longer
  sign in to be told in the app. The row keeps `request_id` and `finished_at` for the receipt Benson chose (D-55): the
  device that asked shows "Your account has been deleted" once, through a small route with no sign-in. Not built yet;
  a release condition (ADR-0019).
- **What stays of the person in identity:** the `erasures` row (an id, dates, a state). No phone, no name.
- Logs name the doctor's id, never the phone. Codes: `ACCOUNT_DELETION_REQUESTED`, `ACCOUNT_DELETION_KEPT`,
  `ACCOUNT_ERASURE_BEGUN`, `ACCOUNT_ERASED`, `ERASED_WITH_PLAN`, `ERASURE_HELD_FOR_DUTIES`, `ERASURE_LATE_WRITES`,
  `ERASURE_BEGIN_FAILED`, `ERASURE_PASS_FAILED`, `ERASURE_TICK_FAILED`, `ERASURE_TICK_OFF`.
- **Known limits.** The tick's statement and idle limits are on the lock's own connection, not on the erasers'; a
  tick that outlives 5 minutes loses its lock and fails, and the next goes on (every step is safe to run again).
  Second passes that keep failing are tried again every minute, oldest first, 50 a tick: more than 50 failing at
  once would hold later ones back, and each failure is an error in the log (`ERASURE_PASS_FAILED`).
- **Tests on a real Postgres:** `test/account-deletion.integration.test.ts` walks one doctor from sign-up through
  reading, saving, asking Rx and paying, to the ask, sign-in again, Keep, the ask again, the day and the second
  pass, and then searches every table for her id, phone and name; `test/account-deletion-edges.integration.test.ts`
  covers an admin, a doctor made admin during the wait, Keep racing the tick, two processes, a refresh in flight on
  another device (at the ask and on the day), and no wait. Both look only at their own doctors' rows, so they pass
  again on a database that other runs have used.
- `test/admin-account-deletion.integration.test.ts` walks the admin's door: the four admin routes, and the three
  tools through `/mcp` with the card's key and, with no wait, its typed code; it then reads the connector's tables
  for anything of a doctor deleted that way.
- **Not built:** the confirmation that a deletion is complete (ADR-0019; Benson chose the notice on the device that
  asked, D-55, which needs a small receipt route; a last message waits for a template); deleting the customer at
  RevenueCat (needs its keys).
- **Proposed last message (LEDGER R1-58, not sent by anything yet).** Benson chose the notice on the device (D-55); this text is
  ready if a last message is added as well. It would go out once, at step 1 of the deletion (when the doctor's row goes, while the number is still in hand), so that nothing
  keeps the phone on `erasures` against the rule above. The second pass still runs after it. WhatsApp
  needs an approved Utility template; SMS as the fallback. Medico has no such message, so this is new copy. Template
  `skillrx_account_deleted` (variables: 1 = the day it was asked for, as "13 December 2026"; 2 = `SUPPORT_EMAIL`):

  > SkillRx: your account has been deleted, as you asked on {{1}}. Your profile, reading, answers, cards and Rx
  > conversations are gone and cannot be restored. Payment records are kept for tax and refunds, without your name or number.
  > If you pay for SkillRx through the App Store or Google Play, cancel it there so you are not charged again. You can
  > sign up again with this number at any time. Questions: {{2}}

  SMS (one segment is 160 characters; this is two; in India it needs a DLT-registered template and header): "SkillRx:
  your account has been deleted, as you asked on {{1}}. Your account data is deleted; payment records are kept
  without your name. Store plans: cancel in the store. Help: {{2}}"

### What each context erases

Identity owns the request and the day; every other context removes its own rows behind one port,
`platform/erasure.ts`:

```ts
interface DoctorEraser { readonly context: string; erase(doctorId: string): Promise<number> }
```

- One eraser per context that keeps rows by doctor id, in its repository layer (`repository/eraser.repository.ts`),
  exported from the context's index and bound as the list `DOCTOR_ERASERS` in `app.module.ts`. Each deletes in one
  transaction, returns how many rows it deleted itself (not those the database removes with them), and removes
  nothing when run again or for an id that holds nothing; they run in any order.
- **What is kept by number, not by id** (the website's waitlist, ADR-0022) goes through `PHONE_ERASERS`
  (`platform/erasure.ts`, bound in `app.module.ts`): as an erasure begins, while the doctor's row and so the number
  still stand, each one forgets the number. A failure throws, so nothing is begun and the next tick tries again; it is
  safe to repeat. A number listed again after the deletion is a new request and stays. An admin's account is held,
  not deleted, so its number stays listed. Known and accepted: if the doctor presses Keep in the seconds between the
  tick reading the request and beginning it, her number is already off the list while the account stays; she can list
  herself again.
- **An eraser waits for the doctor's own writes.** A phone whose access token still has minutes to live can go on
  reading, saving and asking. Billing's eraser takes the meter's per-doctor lock and learning's takes its five
  (reports, asks, saved, highlights, ink), so such a write waits for the erasure instead of failing it (a beat landing between the
  deletes would otherwise hold its day in place: PR 72 review, M1). What the write then adds is what the deletion's
  second pass is for.
- **What happens to every table is written down in `services/core/test/erasure.integration.test.ts`**, which names
  each table of the database as erased, kept (with the reason), an admin's own acts, identity's own, or nothing about
  a doctor. A table that is not named there fails the test, and so does a new column in a table that stays, so
  neither can be added without the decision. The test fills every such table for two doctors, erases one, and checks
  that her id is left only in what is kept and that the other doctor lost nothing.

| Context | Erased | Kept, and why |
| --- | --- | --- |
| identity | the `doctors` row with its refresh tokens and its ad measurement history (`ad_measurement_changes`, by cascade), and the number's `code_sends` and `code_checks` (step 1 above, not an eraser) | `erasures`: that the deletion was asked for and done (an id, dates, a state) |
| path | `profiles`, `plan_settings`, `goal_changes`, `plan_says` | nothing |
| learning | places, lesson runs, answers, finished topics, cards, recall sessions with their answers, checks, angles and notes, card reports, what was asked of Rx (with the answers and reports), saved items and labels, highlights and the calls that kept them, handwriting (strokes, the changes that made and erased them, note counters) | nothing |
| billing | reading days with their credits, beats and stops | `entitlements`, `checkouts`, `payment_events`: the record of money taken, for tax and refunds. Pseudonymous: the doctor's id and the gateway's and the stores' own ids (which those companies can tie to the payer), no name, phone or email (`billing.md`) |
| engagement | `reminders`, `nudge_settings` | nothing |
| messaging | `push_devices`, `deliveries` | nothing |
| ops | the admin connector's sign-ins, grants (their used refresh tokens go with them) and confirmations; also any admin's preview of a change to this doctor (`set_doctor_credentials`, `delete_doctor_account`, `keep_doctor_account`: it holds their name and id) | `mcp_tool_calls`: what an admin did through the connector (the arguments only as a keyed hash) |
| content | no eraser | who edited, signed off and added media, and the audit trail: an admin's acts on the notes. A signer's public name as learners saw it (`reviewer_display`) stays on every note they signed: the privacy text must say so |


### In the app (R1-140, boards "Delete my account", D-55)

- **Me → Delete my account** (ink row, above Sign out) opens `/delete-account`: what happens and the date, the
  doctor's plan first, what is deleted and kept, then one red button and "Not now". No second confirm. One `requestId`
  per open of the screen, reused on every retry. A doctor still in setup has no Me: the leave box on the first setup
  step and Welcome's failure box carry the same link. Signed out on the web, `/delete-account` goes to sign-in and
  comes back (the address Google Play asks for).
- **After the ask** the app shows `/account-set-to-delete` (the date, carried in memory from the answer; no session)
  and then forgets the session as any sign-out does. "Not signed in" on a retry after an ask was sent counts as done.
- **The hold.** While `me.deletion` is set, `SignedInOnly` sends every signed-in route to `/keep-account` ("Keep your
  account?": Keep, or Sign out). Sign-in and Welcome's resume note the hold from the `/v1/me` they already read and go
  there directly; any other screen reads `/v1/me` once per run of the app and moves there when it says so. Keep goes on
  to the doctor's own step, with a toast on Today.
- Not built yet: the "Your account has been deleted" notice on the device that asked (needs its server route).
## Admins

Identity decides who is an admin. `ADMIN_PHONES` is a comma-separated list of E.164 phones, read and validated at
boot (a malformed entry stops the boot). A doctor signed in with a listed phone has role `admin`; everyone else is
`doctor`. The role is never stored or put in the token: `AdminGuard` checks the access token, then looks up the
doctor's phone on every request (`RolesService`), so taking a phone off the list and redeploying demotes that doctor
on their next call, with the same token. No token is `UNAUTHENTICATED` (401); a doctor who is not an admin is
`FORBIDDEN` (403, logged as `ADMIN_REFUSED`). `GET /v1/me` and `PATCH /v1/me` return the role.

## Invariants

- The code is made, sent and checked by the vendor behind `VerificationPort`. The API never sees or stores it.
- WhatsApp reports success even to a number with no WhatsApp. So when the app sends no `channel`, a resend within
  10 minutes of a WhatsApp code that no sign-in used goes by SMS; an explicit `channel` is always honoured, and the
  app offers "Send by SMS" from `alternatives`. When WhatsApp is not set up on the Verify service at all,
  the same request falls back to SMS at once.
- Phones are judged by `normalisePhone` (`service/phone.ts`, libphonenumber-js with its full metadata; a library, not
  a vendor, so it sits in the service layer, not behind a port): canonical E.164 for a valid mobile (or a number the
  metadata cannot split, `FIXED_LINE_OR_MOBILE`, as in the US), else `VALIDATION_FAILED` before anything is counted or
  sent. So `+91 0 98…` and `+91 98…` are one doctor. The app's `indianMobileToE164` checks only the shape (10 digits
  from 6 to 9); a shape-valid number outside India's mobile ranges is refused here and the app shows the message.
  Refusals log `PHONE_REFUSED`: a real mobile refused at launch means the metadata is behind (update the package).
- A **source** is the client's network: `ipKey(req.ip)`, the IPv4 address or the IPv6 **/48** (a subscriber or site
  may hold many /64s and could rotate through them; one key for the per-phone shares and the per-network caps alike).
- **Where `req.ip` comes from.** Fastify trusts exactly `TRUST_PROXY_HOPS` hops of `X-Forwarded-For` (default 1:
  Railway's edge appends the address it saw, and the service has no public port of its own). A client cannot choose
  it **only if that is how the deployed service really behaves**, so it must be confirmed once per deployment with the
  probe: set `AUTH_LOG_FORWARDED=true`, sign in from a phone on mobile data, read the `AUTH_FORWARDED` log line (raw
  `X-Forwarded-For`, derived `ip`, `sourceKey`; no phone, no code) and check `ip` is the phone's public address, not a
  Railway or private address; then set it back to `false`. If `ip` is Railway's own address, hops is too low; if a
  forged `X-Forwarded-For: 1.2.3.4` sent by curl shows up as `ip`, hops is too high. **If Cloudflare (or any other
  proxy) is put in front of Railway, `TRUST_PROXY_HOPS` must become 2**, and the probe run again; until it is, every
  client would share Cloudflare's address as one source.
- Send limits, per phone: 5 per 10 minutes and 15 per day; **from one source at most 3 per 10 minutes and 10 per day**
  (its share), so a stranger hammering **one** network cannot spend the owner's sends. Residual risk, stated plainly:
  the protection holds against a single source, not against a determined attacker with several networks. Two sources
  (3 + 3) exhaust a phone's 5 sends per 10 minutes, and five can exhaust its 15 a day; the owner then waits out the
  window. The phone-wide caps bound the cost (Twilio spend) of such an attack; they cannot prevent the denial of
  service. Accepted for launch; if it is seen, the answer is per-phone CAPTCHA or app attestation, not tighter numbers. Per source overall: 60 per hour.
  Decision for launch traffic: IPv4 is counted by the address, not by /24, because Indian carriers put many
  subscribers behind one CGNAT address and a /24 would pool even more of them; the per-source number is generous for
  the same reason. Watch `RATE_LIMITED` at launch. A send is reserved under advisory locks on the phone and the IP
  (2 s lock timeout, so a burst cannot park the pool) before the vendor is called, so parallel requests cannot pass
  one count. A send that certainly failed is un-counted; one that timed out stays counted, since it may arrive.
  Twilio Verify adds its own limits.
- **No code, no check.** A verify for a phone with no code sent in the last 10 minutes (since its latest sign-in) is
  `CODE_EXPIRED` at once: nothing is recorded and the vendor is not asked, so strangers posting junk codes for a number
  cannot spend its tries before a code exists. (It tells a caller whether a code is pending for a number; accepted.)
- Tries at a code: a phone gets 5 wrong tries **counted from its latest send** (a fresh code brings fresh phone-wide
  tries, so strangers who spent a code's 5 cannot stop the owner's next code), and **one source at most 3** in the
  code's 10-minute window since the latest sign-in (not reset by a new send, so one source cannot loop send-and-guess).
  Twilio Verify also stops a code after its own 5 checks, which bounds guesses at one code whatever we count. Each check is recorded
  as wrong before the vendor is asked (under phone and IP locks), then settled; a check the vendor could not judge is
  un-counted. A wrong code is `CODE_INVALID` with `triesLeft` (for this source); the last one has `triesLeft: 0` and
  `retryAfterSeconds`. A check while locked is `RATE_LIMITED` with `retryAfterSeconds` (until the oldest counted try
  leaves the window), without asking the vendor. Per source, 120 checks an hour of any outcome, so one network
  cannot spray guesses across many numbers. Known limit: someone with several networks can still spend a phone's whole
  send budget (above); tries recover with each new code.
- A send or check reservation that cannot take its phone or IP lock within the 2 s lock timeout (a burst on one
  phone or network) is `RATE_LIMITED` (429, "Too many requests for this number at once. Try again in a moment.", no
  `retryAfterSeconds`, so the code screen shows the message without a lockout countdown), logged
  `CODE_RESERVATION_BUSY`; never a 500. Chosen over 503 because the cause is the caller's own burst.
- The vendor's verdict wins: if recording it fails after Twilio approved, the doctor is still signed in, and
  `CODE_CHECK_SETTLE_FAILED` is logged (the row stays "wrong": one wrong try counted).
- **Watch after launch:** `RATE_LIMITED` by source (`CODE_CHECK_LOCKED`, `CODE_RESERVATION_BUSY` and the send
  refusals, grouped by `ip` in `code_sends`/`code_checks`). Many from one carrier's CGNAT address means the per-source
  numbers are too tight for real traffic; many spread over few phones means someone is attacking those numbers.
- Retention: `code_sends` and `code_checks` rows older than 30 days are deleted on the start path, at most once an
  hour per process (no scheduler; a failure logs `CODE_LOG_PURGE_FAILED` and never blocks a sign-in). The limits read
  24 hours at most; the rest is kept for abuse investigation.
- A wrong code is `CODE_INVALID` (try again). An expired code, or one the vendor stopped after its own 5 tries, is
  `CODE_EXPIRED` (ask for a new one).
- `termsVersion` must equal the server's `TERMS_VERSION`, or verify returns `TERMS_OUTDATED` (409) before the code is
  checked. An installed app then fetches `GET /v1/terms`, shows them, and retries.
- **Where the terms and the privacy policy are read.** The text has one copy, in `apps/learner/public/legal/`
  (listed in `apps/learner/legal-pages.json`). The learner web's own server serves each file as a plain HTML page at
  `/terms/<version>` and `/privacy` (`apps/learner/serve.mjs`), never the app shell. Since the domain move (13 Dec
  2026) `skillrx.app` is the public website: it lays the same text out in its legal layout at those addresses,
  fetching the app's file for each request (`apps/website/src/legal`, R1-114), and sends the visitor to the app's own
  page whenever it cannot read the file whole. A change to these files must still pass
  `apps/website/src/legal/parse.test.ts` (the site's reader takes only the tags and links it knows). Installed apps
  keep these addresses for good, so an address in that list never moves and an old terms version keeps its
  page. A new `TERMS_VERSION` needs its page in the same PR (`legalPages.test.ts` fails otherwise). The text is in
  (R1-58, adapted from Medico's; the operator, grievance officer, 7-day refund and 18+ confirmed by Benson on 17 Dec
  2026). The pages carry no robots line, so the website's copies are indexed (it follows the app page's line); the
  app's host sends `X-Robots-Tag: noindex` on them so the text is indexed once, at skillrx.app.
- Access token: HS256 JWT, 15 minutes, signed with `JWT_SECRET`. Refresh token: 256 random bits, 30 days, one use.
- A refresh token's successor is derived from it with an HMAC under the server key, so a retry can be answered with
  the same successor while that one is unspent and its family live.
- Rotation (spend the old token, insert the next) and revocation each run in one transaction holding an advisory lock
  on the family, so a revocation can never miss a token issued beside it. Of two concurrent refreshes exactly one
  spends the token; the other gets the same successor. A spent token used again after 20 seconds is treated as stolen and its whole family
  is revoked.
- Web session (the learner web app sends `x-skillrx-client: web` and `credentials: 'include'`): verify and refresh
  set the refresh token as a cookie `skillrx_refresh` (`HttpOnly; Secure; SameSite=None; Path=/v1/auth`, no Domain,
  30 days), so page script never holds it. A refresh by the cookie leaves the token out of the body. Verify still
  returns it once: the app spends it straight away with a cookie refresh to learn whether the browser kept the
  cookie. CSRF: spending or setting the cookie needs the custom header (a cross-site form cannot send it, and a
  cross-site fetch that does needs a preflight CORS refuses) and an `Origin` in `CORS_ORIGINS`, else `FORBIDDEN`.
  CORS allows credentials for those exact origins only (`*` fails boot). A cookie that no longer works is cleared.
  Native apps never send the header: body tokens, unchanged.
- The website's hint: with `SESSION_HINT_DOMAIN` set (`skillrx.app`), every set and clear of the refresh cookie also
  sets or clears `skillrx_session_hint=1` (`Domain=skillrx.app; Path=/; HttpOnly; Secure; SameSite=Lax`, same 30
  days). It holds no token and grants nothing: the public website's server reads it only to offer "Open SkillRx" in
  its header instead of Sign in and Start free (boards SignedWeb, SignedPhone). It never redirects; a hint that
  outlived its session only means the app asks the doctor to sign in.
- Cross-site today: learner web and core are two `*.up.railway.app` hosts, and that suffix is on the Public Suffix
  List, so each is its own site and the cookie is third-party (hence `SameSite=None`). Browsers that block
  third-party cookies (Safari, Firefox strict, Chrome with the setting) drop it. The app then falls back to a
  memory-only session: the token stays in the page's memory, refresh works, and a reload means signing in again.
  **Resolved on staging 11 Dec 2026 (D-26):** the API is `core.skillrx.app` and the web app `skillrx.app` (one site),
  `https://skillrx.app` is in `CORS_ORIGINS` and `AUTH_COOKIE_SAMESITE=lax`. `core` must stay DNS-only in Cloudflare
  (not proxied), or `TRUST_PROXY_HOPS` must become 2 and the Railway hostname be closed, so `req.ip` stays the doctor's.
  Production needs the same before the web launch.
- Sign-out and revocation end refresh at once; an access token already issued keeps working until it expires (at most
  15 minutes).
- The dev sender (no Twilio keys) accepts `000000` and runs only with `APP_ENV=local` (local runs and the integration
  tests). `APP_ENV` is required with no default; staging and production refuse to boot without all three Twilio keys,
  and `NODE_ENV=production` cannot run as `local`. There is no configurable test code any more: real WhatsApp sign-in
  was confirmed on staging on 11 Dec 2026, so `DEV_VERIFICATION_CODE` was removed from the code and the Railway staging variable deleted.
- **Store review sign-in** (App Review and Google Play review cannot receive a WhatsApp code). `REVIEW_SIGN_IN_PHONE`
  (E.164) and `REVIEW_SIGN_IN_CODE` (6 digits, not a repeated or running sequence), both or neither, set only in the
  server's env: that ONE number signs in with that ONE code and nothing is sent to it. It is never a code for any other
  number (`adapters/review`, wrapping the real sender). Everything in front of the vendor still applies: a code must be
  asked for first, and wrong tries lock the number as for a doctor. Each use logs `REVIEW_SIGN_IN_START`,
  `REVIEW_SIGN_IN_APPROVED` or `REVIEW_SIGN_IN_WRONG` (never the code); boot logs `REVIEW_SIGN_IN_ON`. Unset: off. The
  number should be one the owner holds and uses for nothing else, since it can never get a real code while set. Boot
  refuses a number that sign-in would rewrite or refuse (`normalisePhone` must return it unchanged: a mobile, canonical
  E.164). Because the code does not change per send, wrong guesses add up (about 75 a day at the send and try caps), so
  `REVIEW_SIGN_IN_WRONG` logs at error level, the code is rotated after each store review, and both keys are unset
  between reviews. Anyone who learns the number can lock it with wrong tries, as for any doctor; the fix during a
  review is a new `REVIEW_SIGN_IN_PHONE`. The reviewer's account is an ordinary doctor account (onboarding, reminders
  go to the number if turned on). `start` still logs `CODE_SENT` beside `REVIEW_SIGN_IN_START` for that number.

## Clients

- The learner app signs in at `/sign-in` (number) and `/sign-in/code` (code). India only in release 1: the app
  turns what was typed into E.164 with `indianMobileToE164` from `@skillrx/contracts` before sending.
- The code screen checks itself once six digits are in. It offers a resend only after `resendAfterSeconds`, and the
  channels in `alternatives` as "Get it by SMS instead". `CODE_DELAYED` still opens the code screen.
- On `TERMS_OUTDATED` the app refetches `GET /v1/terms`, shows the change and its link, and retries only when the
  doctor taps "Accept and continue". It never accepts newer terms on the doctor's behalf.
- One `SessionManager` per app (`@skillrx/api-client`) holds the session: SecureStore on phone and tablet; on the web
  page memory plus the httpOnly cookie (`webCookie`), so a reload restores the session with a cookie refresh (offline
  at that moment is "unreachable" with Try again, not signed out). Sessions an older build left in `localStorage`
  are deleted. Refresh is single flight, and so is the first load; `CONFLICT` reloads the stored session (web: tries
  the shared cookie once more, on a refresh and on the reload's restore alike). The web always refreshes by the cookie
  first and uses a token held in memory only if the cookie refresh is `UNAUTHENTICATED` (the browser refused the
  cookie), so a tab never spends a token another tab already rotated through the shared cookie; `UNAUTHENTICATED` signs out; a network failure keeps the session.
- The code screen says "That code didn't match. 2 tries left." from `triesLeft`; at a lockout it disables the boxes
  and counts down "Too many wrong codes. Try again in 7:59." from `retryAfterSeconds`.
- **Delete my account** (screens not built yet; boards with Benson, project files
  `skillrx/design/reviews/delete-account/spec.md`). The app makes one `requestId` (a uuid) when the delete screen
  opens and sends the same one on every retry of the ask. A 200 means every session is ended: the app drops its
  session without calling refresh or sign-out. After any sign-in, `GET /v1/me` with `deletion` not null opens the
  closing screen instead of Today; the chip reads `daysLeft`, the date reads `dueOn`. `ACCOUNT_DELETED` (410) from
  Keep means the day came first: the app drops the session and says so. `ACCOUNT_CLOSING` from checkout cannot be
  reached from the closing screen (it has no way to plans); the app shows the server's message.

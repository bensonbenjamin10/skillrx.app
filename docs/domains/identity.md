# identity

Owns the `identity` Postgres schema: doctors (and the name Rx calls them), refresh tokens and the code-send log.
Spine steps 2–3. Where a doctor stands and what they aim for belong to `path` (`path.md`).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `identity.doctors` | `id` uuid pk, `phone_e164` unique, `display_name`, `credentials`, `terms_version`, `terms_accepted_at`, `created_at` | Created by the first verified sign-in. Terms recorded at every sign-in. |
| `identity.refresh_tokens` | `id`, `doctor_id` → doctors (cascade), `family_id`, `token_hash` unique, `expires_at`, `rotated_at`, `revoked_at`, `created_at` | Only the SHA-256 of a token is stored. One family per sign-in. |
| `identity.code_sends` | `id`, `phone_e164`, `ip`, `channel`, `created_at` | One row per code sent; feeds the send limits. `ip` is the source key (IPv4 address, IPv6 /48). Purged after 30 days. |
| `identity.code_checks` | `id`, `phone_e164`, `ip`, `outcome` (`wrong` until settled, `approved`, `expired`), `created_at` | One row per check of a code; feeds the try limits. Purged after 30 days. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/terms` | none | The current terms version and the URL of its text. The app shows that text and sends the version back on verify. |
| `POST /v1/auth/start` `{phone, channel?}` | none | Sends a code. Returns the channel used and `alternatives` (after WhatsApp: `['sms']`). `CODE_DELAYED` means sending timed out and the code may still arrive. A number that is not a mobile is `VALIDATION_FAILED`. |
| `POST /v1/auth/verify` `{phone, code, termsVersion}` | none | Checks the code; creates the doctor or signs them in; returns a session with `doctor.isNew`. A wrong code is `CODE_INVALID` with `triesLeft`; a lockout is `RATE_LIMITED` with `retryAfterSeconds` (and a `Retry-After` header). With `x-skillrx-client: web` it also sets the refresh cookie. |
| `POST /v1/auth/refresh` `{refreshToken?}` | none | Spends the token and returns a new session in the same family. A retry within 20 s (lost response, or the app racing itself) gets the same next token. `CONFLICT` means that next token is already spent: use the newest one you hold, do not sign out. With no `refreshToken`, spends the web cookie (needs `x-skillrx-client: web` and a listed Origin, else `FORBIDDEN`), sets the next one and leaves the token out of the body. |
| `POST /v1/auth/sign-out` `{refreshToken?, pushToken?}` | none | Revokes the token's family (the body's, else the web cookie's) and, for the web, clears the cookie. Unknown tokens are ignored. With `pushToken` (the install's Expo push token, which the app sends when it has one) messaging deletes that token through the `DeviceSignOut` port (`platform/devices.ts`), so the install stops getting reminders; a failure there is logged (`SIGN_OUT_PUSH_FORGET_FAILED`) and never fails the sign-out. |
| `GET /v1/me` | bearer | The signed-in doctor, with `role` (`doctor` or `admin`), `credentials` and `publicName` (how a trust line they sign names them; null until they have a display name). |
| `PATCH /v1/me` `{displayName}` | bearer | Sets what Rx calls the doctor (onboarding's first question). Trimmed, 1–60 characters. Returns the doctor. |
| `GET /v1/admin/doctors/:id` | admin | One doctor as an admin sees them: `{id, displayName, credentials, publicName}`. No such doctor: `NOT_FOUND`. (The admin connector's credentials preview reads it, ADR-0004.) |
| `PUT /v1/admin/doctors/:id/credentials` `{credentials}` | admin | Sets a doctor's credentials ("MD", one line, 1–60), or clears them with `null`. Returns `{id, displayName, credentials, publicName}`. No such doctor (or a malformed id): `NOT_FOUND`. Logged as `IDENTITY_CREDENTIALS_SET`. |

Other contexts guard routes with `AuthGuard` (any signed-in doctor) or `AdminGuard` (an admin), and read the doctor
with `@CurrentDoctor()`, all from `modules/identity`'s index.

## Public name

Rx's daily reminder (engagement, R1-13) addresses and reaches a doctor through `DirectoryService.contactOf(id)`: their
E.164 phone (for WhatsApp) and the first word of their display name (null before they gave one).

Billing asks `DirectoryService.exists(id)` before it makes an order, captures a payment or opens a plan: false for an
id that is no doctor, which is what a deleted account's id is (`billing.md`, "An account that is gone").

Where Rx names a doctor to others (a note's trust line, `content.md`), it uses `DirectoryService.publicName(id)` from
identity's index, never identity's tables: the display name the doctor chose, then `, ` and the credentials, if any
("A. Rao, MD"); `null` until they have a display name. Credentials are set **only by an admin**, through the admin
route above, so a doctor cannot give themselves a degree on a trust line; a doctor can still change their own display
name (the content context snapshots the public name at sign-off, so a later rename does not rewrite a signed note).
A separate admin route was chosen over an admin-only field on `PATCH /v1/me` because it lets an admin set another
doctor's credentials and keeps `PATCH /v1/me` the same for everyone.

## Account deletion (R1-43, in parts)

A doctor can end their account and its data (both app stores require it). Identity owns the request and the day;
every other context removes its own rows behind one port, `platform/erasure.ts`:

```ts
interface DoctorEraser { readonly context: string; erase(doctorId: string): Promise<number> }
```

- One eraser per context that keeps rows by doctor id, in its repository layer (`repository/eraser.repository.ts`),
  exported from the context's index and bound as the list `DOCTOR_ERASERS` in `app.module.ts`. Each deletes in one
  transaction, returns how many rows it deleted itself (not those the database removes with them), and removes
  nothing when run again or for an id that holds nothing; they run in any order.
- **An eraser waits for the doctor's own writes.** A phone whose access token still has minutes to live can go on
  reading, saving and asking. Billing's eraser takes the meter's per-doctor lock and learning's takes its three
  (reports, asks, saved), so such a write waits for the erasure instead of failing it (a beat landing between the
  deletes would otherwise hold its day in place: PR 72 review, M1). What the write then adds is what the deletion's
  second pass is for.
- **What happens to every table is written down in `services/core/test/erasure.integration.test.ts`**, which names
  each table of the database as erased, kept (with the reason), an admin's own acts, identity's own, or nothing about
  a doctor. A table that is not named there fails the test, and so does a new column in a table that stays, so
  neither can be added without the decision. The test fills every such table for two doctors, erases one, and checks
  that her id is left only in what is kept and that the other doctor lost nothing.

| Context | Erased | Kept, and why |
| --- | --- | --- |
| path | `profiles`, `goal_changes` | nothing |
| learning | places, lesson runs, answers, finished topics, cards, recall sessions with their answers, checks, angles and notes, card reports, what was asked of Rx (with the answers and reports), saved items and labels | nothing |
| billing | reading days with their credits, beats and stops | `entitlements`, `checkouts`, `payment_events`: the record of money taken, for tax and refunds. Pseudonymous: the doctor's id and the gateway's and the stores' own ids (which those companies can tie to the payer), no name, phone or email (`billing.md`) |
| engagement | `reminders` | nothing |
| messaging | `push_devices` | nothing |
| ops | the admin connector's sign-ins, grants (their used refresh tokens go with them) and confirmations; also any admin's preview of a change to this doctor (`set_doctor_credentials`: it holds their name and id) | `mcp_tool_calls`: what an admin did through the connector (the arguments only as a hash) |
| content | no eraser | who edited, signed off and added media, and the audit trail: an admin's acts on the notes. A signer's public name as learners saw it (`reviewer_display`) stays on every note they signed: the privacy text must say so |

**Not built yet (the next part):** the request, "Keep my account", the day, identity's own rows, and the tick that
runs the erasers. Until then nothing calls an eraser.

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

# identity

Owns the `identity` Postgres schema: doctors (and the name Rx calls them), refresh tokens and the code-send log.
Spine steps 2–3. Where a doctor stands and what they aim for belong to `path` (`path.md`).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `identity.doctors` | `id` uuid pk, `phone_e164` unique, `display_name`, `credentials`, `terms_version`, `terms_accepted_at`, `created_at` | Created by the first verified sign-in. Terms recorded at every sign-in. |
| `identity.refresh_tokens` | `id`, `doctor_id` → doctors (cascade), `family_id`, `token_hash` unique, `expires_at`, `rotated_at`, `revoked_at`, `created_at` | Only the SHA-256 of a token is stored. One family per sign-in. |
| `identity.code_sends` | `id`, `phone_e164`, `ip`, `channel`, `created_at` | One row per code sent; feeds the send limits. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/terms` | none | The current terms version and the URL of its text. The app shows that text and sends the version back on verify. |
| `POST /v1/auth/start` `{phone, channel?}` | none | Sends a code. Returns the channel used and `alternatives` (after WhatsApp: `['sms']`). `CODE_DELAYED` means sending timed out and the code may still arrive. |
| `POST /v1/auth/verify` `{phone, code, termsVersion}` | none | Checks the code; creates the doctor or signs them in; returns a session with `doctor.isNew`. |
| `POST /v1/auth/refresh` `{refreshToken}` | none | Spends the token and returns a new session in the same family. A retry within 20 s (lost response, or the app racing itself) gets the same next token. `CONFLICT` means that next token is already spent: use the newest one you hold, do not sign out. |
| `POST /v1/auth/sign-out` `{refreshToken}` | none | Revokes the token's family. Unknown tokens are ignored. |
| `GET /v1/me` | bearer | The signed-in doctor, with `role` (`doctor` or `admin`), `credentials` and `publicName` (how a trust line they sign names them; null until they have a display name). |
| `PATCH /v1/me` `{displayName}` | bearer | Sets what Rx calls the doctor (onboarding's first question). Trimmed, 1–60 characters. Returns the doctor. |
| `GET /v1/admin/doctors/:id` | admin | One doctor as an admin sees them: `{id, displayName, credentials, publicName}`. No such doctor: `NOT_FOUND`. (The admin connector's credentials preview reads it, ADR-0004.) |
| `PUT /v1/admin/doctors/:id/credentials` `{credentials}` | admin | Sets a doctor's credentials ("MD", one line, 1–60), or clears them with `null`. Returns `{id, displayName, credentials, publicName}`. No such doctor (or a malformed id): `NOT_FOUND`. Logged as `IDENTITY_CREDENTIALS_SET`. |

Other contexts guard routes with `AuthGuard` (any signed-in doctor) or `AdminGuard` (an admin), and read the doctor
with `@CurrentDoctor()`, all from `modules/identity`'s index.

## Public name

Where Rx names a doctor to others (a note's trust line, `content.md`), it uses `DirectoryService.publicName(id)` from
identity's index, never identity's tables: the display name the doctor chose, then `, ` and the credentials, if any
("A. Rao, MD"); `null` until they have a display name. Credentials are set **only by an admin**, through the admin
route above, so a doctor cannot give themselves a degree on a trust line; a doctor can still change their own display
name (the content context snapshots the public name at sign-off, so a later rename does not rewrite a signed note).
A separate admin route was chosen over an admin-only field on `PATCH /v1/me` because it lets an admin set another
doctor's credentials and keeps `PATCH /v1/me` the same for everyone.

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
- Send limits: 3 per phone per 10 minutes, 10 per phone per day, 30 per IP per hour (IPv6 counted by /64; IPv4 is
  generous because carriers share addresses; watch `RATE_LIMITED` refusals at launch). A send is reserved under
  advisory locks on the phone and the IP (2 s lock timeout, so a burst cannot park the pool) before the vendor is called, so parallel requests cannot pass one count. A send that certainly failed is un-counted; one
  that timed out stays counted, since it may arrive. Twilio Verify adds its own limits.
- Known gap (R0-010): someone who knows a doctor's number can spend that number's limits and a code's 5 tries.
- A wrong code is `CODE_INVALID` (try again). An expired code, or one tried 5 times, is `CODE_EXPIRED` (ask for a new
  one).
- `termsVersion` must equal the server's `TERMS_VERSION`, or verify returns `TERMS_OUTDATED` (409) before the code is
  checked. An installed app then fetches `GET /v1/terms`, shows them, and retries.
- Access token: HS256 JWT, 15 minutes, signed with `JWT_SECRET`. Refresh token: 256 random bits, 30 days, one use.
- A refresh token's successor is derived from it with an HMAC under the server key, so a retry can be answered with
  the same successor while that one is unspent and its family live.
- Rotation (spend the old token, insert the next) and revocation each run in one transaction holding an advisory lock
  on the family, so a revocation can never miss a token issued beside it. Of two concurrent refreshes exactly one
  spends the token; the other gets the same successor. A spent token used again after 20 seconds is treated as stolen and its whole family
  is revoked.
- Sign-out and revocation end refresh at once; an access token already issued keeps working until it expires (at most
  15 minutes).
- The dev sender (no Twilio keys) accepts one configured code. `APP_ENV` is required with no default; production
  refuses the dev sender, `NODE_ENV=production` cannot run as `local`, and staging must set its own
  `DEV_VERIFICATION_CODE`. The dev sender keeps pending codes in memory, so staging on it runs one replica.

## Clients

- The learner app signs in at `/sign-in` (number) and `/sign-in/code` (code). India only in release 1: the app
  turns what was typed into E.164 with `indianMobileToE164` from `@skillrx/contracts` before sending.
- The code screen checks itself once six digits are in. It offers a resend only after `resendAfterSeconds`, and the
  channels in `alternatives` as "Get it by SMS instead". `CODE_DELAYED` still opens the code screen.
- On `TERMS_OUTDATED` the app refetches `GET /v1/terms`, shows the change and its link, and retries only when the
  doctor taps "Accept and continue". It never accepts newer terms on the doctor's behalf.
- One `SessionManager` per app (`@skillrx/api-client`) holds the session: SecureStore on phone and tablet,
  `localStorage` on web until R0-010 moves the web refresh token to an httpOnly cookie. Refresh is single flight;
  `CONFLICT` reloads the stored session; `UNAUTHENTICATED` signs out; a network failure keeps the session.

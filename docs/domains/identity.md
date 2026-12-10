# identity

Owns the `identity` Postgres schema: doctors, refresh tokens and the code-send log. Spine step 2.

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `identity.doctors` | `id` uuid pk, `phone_e164` unique, `display_name`, `terms_version`, `terms_accepted_at`, `created_at` | Created by the first verified sign-in. Terms recorded at every sign-in. |
| `identity.refresh_tokens` | `id`, `doctor_id` → doctors (cascade), `family_id`, `token_hash` unique, `expires_at`, `rotated_at`, `revoked_at`, `created_at` | Only the SHA-256 of a token is stored. One family per sign-in. |
| `identity.code_sends` | `id`, `phone_e164`, `ip`, `channel`, `created_at` | One row per code sent; feeds the send limits. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `GET /v1/terms` | none | The current terms version. The app shows those terms and sends the version back on verify. |
| `POST /v1/auth/start` `{phone, channel?}` | none | Sends a code. WhatsApp by default. Returns the channel used and `alternatives` (after WhatsApp: `['sms']`). |
| `POST /v1/auth/verify` `{phone, code, termsVersion}` | none | Checks the code; creates the doctor or signs them in; returns a session with `doctor.isNew`. |
| `POST /v1/auth/refresh` `{refreshToken}` | none | Spends the token and returns a new session in the same family. `CONFLICT` means another request just refreshed: retry with the newest token, do not sign out. |
| `POST /v1/auth/sign-out` `{refreshToken}` | none | Revokes the token's family. Unknown tokens are ignored. |
| `GET /v1/me` | bearer | The signed-in doctor. |

Other contexts guard routes with `AuthGuard` and read the doctor with `@CurrentDoctor()`, both from `modules/identity`.

## Invariants

- The code is made, sent and checked by the vendor behind `VerificationPort`. The API never sees or stores it.
- WhatsApp reports success even to a number with no WhatsApp, so a resend within 10 minutes of a WhatsApp send goes by
  SMS on its own, and the app always offers "Send by SMS". When WhatsApp is not set up on the Verify service at all,
  the same request falls back to SMS at once.
- Send limits: 3 per phone per 10 minutes, 10 per phone per day, 30 per IP per hour (IPv6 counted by /64; IPv4 is
  generous because carriers share addresses). A send is reserved under advisory locks on the phone and the IP before
  the vendor is called, so parallel requests cannot pass one count. A send that certainly failed is un-counted; one
  that timed out stays counted, since it may arrive. Twilio Verify adds its own limits.
- Known gap (R0-010): someone who knows a doctor's number can spend that number's limits and a code's 5 tries.
- A wrong code is `CODE_INVALID` (try again). An expired code, or one tried 5 times, is `CODE_EXPIRED` (ask for a new
  one).
- `termsVersion` must equal the server's `TERMS_VERSION`, or verify returns `TERMS_OUTDATED` (409) before the code is
  checked. An installed app then fetches `GET /v1/terms`, shows them, and retries.
- Access token: HS256 JWT, 15 minutes, signed with `JWT_SECRET`. Refresh token: 256 random bits, 30 days, one use.
- Rotation (spend the old token, insert the next) and revocation each run in one transaction holding an advisory lock
  on the family, so a revocation can never miss a token issued beside it. Of two concurrent refreshes exactly one
  wins; the other gets `CONFLICT`. A spent token used again after 20 seconds is treated as stolen and its whole family
  is revoked.
- Sign-out and revocation end refresh at once; an access token already issued keeps working until it expires (at most
  15 minutes).
- The dev sender (no Twilio keys) accepts one configured code. `APP_ENV` is required with no default; production
  refuses the dev sender, `NODE_ENV=production` cannot run as `local`, and staging must set its own
  `DEV_VERIFICATION_CODE`. The dev sender keeps pending codes in memory, so staging on it runs one replica.

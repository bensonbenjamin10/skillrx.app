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
| `POST /v1/auth/start` `{phone, channel?}` | none | Sends a code. WhatsApp by default; when WhatsApp cannot reach the number, SMS, and the response names the channel used. |
| `POST /v1/auth/verify` `{phone, code, termsVersion}` | none | Checks the code; creates the doctor or signs them in; returns a session with `doctor.isNew`. |
| `POST /v1/auth/refresh` `{refreshToken}` | none | Spends the token and returns a new session in the same family. |
| `POST /v1/auth/sign-out` `{refreshToken}` | none | Revokes the token's family. Unknown tokens are ignored. |
| `GET /v1/me` | bearer | The signed-in doctor. |

Other contexts guard routes with `AuthGuard` and read the doctor with `@CurrentDoctor()`, both from `modules/identity`.

## Invariants

- The code is made, sent and checked by the vendor behind `VerificationPort`. The API never sees or stores it.
- Send limits (server side, before the vendor is called): 3 per phone per 10 minutes, 10 per phone per day, 20 per IP
  per hour. Twilio Verify adds its own. A failed send is not counted.
- A wrong code is `CODE_INVALID` (try again). An expired code, or one tried 5 times, is `CODE_EXPIRED` (ask for a new
  one).
- `termsVersion` must equal `TERMS_VERSION` in `@skillrx/contracts`. Bump it when the terms change.
- Access token: HS256 JWT, 15 minutes, signed with `JWT_SECRET`. Refresh token: 256 random bits, 30 days, one use.
- Spending a refresh token is one conditional UPDATE, so of two concurrent refreshes exactly one wins. A spent token
  used again within 20 seconds is refused (an app racing itself). Used again later, it is treated as stolen and its
  whole family is revoked.
- The dev sender (no Twilio keys) accepts one configured code. Env validation refuses it in production and requires
  staging to set its own `DEV_VERIFICATION_CODE`.

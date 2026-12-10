# identity

Owns the `identity` Postgres schema: doctors, phones, sessions, devices, profile and segment.

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `identity.doctors` | `id` uuid pk, `phone_e164` text unique not null, `display_name` text, `created_at` timestamptz | Created by phone sign-up (spine step 2). Scaffolding until R0-005 adds sign-up, sessions and refresh tokens. |

## Planned (R0-005)

Phone sign-up and sign-in through `VerificationPort` (Twilio Verify, WhatsApp with SMS fallback); JWT access plus
rotating refresh; terms consent recorded with its version.

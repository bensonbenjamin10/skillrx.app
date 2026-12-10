# messaging

Owns the `messaging` Postgres schema: where a message to a doctor can be delivered. From R1-05 that is the doctor's
push devices; WhatsApp and email sending come later. Spine step 9 (the reminder after the first win). Messaging
delivers; it does not decide what to send or when (`engagement` will, reading path's reminder time).

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `messaging.push_devices` | `id` uuid pk, `doctor_id`, `platform` (`ios` · `android`), `token` unique, `created_at`, `last_seen_at` | One row per push token. `doctor_id` is identity's id, no foreign key. Migration `0010`, generated. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `POST /v1/messaging/devices` `{platform, token}` | bearer | Registers the device's Expo push token (8–512 characters) for the signed-in doctor (200, `{ device: { id, platform, registeredAt, lastSeenAt } }`). Logged as `MESSAGING_PUSH_DEVICE_REGISTERED`. |

## Invariants

- **A token belongs to the last doctor who registered it.** Registration is an insert on conflict (token) that moves
  the row to this doctor and platform and refreshes `last_seen_at`, so a shared phone signed into by a second doctor
  stops receiving the first doctor's reminders, and a retry is harmless.
- The token is never sent back on the wire.
- **No vendor SDK here yet.** Nothing sends: the Expo push adapter behind a `PushPort` arrives with reminder sending.

## Clients

The learner app asks for notification permission only after the doctor picks a reminder time on First win
(`apps/learner/src/push/`, a client port: `expo-notifications` on iOS and Android, the browser's Notification API on
the web). On a native device that allows it, the app reads the Expo push token and posts it here. The web asks
permission (so the doctor sees the right state) but registers no token: web push needs a service worker and a VAPID
key, a follow-up. A refusal shows the notifications-off state with the WhatsApp alternative.

## Not here yet

Sending the daily reminder (a scheduled job at the doctor's `reminder_time` in their `timezone`), WhatsApp reminders
(the doctor's `reminder_whatsapp` choice is stored by path), web push, unregistering a token on sign-out, and pruning
tokens Expo reports as dead.

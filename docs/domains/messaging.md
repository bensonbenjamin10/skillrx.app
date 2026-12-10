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
| `POST /v1/messaging/devices` `{platform, token}` | bearer | Registers the device's Expo push token (`ExponentPushToken[…]` or `ExpoPushToken[…]`, letters, digits, `_` and `-` inside; anything else is `VALIDATION_FAILED`) for the signed-in doctor (200, `{ device: { id, platform, registeredAt, lastSeenAt } }`). Logged as `MESSAGING_PUSH_DEVICE_REGISTERED`. |

## Invariants

- **A token belongs to the last doctor who registered it.** Registration is an insert on conflict (token) that moves
  the row to this doctor and platform and refreshes `last_seen_at`, so a shared phone signed into by a second doctor
  stops receiving the first doctor's reminders, and a retry is harmless.
- The token is never sent back on the wire.
- **No vendor SDK here yet.** Nothing sends: the Expo push adapter behind a `PushPort` arrives with reminder sending.

## Clients

The learner app asks for notification permission only when the doctor chooses app notifications for their reminder
(First win, or Me → Reminder; `apps/learner/src/push/`, a client port over `expo-notifications` on iOS and Android).
On a device that allows it, the app reads the Expo push token and posts it here. On **every signed-in start**
(`usePushRegistration`, mounted in the root layout) it registers the current token again if notifications are already
allowed, so a changed token or a registration that failed offline is caught up; it never prompts there. The web
offers no push and never shows the browser prompt (web push needs a service worker and a VAPID key, a follow-up):
it says reminders come by WhatsApp. A refusal shows the notifications-off state with the WhatsApp alternative.

**Owner action: an EAS project id is required for native push.** The Expo push service addresses the app by its EAS
project: `extra.eas.projectId` in `apps/learner/app.json` (written by `eas init`), or `EXPO_PUBLIC_EAS_PROJECT_ID` in
the build's environment. Without one the app registers no token, logs `PUSH_NO_PROJECT_ID` once, and carries on.

## Not here yet

Sending the daily reminder (a scheduled job at the doctor's `reminder_time` in their `timezone`), WhatsApp reminders
(the doctor's `reminder_whatsapp` choice is stored by path), web push, unregistering a token on sign-out, and pruning
tokens Expo reports as dead.

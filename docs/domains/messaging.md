# messaging

Owns the `messaging` Postgres schema: where a message to a doctor can be delivered, and delivery itself. From R1-05
the doctor's push devices; from R1-13 sending the daily reminder by push (Expo) and WhatsApp (Twilio). Email comes
later. Spine step 9 (the reminder after the first win). Messaging delivers; it does not decide what to send or when:
`engagement` does (`docs/domains/engagement.md`), reading path's reminder time and Today.

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `messaging.push_devices` | `id` uuid pk, `doctor_id`, `platform` (`ios` · `android`), `token` unique, `created_at`, `last_seen_at` | One row per push token. `doctor_id` is identity's id, no foreign key. Migration `0010`, generated. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `POST /v1/messaging/devices` `{platform, token}` | bearer | Registers the device's Expo push token (`ExponentPushToken[…]` or `ExpoPushToken[…]`, letters, digits, `_` and `-` inside; anything else is `VALIDATION_FAILED`) for the signed-in doctor (200, `{ device: { id, platform, registeredAt, lastSeenAt } }`). Logged as `MESSAGING_PUSH_DEVICE_REGISTERED`. |
| `POST /v1/auth/sign-out` `{…, pushToken?}` | (identity) | Identity's route; with `pushToken` the install's token is deleted if it is registered to the doctor whose refresh token was sent (`MESSAGING_PUSH_DEVICE_SIGNED_OUT`), through the `DeviceSignOut` port (`platform/devices.ts`, bound at the composition root to `PushDevicesService`), so identity never imports messaging. |

## Invariants

- **Account deletion.** `MessagingEraser` (`platform/erasure.ts`) deletes the doctor's `push_devices` rows; messaging
  keeps nothing (`identity.md`, "Account deletion").

- **A token belongs to the last doctor who registered it.** Registration is an insert on conflict (token) that moves
  the row to this doctor and platform and refreshes `last_seen_at`, so a shared phone signed into by a second doctor
  stops receiving the first doctor's reminders, and a retry is harmless.
- The token is never sent back on the wire.
- **Vendors only behind ports.** `PushPort` (adapter `adapters/expo`, Expo's HTTP API by fetch, no SDK) and
  `WhatsAppPort` (adapter `adapters/twilio/twilio-whatsapp.adapter.ts`, Twilio's Messages API by fetch, no SDK) are
  ours (`service/channels.ts`), chosen at the composition root (`adapters/messaging.provider.ts`).
- **A dead token is deleted.** A ticket `DeviceNotRegistered` (the app was uninstalled, or the token rotated) deletes
  that token at once (`MESSAGING_PUSH_TOKEN_REMOVED`). Other failures keep it.
- **Signing out stops an install's reminders.** The app sends its push token with sign-out (it reads it without asking,
  waiting at most 3 s); the token is deleted only while it is registered to the doctor the sign-out's refresh token
  belongs to (also when that session had already ended), so nobody can unregister another doctor's device. A sign-out
  the server never got (offline) is kept on the device (`session/owedSignOut.ts`) and sent again on the next start
  until the server answers. Not done: refusing a push registration from a session that was signed out meanwhile. The
  access token carries no session id, so it would take a session claim and a lookup per call; an access token lives
  15 minutes and the app forgets it at sign-out, so the gap is small.

## Delivery (R1-13)

`ReminderDeliveryService` (exported) is what engagement calls:

- `push(items)`: every device of each doctor, all in one `PushPort.send` (the Expo adapter cuts it into requests of at
  most 100 messages, Expo's limit). Each message: `title`, `body`, `data: { url: '/today', m: <message id> }` (R1-211: engagement's message id, which the app sends back when the tap opens it; a tap opens Today in the
  app), `sound: 'default'`, `priority: 'high'`. A doctor's outcome is `SENT` when any device's ticket is ok, else
  `NO_DEVICE` / the failure.
- `whatsapp(phone, variables)`: the approved reminder template, or `WHATSAPP_NOT_CONFIGURED` when the adapter is not set.

Outcome codes (`domain/delivery.ts`): `SENT`, `NO_DEVICE`, `DEVICE_NOT_REGISTERED`, `PUSH_RATE_LIMITED`, `PUSH_REFUSED`,
`PUSH_UNAVAILABLE`, `WHATSAPP_NOT_CONFIGURED`, `WHATSAPP_INVALID_NUMBER` (Twilio 21211, 21614, 63024),
`WHATSAPP_OPTED_OUT` (21610 STOP; 63049 and 63050, Meta withholding a message it treats as marketing),
`WHATSAPP_RATE_LIMITED` (20429, 63018, 14107, 63038, any 429), `WHATSAPP_REFUSED` (other 4xx: credentials, sender,
template or variables, including 63030, a parameter the channel does not support), `WHATSAPP_UNAVAILABLE` (5xx, timeout,
unreachable). `SENT` means the provider accepted it: Expo receipts and Twilio status callbacks (where a number with no
WhatsApp shows up, 63003) are not read in release 1.

### Configuration

| Key | Use |
| --- | --- |
| `EXPO_ACCESS_TOKEN` | Only if the Expo project turns on enhanced push security. Expo push otherwise needs no key. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | The Twilio account (shared with Verify sign-in). |
| `TWILIO_WHATSAPP_FROM` | The WhatsApp sender: `whatsapp:+<number>`, `+<number>`, or a Messaging Service SID (`MG…`). |
| `TWILIO_REMINDER_CONTENT_SID` | The approved template's Content SID (`HX…`). |

WhatsApp is on only when all four Twilio values are set (placeholders `REPLACE_ME…` count as unset). Otherwise boot
continues, `WHATSAPP_NOT_CONFIGURED` is logged once at boot (when reminders are on), and each WhatsApp reminder is
skipped with that code.

### Owner action: the WhatsApp reminder template

WhatsApp only lets a business start a conversation with a template Meta approved. Benson creates it in the Twilio
console (Messaging → Content Template Builder), submits it for WhatsApp approval, then sets its `HX…` SID as
`TWILIO_REMINDER_CONTENT_SID` and the approved sender as `TWILIO_WHATSAPP_FROM`:

- **Name:** `skillrx_daily_reminder` · **Language:** English · **Category:** Utility (the doctor asked for this reminder
  at a time they chose) · **Type:** `twilio/text`
- **Benson to confirm it stays Utility.** Meta may re-categorise an approved template to Marketing on its own review;
  marketing messages are then withheld from many recipients (they show as `WHATSAPP_OPTED_OUT`, Twilio 63049/63050)
  and priced higher. Check the category in the Twilio console after approval and after any edit.
- **Body:** `Hi {{1}}, your SkillRx plan for today: {{2}}. Open it here: {{3}}`, then a new line `Reply STOP to stop these reminders.` (fixed text, no variable; the lean nudge plan of
  17 Dec 2026 makes STOP stop the WhatsApp reminder, R1-212)
- **Sample values** (Meta needs them to review): `{{1}}` = `Dr Asha`, `{{2}}` = `6 cards (2 min) and Infective
  endocarditis · 18 min`, `{{3}}` = `https://skillrx.app/today`
- The server sends `{"1": "Dr <first name>" or "Doctor", "2": the day's work, "3": "<LEARNER_WEB_URL>/today?m=<message id>"}` (the id since R1-211)
  (`modules/engagement/domain/message.ts`). If Meta asks for a fixed link, make `{{3}}` a URL button instead and tell
  the dev seat: the variables change with it.

## Clients

The learner app asks for notification permission only when the doctor chooses app notifications for their reminder
(First win, or Me → Reminder; `apps/learner/src/push/`, a client port over `expo-notifications` on iOS and Android).
On a device that allows it, the app reads the Expo push token and posts it here. On **every signed-in start**
(`usePushRegistration`, mounted in the root layout) it registers the current token again if notifications are already
allowed, so a changed token or a registration that failed offline is caught up; it never prompts there. The web
offers no push and never shows the browser prompt (web push needs a service worker and a VAPID key, a follow-up):
it says reminders come by WhatsApp. A refusal shows the notifications-off state with the WhatsApp alternative.

A tapped reminder opens the route in its `data.url` (Today) once the doctor is signed in (`usePushOpen`, root layout;
only app routes, each notification once, including the tap that launched the app). The handled tap is cleared from the
platform (`clearLastNotificationResponse`) so it is never replayed, and the app navigates (`router.navigate`) rather
than pushes, so a doctor already on Today does not get a second Today stacked on it.

**Owner action: an EAS project id is required for native push.** The Expo push service addresses the app by its EAS
project: `extra.eas.projectId` in `apps/learner/app.json` (written by `eas init`), or `EXPO_PUBLIC_EAS_PROJECT_ID` in
the build's environment. Without one the app registers no token, logs `PUSH_NO_PROJECT_ID` once, and carries on.

## Not here yet

Web push; the WhatsApp link opening the app for a doctor on a phone with it installed (for now it opens the
learner web's Today: a universal link / app link for `<LEARNER_WEB_URL>/today` is a follow-up); reading Expo push receipts (a token that dies after the ticket is caught on the next day's send) and Twilio
status callbacks; WhatsApp replies (recall by WhatsApp: `RecallService` already takes a `whatsapp` channel); email.

# messaging

Owns the `messaging` Postgres schema: where a message to a doctor can be delivered, and delivery itself. From R1-05
the doctor's push devices; from R1-13 sending the daily reminder by push (Expo) and WhatsApp (Twilio). Email comes
later. Spine step 9 (the reminder after the first win). Messaging delivers; it does not decide what to send or when:
`engagement` does (`docs/domains/engagement.md`), reading path's reminder time and Today.

## Tables

| Table | Columns | Notes |
| --- | --- | --- |
| `messaging.push_devices` | `id` uuid pk, `doctor_id`, `platform` (`ios` · `android`), `token` unique, `created_at`, `last_seen_at` | One row per push token. `doctor_id` is identity's id, no foreign key. Migration `0010`, generated. |
| `messaging.deliveries` | `id` uuid pk, `channel` (`push` · `whatsapp`), `provider_id` (Expo ticket id or Twilio SID; unique per channel), `ref` (the caller's message id), `doctor_id`, `token` (push only), `sent_at`, `status` (`accepted` until settled, then `DELIVERED` or a typed failure, `NO_RECEIPT`), `final_at`, `reported_at` | One row per message a provider took (R1-211 part 2). Every row is deleted 30 days after it was sent. `doctor_id` is null only for a WhatsApp status that came before its message was recorded (filled in when it is). Partial index `deliveries_waiting_idx` holds only the rows still `accepted`. Migration `0062`, generated. |

## Endpoints

| Route | Auth | Does |
| --- | --- | --- |
| `POST /v1/messaging/devices` `{platform, token}` | bearer | Registers the device's Expo push token (`ExponentPushToken[…]` or `ExpoPushToken[…]`, letters, digits, `_` and `-` inside; anything else is `VALIDATION_FAILED`) for the signed-in doctor (200, `{ device: { id, platform, registeredAt, lastSeenAt } }`). Logged as `MESSAGING_PUSH_DEVICE_REGISTERED`. |
| `POST /v1/messaging/whatsapp/status` (form fields) | Twilio's signature | Twilio's delivery status for one WhatsApp message. Believed only when `X-Twilio-Signature` matches the configured callback address (`<PUBLIC_API_URL>/v1/messaging/whatsapp/status`) and the account; otherwise 401 `UNAUTHENTICATED`. Body at most 16 KiB. `delivered`/`read` settle it `DELIVERED`; `failed`/`undelivered` settle a typed failure; `queued`/`sent` change nothing. A final status for a message not recorded yet is kept and joined to it when it is (`MESSAGING_STATUS_EARLY`). 204. |
| `POST /v1/messaging/whatsapp/inbound` (form fields) | Twilio's signature | A message a doctor sent to our WhatsApp sender (R1-212). Believed only when `X-Twilio-Signature` matches `<PUBLIC_API_URL>/v1/messaging/whatsapp/inbound` and the account, and `From` is an E.164 number; otherwise 401 `UNAUTHENTICATED`. Body at most 16 KiB. One word, any case (or Twilio's `OptOutType` when its opt-out management matched one, or WhatsApp's "Stop promotions" button): STOP, STOPALL, UNSUBSCRIBE, CANCEL, END, QUIT stop her WhatsApp reminder; START, UNSTOP bring it back, through the `WhatsAppReplies` port (`platform/whatsapp-replies.ts`, bound at the composition root to engagement), so messaging never imports engagement. Anything else, or a sender that is not an E.164 number, is answered 204 and ignored (`MESSAGING_INBOUND_IGNORED`). |
| `POST /v1/auth/sign-out` `{…, pushToken?}` | (identity) | Identity's route; with `pushToken` the install's token is deleted if it is registered to the doctor whose refresh token was sent (`MESSAGING_PUSH_DEVICE_SIGNED_OUT`), through the `DeviceSignOut` port (`platform/devices.ts`, bound at the composition root to `PushDevicesService`), so identity never imports messaging. |

## Invariants

- **Account deletion.** `MessagingEraser` (`platform/erasure.ts`) deletes the doctor's `push_devices` and `deliveries`
  rows; messaging keeps nothing (`identity.md`, "Account deletion").
- **A settled delivery stays settled.** Only an `accepted` row is settled, so a late `read` after `delivered`, a
  replayed callback or a receipt read twice changes nothing.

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
- `whatsapp({doctorId, phone, variables, ref})`: the approved reminder template, or `WHATSAPP_NOT_CONFIGURED` when the
  adapter is not set.
- Every message a provider took is recorded in `deliveries` with its ticket id or SID and `ref` (a failure to record
  is logged, `MESSAGING_DELIVERY_RECORD_FAILED`; the message still went).

Outcome codes (`domain/delivery.ts`): `SENT`, `NO_DEVICE`, `DEVICE_NOT_REGISTERED`, `PUSH_RATE_LIMITED`, `PUSH_REFUSED`,
`PUSH_UNAVAILABLE`, `WHATSAPP_NOT_CONFIGURED`, `WHATSAPP_INVALID_NUMBER` (Twilio 21211, 21614, 63024),
`WHATSAPP_OPTED_OUT` (21610: she replied STOP and Twilio holds it until START; engagement marks it as her STOP),
`WHATSAPP_HELD_BY_META` (63049 and 63050, Meta withholding a message it treats as marketing; not her STOP),
`WHATSAPP_RATE_LIMITED` (20429, 63018, 14107, 63038, any 429), `WHATSAPP_REFUSED` (other 4xx: credentials, sender,
template or variables, including 63030, a parameter the channel does not support), `WHATSAPP_UNAVAILABLE` (5xx, timeout,
unreachable). `SENT` means the provider accepted it; what became of it after is the receipt (below).

## Receipts (R1-211 part 2)

`DeliveryReceiptsService` (exported):

- `sweep(now)`, at most every 5 minutes (engagement's tick asks every minute, so it runs only while the reminders tick
  runs, `REMINDERS_ENABLED`): asks Expo (`PushPort.receipts`, `POST https://exp.host/--/api/v2/push/getReceipts`, at most
  1000 ids a request) for tickets sent 15 minutes to 24 hours ago, up to 3 pages of 3,000, each page after the last (so
  tickets Expo keeps leaving out cannot hold back newer ones). `ok` settles `DELIVERED` (Expo handed it to Apple or
  Google; not proof the phone showed it); an error settles its typed failure, and `DeviceNotRegistered` deletes that
  token unless the app registered it again after the message went (`last_seen_at`). A push ticket still open after 24
  hours (Expo keeps receipts that long), and a WhatsApp message with no final status after 3 days, settle `NO_RECEIPT`.
  Rows sent over 30 days ago are deleted, at most 50,000 a sweep (`MESSAGING_RECEIPTS_READ` counts it all).
- `whatsappStatus(fields, signature)`: the webhook above. Twilio is asked for it per message (`StatusCallback`) only when
  `PUBLIC_API_URL` is set. Twilio failure codes: 63003, 30005, 30006 and the send-time invalid-number codes are
  `WHATSAPP_INVALID_NUMBER`; 21610 `WHATSAPP_OPTED_OUT`; 63049, 63050 `WHATSAPP_HELD_BY_META`; the rate codes `WHATSAPP_RATE_LIMITED`; 30003,
  30008 `WHATSAPP_UNAVAILABLE`; anything else `WHATSAPP_REFUSED`.
- `settled(limit)` and `markReported(ids)`: settled rows with a `ref`, handed back to the caller at least once (a
  hand-back whose `markReported` fails comes again, so the caller's stamp must be idempotent; engagement's is).
  Engagement stamps them on its message row (`engagement.md`, "Nudges").
- Twilio signs with its primary auth token: when the token is rotated, statuses are refused (401) until
  `TWILIO_AUTH_TOKEN` is changed too, and those statuses are lost (Twilio does not retry them).

### Configuration

| Key | Use |
| --- | --- |
| `EXPO_ACCESS_TOKEN` | Only if the Expo project turns on enhanced push security. Expo push otherwise needs no key. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | The Twilio account (shared with Verify sign-in). |
| `TWILIO_WHATSAPP_FROM` | The WhatsApp sender: `whatsapp:+<number>`, `+<number>`, or a Messaging Service SID (`MG…`). |
| `TWILIO_REMINDER_CONTENT_SID` | The approved template's Content SID (`HX…`). |

The status callback and the inbound address are built from `PUBLIC_API_URL`; set the Twilio sender's incoming-message
webhook to `<PUBLIC_API_URL>/v1/messaging/whatsapp/inbound` (POST) so STOP and START reach us.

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
  marketing messages are then withheld from many recipients (they show as `WHATSAPP_HELD_BY_META`, Twilio 63049/63050)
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
(First win, or Me → Notifications; `apps/learner/src/push/`, a client port over `expo-notifications` on iOS and Android).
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
learner web's Today: a universal link / app link for `<LEARNER_WEB_URL>/today` is a follow-up); WhatsApp replies (recall by WhatsApp: `RecallService` already takes a `whatsapp` channel); email.

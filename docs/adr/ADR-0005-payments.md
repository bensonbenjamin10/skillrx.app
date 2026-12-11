# ADR-0005 — Web checkout is Razorpay one-time orders; store purchases arrive by RevenueCat's webhook

- **Status:** Accepted (Benson's product decisions for R1-09, 11 Dec 2026: Razorpay for web checkout, RevenueCat for the
  iOS and Android store purchase, ₹499 a month and ₹3,999 a year as configurable placeholders; claude, architecture)
- **Date:** 2026-12-11
- **Deciders:** Benson (product owner); claude (architecture)
- **Refines:** ADR-0001 §8 (`StorePort`) and its consequence "web checkout is a later decision" (D-20)

## Context

Spine step 13 is "subscribe; access opens without a restart". ADR-0001 put store subscriptions behind a `StorePort`
(RevenueCat) and left web checkout open. Most doctors in India pay by UPI. The server is the only authority on
entitlements (CLAUDE.md §3 rule 7): nothing may be granted on the app's word. Razorpay offers two shapes for a
recurring plan: one-time **Orders** (any method, UPI included, no mandate) and **Subscriptions** (a plan object in the
dashboard, card or UPI AutoPay mandates, which need the doctor to approve a mandate and are not offered by every bank
or UPI app).

## Decision

1. **Web checkout is one Razorpay order per period.** `POST /v1/billing/checkout {planId}` creates an order for the
   plan's configured price (the app never names an amount); Razorpay's checkout script, loaded from the URL the server
   sends, takes the payment with the server's public key id; nothing is prefilled. The plan is granted on the **first
   signed proof of payment**, once: the checkout's result (`HMAC-SHA256(key secret, order_id|payment_id)`, checked by
   `POST /v1/billing/checkout/verify`), Razorpay's webhook (`HMAC-SHA256(webhook secret, raw body)`, idempotent by
   `X-Razorpay-Event-Id`), or the order's payments read back from Razorpay (`GET /v1/billing/checkout/:orderId`, which
   also reports a UPI payment still in progress as `pending`). A web plan does not renew itself: paying again before the
   end extends it from its end. Orders win over Subscriptions for release 1 because they work with every UPI app and
   card with no mandate step, need no dashboard plan objects, and keep refunds and failures per payment. UPI AutoPay can
   come later as a new adapter behind the same port if renewals by hand cost too many doctors.
2. **Store purchases** (App Store, Google Play) go through RevenueCat, with the app's RevenueCat user id set to our
   doctor id. The server learns of them only from RevenueCat's webhook (Authorization header = a shared secret), mapped
   in the adapter to our events: purchase, renewal, product change and uncancellation open the plan to the store's
   period end (never shortening it); a cancellation keeps it open to the period end without renewal; an expiration, or
   a cancellation by the store's customer support (a refund), ends it now; a billing issue changes nothing (the store's
   grace period is its period end). Events are applied once by id and never older than the last applied.
3. **Ports** (billing's, `service/payments.ts`): `PaymentsPort` (create order, verify the checkout's signature, parse a
   signed webhook, read an order's state) and `StoreEntitlementsPort` (parse an authenticated store webhook). Adapters:
   `adapters/razorpay` (REST over fetch, no SDK), `adapters/revenuecat`, and `adapters/dev` (a local-only gateway that
   speaks Razorpay's protocol with a dev secret, for development and the integration tests). The composition root picks
   Razorpay only when its key id and secret are set (placeholders count as unset), the dev gateway only with
   `DEV_CHECKOUT=true` and `APP_ENV=local`, and otherwise none: `checkoutAvailable` is false and checkout answers
   `CHECKOUT_UNAVAILABLE`, honestly.
4. **Entitlements** are one row per purchase (`source`, `external_ref`: the web order or the store's original
   transaction). A plan is open while its status is `active` or `cancelled` and its period has not ended. A refund or a
   chargeback (`refund.*`, `payment.dispute.created|lost`) ends the web plan it paid for, now. (Narrowed by addendum
   round 1, §2: only `refund.processed` in full of the paying payment, and `payment.dispute.lost`.)

## Consequences

- No vendor SDK or host outside `services/core/src/adapters/<vendor>` (`check:vendors` now also lists
  `api.razorpay.com` and `checkout.razorpay.com`); the learner app holds no Razorpay URL: its web adapter loads the
  script the server names.
- Native purchase needs RevenueCat's native SDK (`react-native-purchases`), which `check:vendors` keeps out of the app
  and which needs a dev build: until a follow-up adds it behind the app's checkout port (with a rule change by ADR), the
  native plans say "Checkout opens soon", and a plan bought on the web opens the app on every device.
- Owner actions: Razorpay keys and webhook (with the webhook secret, events `payment.captured`, `payment.failed`,
  `order.paid`, `refund.processed`, `payment.dispute.lost`; `refund.created`, `payment.dispute.created`,
  `payment.dispute.won` and `payment.dispute.closed` may be subscribed and are recorded only) and automatic capture on; a RevenueCat
  project with the store products named in billing's configuration and its webhook secret.

## Alternatives considered

- **Razorpay Subscriptions with UPI AutoPay:** deferred (mandate approval, bank and app coverage, dashboard plans).
- **Granting on the app's report of success:** rejected (rule 7: the server is the only authority).
- **The Razorpay Node SDK:** not needed; two REST calls and two HMACs are clearer than a dependency.
- **Web checkout through RevenueCat Web Billing (Stripe):** rejected for India: UPI is the main method.

## Addendum — review round 1 (PR #13), 2026-12-11

The security review of the first build refined the decision; it does not reverse it.

1. **Only captured money grants.** A valid checkout signature proves the doctor authorised a payment, not that it was
   captured. After the signature, the server reads the payment through the port (`payment`); a captured payment of this
   order at its price grants; an authorised one is captured by the server (`POST /v1/payments/:id/capture` with the
   order's own amount and currency) and then grants; a failed capture leaves the order `pending` for the webhook
   (`payment.captured`) or the status check to finish. The status check grants only captured payments. The dev gateway
   mirrors this (payments start authorised and are captured by the server). §1's "first signed proof of payment" now
   reads "first proof of a captured payment".
2. **What ends a web plan (replaces §4's last sentence).** A `refund.processed` whose payment is the one that paid the
   order (`checkouts.payment_id`) and refunds it in full; or a `payment.dispute.lost` for that payment. A partial
   refund, a refund of another payment on the order, `refund.created`, and a dispute opened, won or closed are recorded
   and change nothing. Ending a plan moves web plans queued after it earlier by the time cut. Owner action: subscribe
   the webhook to `payment.dispute.lost` (and `refund.processed`); `refund.created` and `payment.dispute.created` may stay
   subscribed but do nothing.
3. **Queued plans** are open only from their `period_start`; a doctor's web plans keep an anchor day of the month
   across renewals by hand (31 Jan → 28 Feb → 31 Mar).
4. **Store events.** In production a RevenueCat `SANDBOX` event is recorded and never applied; `TRANSFER` moves store
   plans between our doctors under their locks; a product not in billing's configuration opens nothing.
5. **Checkout hygiene.** A web purchase is refused (409 `STORE_PLAN_ACTIVE`) while a renewing store plan is open; an
   open order for the same plan is reused for 30 minutes, and new checkouts are limited to 10 per doctor per hour (429).
   Production refuses to boot with `rzp_test_` keys.
6. **One vendor host in the app, by name (rule exception).** The learner app now checks that the script URL the
   server sends is `https://checkout.razorpay.com/...` before loading it, so a misconfigured or compromised server
   cannot make the app run another origin's script with the doctor's payment. That needs the host string in the app:
   `check:vendors` allows exactly `checkout.razorpay.com` in exactly `apps/learner/src/checkout/model.ts`
   (`HOST_EXCEPTIONS` in `tools/src/rules.ts`, tested). The app still never calls Razorpay itself; every other vendor
   host stays banned there. A second gateway means a second, named exception by addendum.

## Addendum — review round 2 (PR #13), 2026-12-11

1. **One payment per order.** A proof of a payment other than the one that paid an order (already `paid` or `refunded`)
   is answered as already paid and is never captured.
2. **Queued web plans after a refund** move earlier only while they follow on from the refunded plan without a gap,
   never into the period of an open store or support plan, and take the day of their new end as their anchor; a new
   web plan keeps the tail's anchor day only when the tail ends on it, so every web plan is one whole period.
3. **Store plans change doctor only by `TRANSFER`,** which records its time as the plan's last event, so an older event
   for the previous doctor is stale.
4. **Webhook events (the Owner actions list above now reads the same):** `payment.captured`, `payment.failed`, `order.paid`,
   `refund.processed`, `payment.dispute.lost` act; `refund.created`, `payment.dispute.created`, `payment.dispute.won`
   and `payment.dispute.closed` are recorded and change nothing.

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
   chargeback (`refund.*`, `payment.dispute.created|lost`) ends the web plan it paid for, now.

## Consequences

- No vendor SDK or host outside `services/core/src/adapters/<vendor>` (`check:vendors` now also lists
  `api.razorpay.com` and `checkout.razorpay.com`); the learner app holds no Razorpay URL: its web adapter loads the
  script the server names.
- Native purchase needs RevenueCat's native SDK (`react-native-purchases`), which `check:vendors` keeps out of the app
  and which needs a dev build: until a follow-up adds it behind the app's checkout port (with a rule change by ADR), the
  native plans say "Checkout opens soon", and a plan bought on the web opens the app on every device.
- Owner actions: Razorpay keys and webhook (with the webhook secret, events `payment.captured`, `payment.failed`,
  `order.paid`, `refund.created`, `refund.processed`, `payment.dispute.created`) and automatic capture on; a RevenueCat
  project with the store products named in billing's configuration and its webhook secret.

## Alternatives considered

- **Razorpay Subscriptions with UPI AutoPay:** deferred (mandate approval, bank and app coverage, dashboard plans).
- **Granting on the app's report of success:** rejected (rule 7: the server is the only authority).
- **The Razorpay Node SDK:** not needed; two REST calls and two HMACs are clearer than a dependency.
- **Web checkout through RevenueCat Web Billing (Stripe):** rejected for India: UPI is the main method.

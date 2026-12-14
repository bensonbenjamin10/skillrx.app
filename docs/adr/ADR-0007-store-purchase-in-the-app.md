# ADR-0007 — Store purchase runs in the app through RevenueCat, behind the app's own port

- **Status:** Accepted (claude, architecture; Benson's vendor choice RevenueCat for the stores, ADR-0001, ADR-0005)
- **Date:** 2026-12-11
- **Deciders:** claude
- **Refines:** ADR-0005 consequence "native purchase needs RevenueCat's native SDK … with a rule change by ADR"

## Context
App Store and Google Play require their own billing for a digital plan. That billing only runs on the device, so the
store SDK cannot sit behind a server adapter as every other vendor does (CLAUDE.md §3 rule 2). The server already
learns of store purchases only from RevenueCat's webhook (ADR-0005 §2) and stays the only authority on the plan.

## Decision
1. The learner app owns a `StorePurchases` port (`apps/learner/src/checkout/store/port.ts`): `supported` and
   `purchase(period, doctorId)` returning `purchased | pending | cancelled | failed`.
2. `react-native-purchases` is imported in exactly one file, the native adapter
   `apps/learner/src/checkout/store/store.native.ts`. `check:vendors` allows that SDK in that file only
   (`CLIENT_SDK_ADAPTERS` in `tools/src/rules.ts`); anywhere else it still fails the build. The web build resolves
   `store.ts` (no store) and never bundles the SDK.
3. RevenueCat's app user id is the doctor's id. The app tells the store who is signed in on every signed-in start
   (`identify`, from the session; `logIn` for another doctor, `logOut` on sign-out), so a purchase finished outside
   the app (Ask to Buy, a slow Play payment, an interrupted sheet) reaches RevenueCat as that doctor on the next launch.
   The offering's ANNUAL and MONTHLY packages are the Yearly and Monthly plans; a Google Play product arrives as
   `<product>:<base plan>` and matches the configured product id by its first part.
4. The app never opens a plan on the store's word. After `purchased` (or `pending`) it reads
   `GET /v1/billing/entitlement` until the server, told by the webhook, says the plan is open (every 3 s, then every
   30 s after 15 minutes, for as long as the screen is open); meanwhile the plans show that the store is confirming,
   and the doctor may keep reading. The app offers the store only when the server says `storeAvailable` (RevenueCat's
   webhook secret is set), so nobody pays for a plan the server could never open. A store account whose subscription
   belongs to another doctor is told so (RevenueCat's receipt-in-use error), not "failed".
5. Public SDK keys come from the build (`EXPO_PUBLIC_REVENUECAT_IOS_KEY`, `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`).
   Without one, store purchase is off and the plans say "Checkout opens soon", as before.

## Consequences
- Native builds need a dev or EAS build (the SDK is a native module; Expo Go cannot run it).
- Owner actions: RevenueCat project with iOS and Android apps, store products (`skillrx_yearly`, `skillrx_monthly`)
  in a current offering as ANNUAL and MONTHLY packages, the public SDK keys in EAS build env, the webhook from
  ADR-0005, and the project's restore behaviour set to "Transfer to new App User ID" (one store account, one doctor at a
  time; the server moves the plan on RevenueCat's TRANSFER event).
- If the webhook is lost, the plan opens when RevenueCat redelivers it; a server-side read of RevenueCat's subscriber
  is a later adapter method if redelivery proves not enough.
- Not in this decision: Restore purchases and store-localised prices on the plans (both need a board).

## Alternatives considered
- **A server-side purchase:** impossible; store billing runs on the device.
- **Exempting all of `apps/learner` from the vendor rule:** rejected; one file, one SDK.

## Addendum (R1-160, 15 Dec 2026)
The boards "Store purchase" (approved by Benson, D-83) settle what this decision left out. The `StorePurchases` port
gains `prices(doctorId)` (the current offering's ANNUAL and MONTHLY products: price string, amount, currency, per-month
string; `noProduct` or `unreachable`) and `restore(doctorId)` (`found` · `nothing` · `failed` · `otherAccount`). The
SDK is still imported only in `store.native.ts`. In the apps the plans show the store's prices; a restore that finds a
plan is confirmed by the server exactly as a purchase is (point 4); nothing opens on the store's word.

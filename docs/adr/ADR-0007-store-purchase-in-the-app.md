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
3. RevenueCat's app user id is the doctor's id (configured on first purchase; `logIn` when another doctor buys on the
   same device). The offering's ANNUAL and MONTHLY packages are the Yearly and Monthly plans.
4. The app never opens a plan on the store's word. After `purchased` (or `pending`) it reads
   `GET /v1/billing/entitlement` until the server, told by the webhook, says the plan is open; meanwhile the plans show
   that the store is confirming, and the doctor may keep reading.
5. Public SDK keys come from the build (`EXPO_PUBLIC_REVENUECAT_IOS_KEY`, `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`).
   Without one, store purchase is off and the plans say "Checkout opens soon", as before.

## Consequences
- Native builds need a dev or EAS build (the SDK is a native module; Expo Go cannot run it).
- Owner actions: RevenueCat project with iOS and Android apps, store products (`skillrx_yearly`, `skillrx_monthly`)
  in a current offering as ANNUAL and MONTHLY packages, the public SDK keys in EAS build env, and the webhook from
  ADR-0005.
- Not in this decision: Restore purchases and store-localised prices on the plans (both need a board).

## Alternatives considered
- **A server-side purchase:** impossible; store billing runs on the device.
- **Exempting all of `apps/learner` from the vendor rule:** rejected; one file, one SDK.

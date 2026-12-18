# 19 Dec 2026, 02:06 IST — RevenueCat staging for SkillRx

## Configured

- Created a separate RevenueCat project, SkillRx (29d26c68). Saved SkillRx (App Store), app ID app47c68fc751, and SkillRx (Play Store), app ID app4d5834f3e7. Both use app.skillrx. RevenueCat validated the approved Apple In-App Purchase key. Created the premium entitlement (entl73ce6947cf) and the current default offering, SkillRx plans (ofrngbc80a1fefa). Confirmed Restore transfers to the new App User ID, as specified in ADR-0007.
- Applied EXPO_PUBLIC_REVENUECAT_IOS_KEY and EXPO_PUBLIC_REVENUECAT_ANDROID_KEY as staging shared variables. Set REVENUECAT_WEBHOOK_SECRET on Railway staging core and deployed it. The SkillRx staging webhook (whintgr7ff6cde8a2fd460589463e20c075a739) sends sandbox events from the project’s apps to https://core.skillrx.app/v1/billing/webhooks/revenuecat.

## Verified

- Staging health reported OK with the database up. RevenueCat’s first test returned 401. After saving the authorization header again, the dashboard TEST event returned HTTP 200 with received=true. Core recorded the event as ignored, which is the expected result for TEST.
- Passed 23 billing unit tests and 41 billing integration tests with disposable Postgres. The integration tests confirmed that authenticated purchase events grant Monthly and Yearly through the entitlement endpoint, renewal extends access, and redelivery leaves the existing period intact. A sandbox purchase and Restore on an actual device remain open, including verification of a staging plan grant from a store receipt.

## Store work and owner actions

- App Store Connect shows SkillRx (Apple ID 6848477261, bundle app.skillrx) under EDACADEMIA PRIVATE LIMITED, with no subscription groups and no TestFlight builds. The Paid Apps Agreement, bank account and listed tax forms show Active. Create a SkillRx Premium subscription group with two auto-renewable subscriptions. Use SkillRx Monthly (skillrx_monthly, 1 month, India ₹499) and SkillRx Yearly (skillrx_yearly, 1 year, India ₹3,999). Enable an Apple sandbox tester and supply a development-signed or TestFlight build to test purchases.
- Play Console shows app.skillrx (app record 4974791857048692022) with an empty subscription catalog. Create SkillRx Monthly (skillrx_monthly) with the monthly-autorenew base plan, auto-renewing every month at ₹499 in India. Create SkillRx Yearly (skillrx_yearly) with the yearly-autorenew base plan, auto-renewing every year at ₹3,999 in India. Activate both base plans, complete any outstanding merchant payments profile, banking and tax steps, upload the SkillRx-scoped Play service-account JSON to the Android app in RevenueCat, and enable a Play license tester with internal-track access.
- The India prices are the code’s configured reference prices for staging. D-83 calls for store-localized prices on native devices, and the D-20 launch-pricing decision remains open. If Apple’s price tiers differ, confirm the India storefront price before activating the subscriptions.
- Once the stores are ready, add their products to RevenueCat and attach all four to premium. Add each store’s Monthly product to $rc_monthly and Yearly to $rc_annual in default. Pass the per-platform SDK keys into the staging native build. Test both stores with a designated SkillRx staging account. Verify the purchase through GET /v1/billing/entitlement, then reinstall or sign back in and verify Restore purchases and Your plan.

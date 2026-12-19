# 19 Dec 2026, 02:06 IST — RevenueCat staging for SkillRx

## Configured

- Created a separate RevenueCat project, SkillRx (29d26c68). Saved SkillRx (App Store), app ID app47c68fc751, and SkillRx (Play Store), app ID app4d5834f3e7. Both use app.skillrx. RevenueCat validated the approved Apple In-App Purchase key. Created the premium entitlement (entl73ce6947cf) and the current default offering, SkillRx plans (ofrngbc80a1fefa). Confirmed Restore transfers to the new App User ID, as specified in ADR-0007.
- Applied EXPO_PUBLIC_REVENUECAT_IOS_KEY and EXPO_PUBLIC_REVENUECAT_ANDROID_KEY as staging shared variables. Set REVENUECAT_WEBHOOK_SECRET on Railway staging core and deployed it. The SkillRx staging webhook (whintgr7ff6cde8a2fd460589463e20c075a739) sends sandbox events from the project’s apps to https://core.skillrx.app/v1/billing/webhooks/revenuecat.

## Verified

- Staging health reported OK with the database up. RevenueCat’s first test returned 401. After saving the authorization header again, the dashboard TEST event returned HTTP 200 with received=true. Core recorded the event as ignored, which is the expected result for TEST.
- Passed 23 billing unit tests and 41 billing integration tests with disposable Postgres. The integration tests confirmed that authenticated purchase events grant Monthly and Yearly through the entitlement endpoint, renewal extends access, and redelivery leaves the existing period intact. A sandbox purchase and Restore on an actual device remain open, including verification of a staging plan grant from a store receipt.

## Store work and owner actions at 02:06 IST

- App Store Connect shows SkillRx (Apple ID 6848477261, bundle app.skillrx) under EDACADEMIA PRIVATE LIMITED, with no subscription groups and no TestFlight builds. The Paid Apps Agreement, bank account and listed tax forms show Active. Create a SkillRx Premium subscription group with two auto-renewable subscriptions. Use SkillRx Monthly (skillrx_monthly, 1 month, India ₹499) and SkillRx Yearly (skillrx_yearly, 1 year, India ₹3,999). Enable an Apple sandbox tester and supply a development-signed or TestFlight build to test purchases.
- Play Console shows app.skillrx (app record 4974791857048692022) with an empty subscription catalog. Create SkillRx Monthly (skillrx_monthly) with the monthly-autorenew base plan, auto-renewing every month at ₹499 in India. Create SkillRx Yearly (skillrx_yearly) with the yearly-autorenew base plan, auto-renewing every year at ₹3,999 in India. Activate both base plans, complete any outstanding merchant payments profile, banking and tax steps, upload the SkillRx-scoped Play service-account JSON to the Android app in RevenueCat, and enable a Play license tester with internal-track access.
- The India prices are the code’s configured reference prices for staging. D-83 calls for store-localized prices on native devices, and the D-20 launch-pricing decision remains open. If Apple’s price tiers differ, confirm the India storefront price before activating the subscriptions.
- Once the stores are ready, add their products to RevenueCat and attach all four to premium. Add each store’s Monthly product to $rc_monthly and Yearly to $rc_annual in default. Pass the per-platform SDK keys into the staging native build. Test both stores with a designated SkillRx staging account. Verify the purchase through GET /v1/billing/entitlement, then reinstall or sign back in and verify Restore purchases and Your plan.

## 19 Dec 2026, 02:37 IST — SkillRx store subscriptions and RevenueCat offering

### Store products

- App Store Connect app 6848477261 (app.skillrx) has SkillRx Premium subscription group 22724489. SkillRx Monthly (skillrx_monthly, Apple ID 6849321779) renews monthly at ₹499 in India. SkillRx Yearly (skillrx_yearly, Apple ID 6849322844) renews yearly at ₹3,999 upfront in India. Both subscriptions share level 1 and have English (U.K.) display names and descriptions. The App Store status is Prepare for Submission.

### Play base plans

- Play Console app 4974791857048692022 (app.skillrx) has two active, backwards-compatible India base plans. SkillRx Monthly uses skillrx_monthly:monthly-autorenew at ₹499 per month. SkillRx Yearly uses skillrx_yearly:yearly-autorenew at ₹3,999 per year. Verified both exact prices in the saved base plans.

### RevenueCat and verification

- Added the four verified store product identifiers manually to SkillRx project 29d26c68 and attached them to premium (entl73ce6947cf). The current default offering (ofrngbc80a1fefa) shows $rc_monthly with Apple prod43120ce576 and Play prod35c27eda9b, and $rc_annual with Apple prod410bde3918 and Play prod14ab098fe6. Verified both packages and all four product mappings after saving.
- Storefront availability is India for both plans, using the staging reference prices. Apple review, the Play service-account connection, and purchase and Restore verification on a staging device remain open. The RevenueCat catalog configuration used the existing browser access.

## 19 Dec 2026, 10:29 IST — SkillRx Play service account and Android tablet QA

Created Google Cloud project SkillRx Play Billing (skillrx-play-billing) and enabled the Google Play Android Developer API and Google Play Developer Reporting API. The service account skillrx-revenuecat-play@skillrx-play-billing.iam.gserviceaccount.com has access to app.skillrx only, with app-level permissions to view app information and financial data and manage orders and subscriptions. Play Console shows the account as Active. Account-wide permissions were left empty.

Saved the JSON key in SkillRx’s RevenueCat Play app (project 29d26c68, app app4d5834f3e7) and removed the temporary local download. RevenueCat still reports that Google rejects subscription purchase validation for insufficient permissions. RevenueCat documents that permission changes can take up to 36 hours and that this error can require account-wide Play permissions. The grant remains scoped to SkillRx.

Verified the Galaxy Tab S9 has the configured Play license tester account and enabled its existing list for the SkillRx internal track. The tablet still runs the Play-installed SkillRx 1.0.0 (version code 1). Its embedded bundle lacks the RevenueCat Android SDK key. A local staging build of 1.0.1 (version code 2) with the existing Android SDK key and core.skillrx.app reached native compilation. Benson approved replacing the installed app with a sideloaded build, then asked to free disk space. Stopped the build and removed the temporary build files and newly created Gradle cache before uninstalling anything.

The device update, sandbox purchase, Restore and resulting staging plan grant are pending. Continue with a locally signed APK and the existing Play license tester when the build can be resumed. Confirm the Google Play test payment method before checkout. Recheck RevenueCat once the app-scoped grant has had time to propagate. If Google still requires broader access, Benson needs to decide whether that access is acceptable.

## 19 Dec 2026, 13:33 IST — SkillRx Android sandbox QA

RevenueCat now shows Valid credentials for SkillRx project 29d26c68 and Play app app4d5834f3e7. Google Play subscription validation passed on retry with the existing permission grant for app.skillrx.

Built SkillRx 1.0.1 (version code 2, ARM64) from b1c7e15 in an isolated Railway staging sandbox. Verified the APK’s signature, package, staging API origin, Android SDK configuration and download checksum. Replaced the original Play build on the Galaxy Tab S9 with the test APK and launched it.

The first account signed in by Benson shows an active Yearly plan. SkillRx offers purchase and Restore to accounts without an active plan. The tablet returned to sign-in after that check. The USB connection has been recovered.

The next sign-in attempts used SkillRx’s configured store-review account. Staging logs show both the WhatsApp and SMS requests took the store-review path, which uses its existing fixed code and sends no message. Benson can use that existing review code on the tablet or sign in with another existing Free account that receives codes.

Sandbox purchase, Restore and the staging plan grant remain pending. Use the existing Google Play license tester and verify the test payment method before purchasing Monthly. Confirm the grant before restoring the active test receipt on a second Free account. The configured Restore behavior transfers the test plan to the second account.

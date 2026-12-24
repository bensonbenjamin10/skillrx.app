# 19 Dec 2026, 02:06 IST — RevenueCat staging for SkillRx

For the current procedure, see the [SkillRx billing and release runbook](../runbooks/billing-release.md).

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

## 19 Dec 2026, 13:41 IST — SkillRx Android sandbox QA

RevenueCat now shows Valid credentials for SkillRx project 29d26c68 and Play app app4d5834f3e7. Google Play subscription validation passed on retry with the existing permission grant for app.skillrx.

Built SkillRx 1.0.1 (version code 2, ARM64) from b1c7e15 in an isolated Railway staging sandbox. Verified the APK’s signature, package, staging API origin, Android SDK configuration and download checksum. Replaced the original Play build on the Galaxy Tab S9 with the test APK and launched it.

Both staging accounts tested on the tablet show an active Yearly plan. SkillRx only offers purchase and Restore to Free accounts. The tablet is signed in to the second account.

The second sign-in used SkillRx’s store-review account. Staging logs show the WhatsApp and SMS requests took the configured review path, which uses an existing fixed code. Benson completed sign-in on the tablet.

Sandbox purchase, Restore and the staging plan grant are pending access to Free staging accounts. Use the existing Google Play license tester and verify the Play test payment method before confirming Monthly. The purchase needs one Free account and the active-receipt Restore needs a second. The configured Restore behavior transfers the test plan to the second account.

## 24 Dec 2026, 11:19 IST — SkillRx RevenueCat setup and credential recovery

### RevenueCat project

Created SkillRx project 29d26c68 for app.skillrx. The App Store app is app47c68fc751 and the Play Store app is app4d5834f3e7. Both store integrations showed Valid credentials on 24 Dec. The premium entitlement is entl73ce6947cf. The current offering is default, named SkillRx plans, ID ofrngbc80a1fefa. Package $rc_monthly maps Apple prod43120ce576 and Play prod35c27eda9b. Package $rc_annual maps Apple prod410bde3918 and Play prod14ab098fe6. All four products are attached to premium. Restore uses Transfer to new App User ID under ADR-0007.

### App Store Connect

Under EDACADEMIA PRIVATE LIMITED, configured SkillRx app 6848477261 and subscription group SkillRx Premium (22724489). Monthly is skillrx_monthly (Apple ID 6849321779) at ₹499 per month in India. Yearly is skillrx_yearly (Apple ID 6849322844) at ₹3,999 per year in India. Both are auto-renewable and had status Prepare for Submission at setup. Created and uploaded the In-App Purchase private key for RevenueCat. Its key ID is 6W45R4B26Y and its issuer ID is 92909dfc-a5f7-4380-b0ae-d61b11f2d992.

### Google Play Console and Cloud IAM

Configured Play app 4974791857048692022 in developer account 6763970243410763641. The active India base plans are skillrx_monthly:monthly-autorenew at ₹499 per month and skillrx_yearly:yearly-autorenew at ₹3,999 per year. Created Google Cloud project SkillRx Play Billing (skillrx-play-billing) and enabled Google Play Android Developer API and Google Play Developer Reporting API. Created skillrx-revenuecat-play@skillrx-play-billing.iam.gserviceaccount.com, granted app-level access to app.skillrx for app information, financial data, and managing orders and subscriptions, and uploaded its private JSON key to RevenueCat. Validation passed after the grant propagated. Enabled the existing Play license tester list for SkillRx’s internal track.

### Railway variables and webhook

Railway project SkillRx is ab93ee90-5b6b-4607-be8e-1141270ec582, staging environment aa1990b0-c91d-4d88-b12f-34dd0d16d218. EXPO_PUBLIC_REVENUECAT_IOS_KEY and EXPO_PUBLIC_REVENUECAT_ANDROID_KEY are shared staging variables for their corresponding native Expo builds. REVENUECAT_WEBHOOK_SECRET is a staging core variable (service 4a6f181c-2ee8-4329-b9cb-2566e9105e8d). Build with EXPO_PUBLIC_API_URL=https://core.skillrx.app. The active webhook SkillRx staging (whintgr7ff6cde8a2fd460589463e20c075a739) sends sandbox events to https://core.skillrx.app/v1/billing/webhooks/revenuecat. Set its Authorization header to the same value as REVENUECAT_WEBHOOK_SECRET. The first dashboard TEST returned 401. After resaving the matching header, TEST returned 200 with received=true, and core recorded it as ignored.

### Verification and device build

Passed 23 billing unit tests and 41 billing integration tests against a disposable Postgres database. Purchase tests covered Monthly and Yearly grants through GET /v1/billing/entitlement. The suite also checked renewal and duplicate delivery. Stopped the first local Android build and cleared its temporary files. Built SkillRx 1.0.1 (version code 2, ARM64) from b1c7e15 in an isolated Railway sandbox, using the Expo test signer and existing staging variables. Verified the app ID, signature, ARM64 libraries, embedded staging configuration and download checksum. Installed and opened the APK on the Galaxy Tab S9 after replacing the original Play build. The temporary runner expired. The APK is named SkillRx-staging-1.0.1-2-arm64.apk.

### Private credential backups

The owner-only SkillRx Drive folder contains SkillRx RevenueCat staging - Railway credentials.json with the two SDK key values and the staging webhook secret, and SkillRx App Store In-App Purchase - SubscriptionKey_6W45R4B26Y.p8 with the original Apple private key. Both uploads matched the source files’ checksums. The working Google Play credential is still saved in RevenueCat. Its original download was removed after successful upload, and Google Cloud issues the private JSON only at key creation. Filling that backup gap requires a new key for the existing SkillRx-only service account and Benson’s approval.

### Remaining device checks

Both accounts used on the Android tablet showed an active Yearly plan, so checkout and Restore were unavailable. The staging store-review account uses its configured review code instead of delivering a WhatsApp or SMS code. To finish the Android check, sign in to a Free staging account, confirm that Play is showing a test payment method, buy Monthly and verify the new plan through Me → Your plan or GET /v1/billing/entitlement. Then use a second Free staging account with the same Play license tester to Restore the active receipt and verify the transfer. An iOS sandbox purchase and Restore also remain pending. Use an iOS test build with the staging SDK key and an Apple sandbox tester.

### Related records

The original setup and tests are recorded under R1-160 in LEDGER.md, the 19 Dec RevenueCat staging handoff, and PRs 227, 230, 236 and 238. Product and presentation decisions are recorded in D-83. D-20 still owns the launch-pricing decision.

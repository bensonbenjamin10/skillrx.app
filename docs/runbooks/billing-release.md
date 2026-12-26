# SkillRx billing and release runbook

Use this runbook to take a reviewed SkillRx commit from local verification to staging, confirm native and web
billing, and prepare the approved build for store release. The deployment inventory was checked on 24 Dec 2026.
Use the [dated staging handoff](../handoff/2026-12-19-revenuecat-staging.md) for setup history and
[LEDGER R1-160](../../LEDGER.md) for the latest device-test status.

## Start here

1. Read [the operating rules](../../CLAUDE.md), the [dev loop](../agents/dev-loop.md), the
   [billing specification](../domains/billing.md), and [ADR-0007](../adr/ADR-0007-store-purchase-in-the-app.md).
2. Confirm the target environment and commit with the release owner. Obtain access to GitHub, Railway, and the
   appropriate Neon branch. Native billing work also needs access to SkillRx in RevenueCat, App Store Connect,
   Google Play Console, and, for the Play integration, the Google Cloud project `skillrx-play-billing`.
   Use authorized signing access and dedicated test accounts. Private credential backups are in the owner-only
   SkillRx Drive folder. Ask the owner for access through the project's credential process.
3. Work on a branch off `origin/main`. Use Node 22.13 or later and the pnpm version pinned in
   [package.json](../../package.json). Load environment configuration from the appropriate secret store.
   [The environment example](../../.env.example) lists the variable names. Keep credential values, receipts,
   authorization headers, signing files, and account details out of repository files and release evidence.

## 1. Identify the deployment target

Railway project `skillrx` currently runs these services in `staging`. All three use the monorepo on `main`
and Railpack. Inspect Railway before a merge because a matching change on `main` can deploy automatically.
Use the Railway environment and core’s `APP_ENV` to identify the target even when its domains are public.

| Service | Verified staging URL | Build | Start | Pre-deploy and health |
| --- | --- | --- | --- | --- |
| `core` | `https://core.skillrx.app` | `pnpm turbo run typecheck --filter=@skillrx/core` | `pnpm --filter @skillrx/core start` | `pnpm --filter @skillrx/db db:migrate`, then `/v1/health` |
| `learner-web` | `https://app.skillrx.app` | `pnpm --filter @skillrx/learner build:web` | `pnpm --filter @skillrx/learner start` | `/healthz` |
| `website` | `https://skillrx.app` | `pnpm --filter @skillrx/website build` | `pnpm --filter @skillrx/website start` | `/healthz` |

Before merging a deployable PR, check service watch paths, the Neon branch behind `DATABASE_URL`, and the
destination of any config edits. Verify a migration on a disposable branch first. Core runs checked-in Drizzle
migrations in its Railway pre-deploy step using the target service's `DATABASE_URL`.

## 2. Configure native billing

### Store catalog and RevenueCat

The iOS bundle ID and Android package are both `app.skillrx`. Use the existing records in SkillRx's store
accounts. The following are the India prices configured for staging. D-20 owns launch pricing and availability.

| Plan | App Store Connect product | Play subscription and base plan | RevenueCat package | India staging price |
| --- | --- | --- | --- | --- |
| Monthly | `skillrx_monthly` | `skillrx_monthly:monthly-autorenew` | `$rc_monthly` | ₹499 per month |
| Yearly | `skillrx_yearly` | `skillrx_yearly:yearly-autorenew` | `$rc_annual` | ₹3,999 per year |

1. In App Store Connect, use the SkillRx Premium group in app `6848477261`. Ensure both auto-renewable
   products have the intended prices, localizations, availability, and review information.
2. In Play Console, use app `4974791857048692022` and activate the corresponding auto-renewing base plans.
   Check storefront availability, then configure the intended track testers and Play license testers.
   Track access and license testing are separate settings. [Google Play Billing test setup](https://developer.android.com/google/play/billing/test/setup)
3. In RevenueCat project `29d26c68`, open the App Store integration `app47c68fc751` and Play Store
   integration `app4d5834f3e7`. Confirm each app points at the correct store record. Attach all four store
   products to `premium` and map the two stores to the packages above in the current `default` offering.
   Check that Restore is set to **Transfer to new App User ID** as required by ADR-0007.
   [RevenueCat Restore settings](https://www.revenuecat.com/docs/projects/restore-behavior)
4. Verify **Valid credentials** on both integrations. Apple uses its In-App Purchase `.p8` key with its key
   and issuer identifiers. Play uses the JSON for the existing `skillrx-revenuecat-play` service account in
   `skillrx-play-billing`. The app-only grant covers app information, financial data, and managing orders and
   subscriptions for `app.skillrx`. Both the Google Play Android Developer API and Google Play Developer
   Reporting API were enabled during setup. Allow time for permissions to propagate before retesting validation.
   [Apple configuration](https://www.revenuecat.com/docs/service-credentials/itunesconnect-app-specific-shared-secret/in-app-purchase-key-configuration) ·
   [Play configuration](https://www.revenuecat.com/docs/service-credentials/creating-play-service-credentials)

### Variables and webhook

| Setting | Where to configure it | What to verify |
| --- | --- | --- |
| `EXPO_PUBLIC_REVENUECAT_IOS_KEY` | Shared Railway staging variable and iOS build environment | App Store SDK key for the target RevenueCat app |
| `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` | Shared Railway staging variable and Android build environment | Play SDK key for the target RevenueCat app |
| `EXPO_PUBLIC_API_URL` | Native build environment and Railway `learner-web` build | API origin for that build. Staging uses `https://core.skillrx.app` |
| `REVENUECAT_WEBHOOK_SECRET` | Railway `core` in the target environment | Matches RevenueCat's webhook `Authorization` header |
| `APP_ENV`, `DATABASE_URL`, `CORS_ORIGINS` | Railway `core` in the target environment | App mode, target Neon branch, and web origins agree with the release plan |
| `REVIEW_SIGN_IN_PHONE`, `REVIEW_SIGN_IN_CODE` | Railway `core`, when the approved review account is enabled | The review account uses its configured code. It receives no WhatsApp or SMS code |

Expo embeds `EXPO_PUBLIC_*` values in the build. Set those variables on the runner even when the values
already exist in Railway. Rebuild after a change to the SDK app key or API origin. Keep the webhook secret,
private store keys, and review sign-in values server-side or in the relevant provider portal.
[Expo build environment variables](https://docs.expo.dev/eas/environment-variables/)

1. For staging, use the **SkillRx staging** RevenueCat webhook. Route **Sandbox only** to
   `https://core.skillrx.app/v1/billing/webhooks/revenuecat`. Keep the purchase lifecycle and transfer
   events enabled. A production launch needs a separate destination, the intended production event filter,
   and its own matching secret.
2. Deploy `core` when its webhook secret changes. Send a dashboard `TEST` event and expect HTTP 200
   with `received=true`. Core records `TEST` as `ignored`. A device purchase and a server-side
   entitlement check are the evidence that a real receipt grants access.
   [RevenueCat webhook setup and delivery](https://www.revenuecat.com/docs/integrations/webhooks)
3. Check the upstream notification path in each store as well. Review the App Store Server Notifications and
   Google Play Real-Time Developer Notifications settings for the intended RevenueCat app, and record what is
   configured and which lifecycle deliveries you verified. That path is separate from RevenueCat’s webhook to core.
   [RevenueCat store notification setup](https://www.revenuecat.com/docs/platform-resources/server-notifications)

## 3. Verify and build a staging candidate

1. From the repo root, run `pnpm install --frozen-lockfile`. Set `TEST_DATABASE_URL` to a disposable
   Postgres instance with pgvector and run `pnpm verify`. The [CI workflow](../../.github/workflows/ci.yml)
   also checks generated migrations against the schema. Get an independent review and green CI before the
   squash merge. CI's Expo export verifies bundling. Use a signed native artifact for device billing tests.
2. In Railway, compare the candidate SHA with the intended deployment for each affected service. Check
   `https://core.skillrx.app/v1/health` for HTTP 200, `status=ok`, `database=up`, and the expected
   deployed revision when available. Check `/healthz` on each affected web service and open the app in a
   browser to check sign-in, learner navigation, and the billing plans. Inspect deployment and migration
   output in Railway if a service misses health.
3. For an Android QA APK, reserve a version name and version code and use a clean checkout on a remote
   runner. The previous verified signed ARM64 QA APK was 1.0.1 (code 2), built from `b1c7e15` in an
   isolated Railway sandbox and installed on a Galaxy Tab S9. That build used the staging Expo variables and
   test signing. It was a sideload, so check Play Console for the actual uploaded version codes.
4. On an Android runner with a compatible JDK, SDK, NDK and Android signing access, set the staging
   build variables and version fields in the build checkout. If starting from Expo's managed project,
   generate the native project from `apps/learner` and assemble the QA APK.

   ```sh
   cd apps/learner
   CI=1 pnpm exec expo prebuild --platform android --no-install
   cd android
   ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
   ```

   Use the approved QA signing path and verify the resulting APK signature, version, package, ABI and API
   origin. Hash the artifact before transfer and compare after download. An update needs compatible signing.
   If a sideload needs the existing Play-signed app removed, get the device owner's approval first because
   uninstalling can remove local app data. For iOS, use a native development or TestFlight build with the
   staging API origin and Apple SDK key. Expo Go lacks the native purchase module.
   [Android signature verification](https://developer.android.com/tools/apksigner)

## 4. Walk billing end to end

1. Use a build pointing at staging on a real device. Sign in to a dedicated **Free** SkillRx staging account.
   On Play, use the configured license tester and verify the test payment method at checkout. On iOS, use
   the App Store sandbox or TestFlight's sandbox billing. Keep the release evidence free of account details.
   [Apple sandbox testing](https://developer.apple.com/help/app-store-connect/test-in-app-purchases/overview-of-testing-in-sandbox/)
2. Open plans, confirm the localized Monthly and Yearly prices, and complete a sandbox purchase. Match the
   transaction to the RevenueCat customer and webhook delivery. Confirm the server reports the new store
   plan through `GET /v1/billing/entitlement` or **Me → Your plan**. Verify the learner gets access without
   restarting and that the plan is still present after reopening the app.
3. While the test subscription is active, keep the same store tester signed in and switch to a second Free
   SkillRx staging account. Use **Restore purchases** and verify the RevenueCat transfer and resulting
   entitlement on the second account. Verify that the transfer removed the store entitlement from the first account.
   Record the empty-receipt and cancel cases separately if exercised.
4. For staging web checkout, use Razorpay **Test Mode** for the checkout and its credentials in Railway.
   The three settings are `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
   and `RAZORPAY_WEBHOOK_SECRET` in `core`. Start from a Free account in learner web, confirm a test payment on a one-time order, then
   verify the captured payment, webhook and new plan. The Razorpay endpoint is
   `POST /v1/billing/webhooks/razorpay` on the target API. Match its configured secret to core and verify capture
   plus the events in [ADR-0005](../adr/ADR-0005-payments.md). Reopen the web session and check the plan.
   [Razorpay webhook testing](https://razorpay.com/docs/webhooks/validate-test/)
5. Record the platform, device, commit, artifact version and hash, environment, product/base plan,
   vendor event ID and delivery status, and observed entitlement outcome. As of the dated handoff,
   both vendor credential checks passed, but Android and iOS device purchase and Restore are still pending.
   Both accounts used on the Android tablet held active Yearly plans, which kept checkout and Restore unavailable.

## 5. Promote and release

- Agree the production go/no-go with the release owner after staging passes. Confirm the production API
  origin, Railway `APP_ENV=production`, Neon database, domains, live credentials, and RevenueCat production
  webhook destination. Core records RevenueCat sandbox events as `sandbox` in production without granting a
  plan. Run sandbox purchase and Restore with the staging build. Use production-bound TestFlight and Play test
  artifacts for install, navigation, sign-in and configuration checks. Verify
  availability and launch prices against D-20. Confirm the Apple Paid Apps Agreement, banking and tax
  setup and the Play payments profile before enabling paid products. Record the previous deployable
  versions before promotion. [Apple agreements](https://developer.apple.com/help/app-store-connect/manage-agreements/sign-and-update-agreements/) ·
  [Google payments profile](https://support.google.com/googleplay/android-developer/answer/7161426)
- Choose the authorized native build and submit process. The repo tracks the Expo app config under
  `apps/learner`, with the EAS project in `app.json` and the build and submit profiles in `eas.json` (LEDGER R0-013).
  Before an EAS `production` build:
  - In the EAS `production` environment, set `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` and `GOOGLE_SERVICES_JSON` (a file
    variable) for Android, and `EXPO_PUBLIC_REVENUECAT_IOS_KEY` for iOS. The build stops and names any that is
    missing. Push also needs the Firebase FCM V1 key uploaded to Expo.
  - EAS holds the Android version code and raises it on each production build. Compare it with the highest code in
    Play Console, and if it is behind, set it with `eas build:version:set`.
  - The `production` profile still points at `https://core.skillrx.app`, which is staging. Keep those builds on the
    internal track. Staging's RevenueCat webhook is routed **Sandbox only**, so a real purchase there would not open
    access. Before a public release, point the profile at the production API and web origins.
  - The profile also turns Listen on (`EXPO_PUBLIC_LISTEN`). A production server needs its own recordings first: see
    "Gates before production" in [the content specification](../domains/content.md).
    Those gates cover the production server's Google key, so internal builds on the staging server do not wait for them.
    Before a public release, also make Listen pause when an Android phone is locked or the app is left: from the code
    (PR 323 review M1; not tried on a device), it probably plays on with no media notification.

  Run EAS from `apps/learner` and verify its environment, release signing, Android application bundle output,
  and iOS distribution build. Set
  the version in `app.json` before building (EAS sets the Android version code and iOS build number), and keep
  the artifact tied to the reviewed commit. Keep signing credentials in the approved signing system.
  [Expo monorepo builds](https://docs.expo.dev/build-reference/build-with-monorepos/) ·
  [Expo store submission](https://docs.expo.dev/deploy/submit-to-app-stores/)
- **iOS.** Upload the signed build to App Store Connect for `app.skillrx`, test it through TestFlight,
  and prepare the app version, privacy information, screenshots, review notes and approved review access.
  Submit the first in-app purchases with a new app version and note any storefront restrictions in App Review Notes.
  **First Apple review gate.** App Review uses sandbox purchases. Verify an approved review path that lets the
  reviewer complete the purchase and see access open while preserving production entitlement isolation.
  Escalate this release gate if the submitted build sends review sandbox purchases only to production core.
  Select the owner's release method and confirm review approval for the build and products before release.
  [Sandbox review setup](https://developer.apple.com/help/app-review/before-submitting-for-review/configure-in-app-purchases/) ·
  [Submit an In-App Purchase](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-in-app-purchase/)
- **Android.** Upload the signed AAB with the approved Play upload key to the intended testing track for
  `app.skillrx`. Verify the Play-delivered build, billing, and the supported device set. Prepare the store
  listing, declarations and reviewer access. Promote the tested version through Play Console after review
  and the owner's go-ahead. Use staged rollout for eligible updates.
  [Prepare and roll out a Play release](https://support.google.com/googleplay/android-developer/answer/9859348)
- Deploy affected backend and web services to the approved destination before sending that build to
  customers. Check health and sign-in after rollout starts. Confirm a production purchase only through
  an approved live test and compare the vendor delivery with the server entitlement. Record store release
  status, approved rollout, and any defects in the [product seat log](https://docs.google.com/document/d/1ab8Tu4ZhJCVHNnS4RNCGD53F0TmGMFxP8yWZ3c_HWWo/edit)
  and update R1-160 with the evidence.

## 6. Diagnose, recover and roll back

| Symptom | First checks and recovery |
| --- | --- |
| **Checkout opens soon** or no native prices | Confirm the account is Free, the build contains the right platform SDK key, `storeAvailable` is true in the API, and the current offering has active products for the tester's store/region. |
| Store success with a failed delivery | Match the vendor event to the intended SkillRx user, product and environment. Check delivery status and core’s `STORE_WEBHOOK` logs and billing outcome. If the intended core has yet to record the event, fix routing or authentication and retry delivery. Verify the resulting entitlement. |
| Recorded event with no plan | For an outcome such as `no_doctor`, `unknown_product`, `sandbox`, or `stale`, core deduplicates a retry of the same event ID. Check the affected user, mapping and environment, then use an approved reconciliation path that preserves the billing audit record. For an intended staging test recorded by production, correct routing and run a fresh sandbox test against staging. |
| Webhook returns 401 | Compare the destination environment's `REVENUECAT_WEBHOOK_SECRET` with the exact authorized header in RevenueCat. Deploy the service with the matching config, send a dashboard test, then retry a failed real delivery. |
| Restore is unavailable or finds nothing | Check the receiving SkillRx account is Free, the original receipt is still active, the same store tester is signed in, and the transfer setting is correct. Check the `TRANSFER` delivery and its outcome on both accounts. |
| Review sign-in code never arrives | Check whether this is the configured review account. Use its approved review code from the credential store. Ordinary staging accounts use the configured WhatsApp/SMS verification service. |
| Lost provider key or secret | Use the corresponding backup in the private vault. Google Play's private JSON is issued at creation, so a missing backup needs an approved new key for the existing service account. Validate a replacement in the provider before revoking the old key. If changing webhook authorization, update both ends during the approved change window and verify or retry deliveries afterward. |
| Broken web or API rollout | Stop promotion. In Railway, identify the last healthy deploy and check compatibility with migrations already applied. Roll back the affected service only if its code and configuration work with the current schema. Use a forward fix if restoring older code is unsafe. Verify health and billing delivery again afterward. [Railway deployment actions](https://docs.railway.com/deployments/deployment-actions) |
| Broken store rollout | Pause an eligible iOS phased release or halt an eligible Google Play staged rollout. Coordinate a corrected build with a higher version/build number for devices that already updated. Follow the store's controls for first releases and full rollouts. [Apple phased updates](https://developer.apple.com/help/app-store-connect/update-your-app/release-a-version-update-in-phases) · [Play staged rollouts](https://support.google.com/googleplay/android-developer/answer/6346149) |

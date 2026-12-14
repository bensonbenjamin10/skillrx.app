# Store purchase boards (R1-09): APPROVED by Benson, 15 Dec 2026 00:28 IST ("Approve all", Decision Log D-83)

Canvas: https://claude.ai/artifact/S48xctaaXCEG3TdVjUuEcY (private until Benson sets its sharing).
Renders and generator: skillrx/design/store-purchase/ (gen.py holds every string and state).
Drawn from the built plans sheet (apps/learner/src/meter/PlansSheet.tsx, PlanOption.tsx, checkout/*) and tokens.

## Boards
Main (iPhone 390), PlansPortrait (Android tablet 834x1194), PlansTablet (1194x834), PlansWeb (1440),
PlansStates (8 states), StoreCopy (every string), MePlan ("Your plan" row in Me, 3 cases).

## Rules
1. In the apps, plan prices and the per-month line are the store's own figures (RevenueCat offering), never the
   server's; the web keeps the server's prices. Badge and plan names stay the server's.
2. The plans draw at once; only the prices wait (bones, button "Getting prices from the App Store…"), at most 4 s,
   then "Couldn't reach the App Store" + Try again (no buy button; Restore stays).
3. Under the button on iPhone and Android: pay line ("Paid through the App Store · the same plan works on the web"),
   renewal line ("Yearly renews every year at ₹3,999 until you cancel. Cancel in your App Store subscriptions at least
   a day before it renews."; Android "in Google Play subscriptions"; Monthly "every month at ₹499"; store's price),
   then links "Terms of use · Privacy".
4. "Restore purchases" link beside "Back to Today" / "Not now", apps only. While checking it reads "Checking the App
   Store…" (Android "Checking Google Play…") and the buy button is disabled.
5. Restore found: "Found your plan. Opening it…" + "Checking · 0:04" (server confirm, as after a purchase), then the
   sheet closes and the built Subscribed banner shows.
6. Nothing to restore: "No SkillRx plan on this Apple ID" + "Bought it with another Apple ID? Sign in to that one in
   Settings, then restore again." (Android: Google account / switch in Google Play). Buy button stays below.
7. Restore failed: "Couldn't check the App Store" + "Nothing was charged. Check your connection, then try again." +
   Try again; buy button stays.
8. No store product or keys: today's built "Checkout opens soon" state with server prices.
9. Restore that moves a plan from another SkillRx number says nothing extra (ADR-0007 transfer).
10. Web only: extra line under the pay line "Bought in the app? Sign in here with the same number and it opens here too."
11. Me, first row "Your plan": free "Free · 15 minutes a day · see plans" (opens plans, reason browse); store plan
    "Yearly · renews 11 Dec 2027 · App Store" (opens the store's subscriptions page; cancelled reads "open until …");
    web plan "Yearly · paid until 11 Dec 2027" (opens plans to pay the next year early). Detail line in tealText.
12. Store listing names: "SkillRx Yearly", "SkillRx Monthly"; descriptions "Unlimited reading on phone, tablet and
    web, for a year." / "…, month by month."
Built strings already in code (pay lines, confirming, other account, store plan renews) are approved as they are.

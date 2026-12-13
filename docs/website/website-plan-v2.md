# SkillRx public website: the plan (v2)

13 Dec 2026. Owner: Benson. Written by the website planning thread; v1 was reviewed separately (16 findings, all
answered below; "R#" marks where). Benson read this plan on 13 Dec 2026 ("liked the plan", 18:01 IST) and it is the
plan [ADR-0020](../adr/ADR-0020-the-public-website-is-its-own-next-app.md) builds on.

This is the plan as approved, with two notes added on 14 Dec 2026 (marked "added 14 Dec"). Decisions taken since are in the Decision Log (Drive, "01 Plan & Decisions"), not here:
D-58 and D-60 (identity and the round 3 home page), D-61 (no doctor names), D-62 (skillrx.app for the site,
app.skillrx.app for the app), D-66 (the Ask Rx demo cap), D-71 (launch pages and demo states), D-72 (cookie consent and
privacy text), D-73 (the explainer film, W1b). The Drive copy is the doc "SkillRx public website: plan and decisions".
Where this file and an ADR disagree, the ADR wins.

## 0. Fix first, whatever else is decided

**The sign-up screen links to terms and a privacy policy that do not exist** (R1). The app links to
https://skillrx.app/terms/2026-12-10 and https://skillrx.app/privacy, and both open the app shell, because the web
server answers every unknown path with the app. Those two addresses must serve real text soon and must never move
(native builds hard-code them). (Since fixed: R1-45.)

## 1. What the website is for

1. **Turn a curious doctor into one who has read a real note.** The reader is SkillRx's best argument.
2. **Earn trust from doctors who check.** Show how a note is made and who signs it.
3. **Unblock launch.** Razorpay activation needs a live site with prices, contact, terms, privacy, refund and shipping
   pages. The App Store and Google Play need a privacy URL, a support URL and account deletion.
4. **Be found** by doctors searching for a residency study plan.

It is not a second app: a signed-in doctor's work lives in the app.

## 2. Who it speaks to

Residents first (D-03), MD Medicine in India, because that is the only content live. Other segments get honest pages
later, marked "coming" where their content is not live (R8).

| Visitor | What they want to know in 10 seconds |
| --- | --- |
| Resident, MD Medicine | Will this get me through the textbook in residency, beside my duties? |
| PG / NEET SS aspirant | Is it planned to my exam date, with questions? |
| Practising doctor, MBBS student | Later, when their paths are live |
| Razorpay, store reviewers | Who runs it, prices, contact, policies |

## 3. The message

**Why a resident.** NEET PG has crowded video-and-question-bank products. Residency reading has nothing built for it:
years of a standard textbook, read around rounds and on-call nights, with no plan and no one to ask.

**The moat is the combination:** notes from the standard textbook, written our way and signed by a doctor; a plan
laid to the doctor's own exam date; and Rx, who answers only from those notes and checks what they have forgotten.

**Rule for the site: say only what has shipped on the day the site goes live** (R2, R3, R5). A claims register lists
every sentence the site makes about the product, with the LEDGER row that makes it true; a sentence whose row is not
done stays off the page. On 13 Dec 2026 that meant:

| Claim | Status (13 Dec) | On the site |
| --- | --- | --- |
| A plan to your exam date, Today, recall | built | yes |
| Ask Rx about a line, answered only from your notes, with the section | built (R1-40) | yes |
| Fall behind and the plan re-lays from today (D-46) | in build (R1-42; done since) | only once merged |
| Rx checks your typed recall answer | in review (R1-26) | only once merged |
| Rx highlights the line and plays the video range on screen (ADR-0009) | mostly not built | no ("coming" at most) |
| Pen, Listen, live classes | not built | no |
| "Licensed from Harrison's" | legal to confirm (section 9) | only after confirmation |
| How many topics are live | 5 Medicine topics | the real number, from the server |

Check the LEDGER for each row's status today; this table is a snapshot.

**Internal brief for Rx** (never on the site): the assistant who knows your book, your date and what you have
forgotten. **Name rule:** always written "Rx", always spoken "Rex".

**One-line USP options** (R7), all true on 13 Dec:

1. "Your residency reading, laid out to your exam date. Rx reads it with you." (recommended)
2. "Rx reads Harrison's with you, a little every day, until your exam." (only if legal clears naming the book)
3. "One topic a day, planned to your exam. Ask Rx about any line."

**Copy rules** (from Medico's site): no number that is not measured; no efficacy or outcome claims ("crack", "rank",
"best", "finish the book"); a test fails the build on a banned-phrase list; no false urgency or hidden cancellation
(CCPA dark-patterns guidelines 2023); screens shown are real app captures, or approved boards labelled as designs.

## 4. Pages, in three releases

**W1a, the launch blockers** (boards first, R16): what Razorpay and the stores need, plus a lean home.

| Page | Path | Notes |
| --- | --- | --- |
| Home (lean) | / | Hero, three pillars, a day with SkillRx, plans, FAQ (section 5) |
| Plans | /plans | Prices from the server even while checkout is off (R12); "on the web" by the price; web plans do not renew themselves (ADR-0005), said plainly |
| Contact and support | /contact | Entity, address, support email and WhatsApp, Grievance Officer (R11) |
| Terms | /terms, /terms/[version] | Versioned; matches the server's TERMS_VERSION |
| Privacy | /privacy | DPDP Act 2023 notice: data, purposes, processors abroad, withdrawing consent, complaints; an age line |
| Refunds and cancellation | /refunds | Web plans and store plans |
| Shipping and delivery | /delivery | Razorpay asks even for digital plans: access opens at once, on every device |
| Delete my account | /delete-account | Published only once deletion exists (R4, section 8) |
| Get the app | /app (built as /get-the-app, R1-59) | Web now; store badges once listed |
| Not found | /404 | |

**W1b, the full story:** How it works (/how-it-works), How notes are made (/notes), the explainer film, and the try-it
block if decision 3 allows it.

**W2, reach:** For residents (/for/residents), exam pages for exams whose path is live, About. Other segments when
their content is live.

**W3, search growth:** sample notes (decision 3), doctor-written guides.

## 5. The home page

1. **Header:** wordmark, How it works, Plans, "Sign in" (text link), "Start free" (button). Phones: menu + the one
   button. With a signed-in hint (section 7) the button reads "Open SkillRx". No automatic redirect (R9).
2. **Hero:** the USP line, one line under it, two equal-width one-line buttons, and real reader screens. W1b: the
   explainer film's poster here.
3. **Three pillars:** the path to your date, notes signed by a doctor, Ask Rx: one real screen and two lines each.
4. **A day with SkillRx:** Today, two minutes of recall, today's topic, its questions, as four real screens.
5. **Who signs the notes:** the five steps in one line each, link to /notes (W1b). Lead with the sign-off, not the
   model review (R13). (No doctor names: D-61.)
6. **On every screen:** phone, tablet, web; your place follows you.
7. **Plans:** free daily reading time and what the plan opens, prices from the server.
8. **FAQ:** is it free; which book; who checks the notes; is Rx a chatbot; which exams; how cancelling works.
9. **Closing call and footer:** pages, legal, contact, entity, "Privacy choices".

### The explainer film (W1b, R14)

About 30 seconds, whiteboard style, about a resident's night: home at 11 pm after a call, the unopened textbook; Rx
lays the path to the exam date; tonight is one topic, 18 minutes; Ask Rx about a line and the answer names the section;
two minutes of recall on the walk to the ward. Each beat is only what has shipped when it is made (re-planning goes in
once D-46 merges). Captions write "Rx", the voice says "Rex". Muted until tapped, a poster that reads on its own, a
transcript, lazy-loaded. Drawn by us; any generated frame is redrawn, and the tool's commercial terms are checked; no
real hospital or college marks. Script and storyboard come to Benson before production. (Added 14 Dec: Benson asked for the film; LEDGER R1-116.)

### Try-it block (W1b, only if decision 3 allows)

One block of a signed-off note and one in-note question with its explanation, text only, no licensed pictures, served
as a static copy, nothing stored.

## 6. Search and sharing

- Server-rendered pages with title, description, canonical and Open Graph image; sitemap.xml and robots.txt from one
  URL list; an indexing switch that defaults closed and is read in all three places.
- Structured data: Organization, WebSite, SoftwareApplication (no rating until real ones are shown); FAQPage.
- The app and every staging host are never indexed (R10e).
- First keywords: "MD Medicine residency study plan", "how to read Medicine in residency", then NEET SS Medicine. Not
  "Harrison's notes".
- Static pages, local fonts, sized images; a green Core Web Vitals run on a mid-range Android phone.
- Measurement: decision 6. If any, a consent notice first.

## 7. Domain layout

Option A (chosen, D-62): the website at skillrx.app, the app at app.skillrx.app; app paths on skillrx.app redirect to
the app. Options B (app under a path on one host) and C (site at www.) were rejected. What A needs, in order:

1. Ship a release that syncs any ratings and answers still waiting in the browser (browser storage does not move
   between addresses) (R10c).
2. app.skillrx.app in Railway and Cloudflare; add it to core's CORS_ORIGINS and keep skillrx.app there until the
   redirects are live (R10d).
3. LEARNER_WEB_URL becomes https://app.skillrx.app (reminder links, /connect-ai, re-tested) (R10a).
4. Permanent redirects for an explicit list of app routes, with a test that fails when a new app route is missing from
   it (R10b). /terms/* and /privacy stay on the website.
5. A harmless skillrx_session_hint=1 cookie for .skillrx.app (no token) so the header can say "Open SkillRx".
6. Later: Universal Links and App Links files on app.

## 8. How it is built

- apps/website: Next.js, server-rendered, mostly static; no database or vendor credential; public endpoints only
  through @skillrx/api-client; tokens from packages/tokens; inside check:vendors and the size budgets (ADR-0020).
- Server work: GET /v1/public/plans and later GET /v1/public/catalog.
- Account deletion (R4, ADR-0019) before any store submission.
- The native app never links to web prices (store rules).
- An ADR for the website and the domain; LEDGER rows; the same reviews, UX pass and production build as the app.

## 9. What Benson decides or supplies

Decisions: (1) domain, option A (decided, D-62); (2) naming Harrison's on the site (legal); (3) note text on the open
web; (4) who stands behind SkillRx (no doctor names, D-61); (5) light only; (6) measurement (D-68, D-72); (7) the USP
line; (8) the explainer film: go ahead with a script and storyboard for W1b (added 14 Dec: Benson asked for it; D-73).

To supply: legal entity, address, GSTIN, support email and WhatsApp, Grievance Officer; terms, privacy, refund and
delivery text; when the store apps are expected; launch market and pricing (D-20).

## 10. Order of work

1. ADR and LEDGER rows. 2. Boards for W1a at phone 390, tablet upright and on its side, and web 1440. 3. Separate
review and design review, then Benson's approval. Then W1b boards and the film script.

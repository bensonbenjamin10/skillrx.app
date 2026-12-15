# Media plan: aneurysmal subarachnoid haemorrhage (chapter 429, topic 1 of 1)

One line per level-1 section: what media it has, or none and why. 1 picture placed, no video, 1 active lesson
(the chapter's only lesson).

- `h-sah-recognise`: none. Thunderclap and the Ottawa rule are history-taking; a fundus photo of Terson
  haemorrhage or a third nerve palsy photo would teach, but none with an acceptable licence and no identifiable face
  was found in time (Europe PMC search failing with HTTP 503 during the build).
- `h-sah-prove`: one picture, placed after `b-sah-ct`: plain CT with diffuse blood in the basal cisterns and Sylvian
  fissures and early hydrocephalus (kind: scan). Teaches what SAH looks like on the first test. A CTA or DSA of an
  aneurysm would add to `b-sah-angio`; add at review if found.
- `h-sah-firstday`: none. Coiling versus clipping is a table; a coil-mass angiogram would be nice but not essential.
  Active lesson `b-sah-lesson` (thunderclap work-up: CT timing, LP, CTA, first-day orders, BP) closes this section.
- `h-sah-later`: none. A vasospasm angiogram before and after intra-arterial treatment would teach DCI; not found in
  time.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| sah-basal-cisterns-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13766403.1/cureus-0018-00000117936-i01.webp | Non-contrast CT showing diffuse subarachnoid haemorrhage in the basal cisterns with acute hydrocephalus (Figure 1) | CT: Cureus 2026;18(10):e117936, CC BY 4.0, via PMC | f7ba976810c39cea6cea199cc5a64488000f49c1fa74eb0bde3807fc32135c80 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 429; `source.pages` is the whole chapter, 3353 to 3356. Original wording;
  guidelines cited by name. One topic: the chapter is 4 pages.
- Cross-refers to ich-intracerebral-haemorrhage and the three stroke-* notes.
- Tuning: 4 sections, 40 blocks, 9 questions (2, 2, 2, 3 per section), 16 cards (4 per section), 1 picture, 1 lesson.

## Verify

1. Shares: aneurysm about 85%, perimesencephalic about 10%, others 5%; SAH about 5% of strokes; case fatality
   "a quarter to a third"; unruptured aneurysm prevalence about 3%.
2. AHA/ASA 2023: normal NCCT within 6 hours with normal neuro exam excludes SAH; aneurysm secured "as early as
   feasible, preferably within 24 hours"; coiling preferred when both feasible; BP target before securing (the note
   says "many centres keep systolic below about 160", not a guideline number).
3. CT sensitivity "about half by a week"; xanthochromia forms by about 12 hours and lasts about 2 weeks.
4. Nimodipine 60 mg every 4 hours for 21 days; 30 mg every 2 hours if hypotension.
5. AHA 2023 class for induced hypertension in DCI (note says "used widely though the trial evidence is weak");
   prophylactic hypervolaemia harmful; statins, magnesium, clazosentan no outcome benefit; tranexamic acid (ULTRA)
   no outcome benefit; phenytoin prophylaxis linked to worse outcome.
6. Hyponatraemia: fludrocortisone or hydrocortisone to limit natriuresis (AHA 2023 wording).
7. Ottawa SAH rule six items and its scope (alert, 15 or over, peaking within 1 hour).
8. Rebleed after rebleeding "kills about half"; screening advice for two or more affected first-degree relatives
   and ADPKD.
9. India block: PM-JAY package coverage of coiling and clipping; ICMR Standard Treatment Workflow for stroke (year);
   visual xanthochromia reading being the norm in Indian labs.

## Review (reviewer agent, 15 Dec 2026)

Confirmed or fixed against sources:
- 2: AHA/ASA 2023: normal high-quality NCCT within 6 hours with no new deficit excludes aSAH (2a); treat the
  aneurysm as early as feasible, preferably within 24 hours (1); coiling in preference to clipping when both suit
  (1, A); transfer to high-volume centres (1); BP control and avoidance of hypotension (no number; the note's "about
  160" is framed as practice, kept).
- 4: nimodipine 60 mg every 4 hours for 21 days, 30 mg every 2 hours if hypotension, confirmed (label, AHA 2023).
- 5: prophylactic hypervolaemia 3: harm; antifibrinolytics 3: no benefit (ULTRA); statins, magnesium not
  recommended; phenytoin to be avoided. FIXED: induced hypertension wording now says AHA 2023 calls it beneficial
  with euvolaemia while the ESO/EANS/ESMINT guideline (Eur Stroke J, May 2026; there is no 2025 ESO SAH guideline)
  found evidence too weak; endothelin antagonists named as a class. ESO 2026 added to sources; it also supports
  nimodipine, coiling and treatment within 24 hours.
- 6: AHA 2023: mineralocorticoids reasonable for natriuresis and hyponatraemia (2a).
- 9: ICMR STW Stroke confirmed as October 2019 (it advises LP when CT is negative).
- No contradiction with ich-intracerebral-haemorrhage or the stroke-* notes.

Still uncertain: 8 (rebleed mortality "about half" is a textbook figure); 9 (PM-JAY package names for coiling and
clipping not checked package by package).

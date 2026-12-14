# Media plan: peri-acute-pericarditis (topic 1 of 2: acute and recurrent pericarditis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed,
no video. No active lesson here: the chapter's one lesson (tamponade) sits in `peri-effusion-constriction`.

- `h-peri-causes`: none. Causes are a list and a table; no single picture teaches them.
- `h-peri-diagnosis`: one picture, placed. `b-peri-ecg-image`, after `b-peri-ecg-stages`: a real 12-lead ECG of stage 1
  pericarditis with arrows on PR depression and ST elevation in II, aVF, V5, V6 and the mirror image in aVR (kind scan).
  Why: the widespread concave ST elevation with PR depression is a visual pattern that exams show as a strip.
- `h-peri-treatment`: none. Doses are a table; a picture would add nothing.
- `h-peri-recurrent`: none. The treatment ladder is a numbered list; a flowchart would repeat it.
- `h-peri-injury`: none. Timing is a table; no picture shows Dressler better than words.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| peri-ecg-acute-pericarditis | https://pmc-oa-opendata.s3.amazonaws.com/PMC13797562.1/reports-09-00371-g001.webp | ECG of acute pericarditis: widespread ST elevation with PR depression (Figure 1) | ECG: Reports (MDPI) 2026;9(4):371, CC BY 4.0, via PMC | 4bfc5004dc03e40fc2bde48d3f243aa7003ec23fcc840d5485c9581c0d4df720 |

Licence checked in the PMC open-data JSON (`license_code` "CC BY"); 1600 x 748 px; no faces or brand names.

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 270; `source.pages` is the whole chapter, 2019 to 2024. No block-level pages, figure
  numbers or quotations. Guidelines: ESC 2025 myocarditis and pericarditis guideline (confirmed to exist, published
  2025; IMPS terminology, colchicine class I, IL-1 blockers class I for recurrent steroid-dependent disease), with ESC
  2015 pericardial guideline for points 2025 carries over (triage features, doses).
- Scope: acute pericarditis, recurrence and IL-1 blockers, post-MI and post-pericardiotomy. Left to topic 2: effusion,
  tamponade, constriction, TB pericarditis in depth (only flagged here as the Indian first suspicion).
- Consistent with `stemi-complications-secondary` (early pericarditis days 1 to 4, Dressler 1 to 8 weeks, aspirin and
  colchicine, avoid other NSAIDs and steroids after MI).

## Verify

1. ESC 2025 diagnostic criteria: written as the 2015 "2 of 4" with CRP and CT/MRI inflammation as supportive, and
   "2025 gives these more weight". A secondary review describes 2025 as "typical pain plus more than one supportive
   criterion (rub, ECG, CRP, effusion, CMR)"; check the primary text and reword if 2025 formally changed the rule.
2. Colchicine dosing 0.5 mg once daily under 70 kg, twice daily at 70 kg or more, no loading dose; 3 months first
   episode, 6 months recurrence (ESC 2015; 2025 per secondary review keeps "at least" 3 and 6 months).
3. Aspirin 750 to 1,000 mg every 8 h and ibuprofen 600 mg every 8 h with tapers (ESC 2015 table).
4. Recurrence "about 15 to 30%" after a first episode without colchicine, "up to half" after a first recurrence.
5. ESC 2025 class of recommendation for IL-1 blockers (stated as "strong recommendation"); anakinra 100 mg daily;
   rilonacept weekly (RHAPSODY); AIRTRIP for anakinra.
6. Exercise restriction wording is deliberately general; 2025 is said to advise at least a month of rest; check
   before adding numbers.
7. COPPS "roughly halved" post-pericardiotomy syndrome; post-pericardiotomy incidence left as "common".
8. ST/T ratio in V6 above 0.25 favouring pericarditis.
9. "Fever above 38 °C is not typical of viral pericarditis" (ESC 2015 lists it as a major high-risk feature).
10. India block: INDEX-TB cited for the TB-first approach; no Indian incidence figures given.

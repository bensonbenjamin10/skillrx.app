# Media plan: polycystic kidney disease and other inherited cystic disorders (chapter 315, topic 1 of 1)

One line per level-1 section (`docs/agents/content-media.md` §1). One picture placed, no video. This topic holds the
chapter's one active lesson, `b-pkd-lesson` (sort markers of rapid progression, choose tolvaptan with its monitoring,
act on an ALT rise): 3 steps, 5 minutes.

- `h-pkd-adpkd`: none. A list and a table; a picture of hepatomegaly or a flank mass would add little.
- `h-pkd-diagnosis`: `b-pkd-ct-image`, coronal CT of bilateral polycystic kidneys, after the Pei table.
- `h-pkd-treat`: none; the active lesson teaches the tolvaptan decision.
- `h-pkd-others`: none placed. Wanted (CC BY): a CT urogram of medullary sponge kidney ("paintbrush"), or a CT of
  angiomyolipoma with fat density, after `b-pkd-others-table`. Not searched within the time cap.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pkd-adpkd-coronal-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13716153.1/cureus-0018-00000117085-i02.webp | Polycystic kidneys on coronal non-contrast CT of the abdomen (Figure 2) | CT: Cureus 2026;18(9):e117085, CC BY 4.0, via PMC | abd50f08e8d1d856d0334649311ac28bbb65a6601c3ac0c8cf6947a7a7330746 |

1600 × 1327 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Non-contrast coronal
CT of the abdomen. Red circles: polycystic kidneys."

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 315; `source.pages` is the whole chapter, 2350 to 2356. No block-level pages, figure
  numbers or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Cross-refers in substance to `ckd-staging-progression` (BP target, RAS blockade) and `ktx-kidney-transplant`
  (living related donors).
- Tuning: 4 sections, 38 blocks, 8 questions (2 per section), 18 cards (5, 4, 4, 5), 1 lesson, 1 picture.

## Verify

1. PKD1 about 78%, PKD2 about 15%; median kidney failure PKD1 mid-50s, PKD2 about 20 years later; prevalence 1 in 400
   to 1 in 1,000; minor genes (GANAB, DNAJB11, IFT140, ALG9).
2. Intracranial aneurysm prevalence 9 to 12%; KDIGO 2025 screening indications.
3. Unified Pei ultrasound criteria and the MRI thresholds (more than 10 cysts diagnostic, fewer than 5 excludes, ages
   16 to 40).
4. KDIGO 2025 wording on tolvaptan (adults, eGFR 25 or more, risk of rapid progression), genetic testing indications,
   BP target 110/75 at 18 to 49 with eGFR over 60, water intake advice, sodium under 2 g a day.
5. Rapid progression markers: Mayo 1C to 1E; eGFR fall of 3 or more a year; length over 16.5 cm before 45; PROPKD
   over 6.
6. TEMPO 3:4 (TKV growth about halved) and REPRISE (difference about 1.3 mL/min/1.73 m² a year).
7. Tolvaptan liver rule: ALT monthly for 18 months then 3-monthly; stop above 3 times ULN; dosing 45/15 to 90/30.
8. Urine volumes on tolvaptan "5 to 7 litres a day".
9. Tolvaptan availability and indication in India (generic, hyponatraemia): confirm CDSCO status for ADPKD.
10. ADTKD gene features (UMOD, MUC1, REN, HNF1B); belzutifan for VHL tumours; TSC2/PKD1 contiguous gene syndrome.
11. Image: the source calls the CT non-contrast; the alt text avoids "enhancing".

### Reviewer check (15 Dec 2026), against the KDIGO 2025 ADPKD executive summary (Kidney Int 2025;107:234-254)

- Confirmed: MRI >10 cysts diagnoses, <5 excludes (16 to 40); tolvaptan for adults with eGFR ≥25 at risk of rapid
  progression; rapid markers MIC 1C-1E, eGFR fall ≥3/year over 3 to 5 years, PROPKD >6; pooled eGFR difference 1.3
  mL/min/1.73 m²/year; LFTs monthly for 18 months then 3-monthly; start 45/15 mg; cyst infection 4 to 6 weeks of antibiotics;
  water at least 2 to 3 L/day with eGFR ≥30; prevalence about 1 per 1000 by genetics.
- Fixed: BP target is ≤110/75 on home readings for ages 18 to 49 with CKD G1-G2 (KDIGO 2025 recommends, not suggests);
  HALT-PKD enrolled ages 15 to 49; ≥50 or G3-G5 systolic <120. Aneurysm screening indications rewritten to KDIGO 2025
  (personal SAH, or family history of ICA, SAH or unexplained sudden death; discuss for de novo or unknown family history,
  before major surgery, transplant work-up or pregnancy, on request); "high-risk job" removed. Bosniak III-IV wording no
  longer says "usually removed". Memory cue "one decade earlier" corrected to two decades.
- Still uncertain: 9 (CDSCO status of tolvaptan for ADPKD); text claims only hyponatraemia use.

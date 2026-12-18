# Media plan: Insulin in practice (Harrison's 21e ch. 404, topic 1 of 1)

One topic for the chapter (pages 3104 to 3119). Type 2 drug choice is in `dm-type2-treatment` and DKA in
`diabetic-ketoacidosis`; hypoglycaemia causes and work-up in `hypogly-approach`. This note cross-refers to them and
covers type 1 and insulin regimens, insulin pharmacology, hypoglycaemia in insulin users, CGM and time in range, pumps
and AID, inpatient and perioperative glucose, sick days, Ramadan and India insulin access. 0 pictures, no video,
1 active lesson (`b-dmx-lesson`, the chapter's only lesson: working out a basal-bolus regimen and adjusting it).

- `h-dmx-t1`: none. The insulin table and the lesson teach better than a picture. Wanted later: lipohypertrophy of the
  abdomen (no face), from an open-licence source.
- `h-dmx-hypo`: none; the levels and treatment are words and numbers.
- `h-dmx-tech`: none placed. Wanted later: an ambulatory glucose profile (AGP) report showing time in range bands,
  ideally redrawn as our own schematic (no device brand names).
- `h-dmx-hosp`: none; the lesson carries the worked case.
- `h-dmx-india`: none. Wanted later: U-40 versus U-100 syringe markings, as our own drawing (no brands).

Picture search: Europe PMC returned HTTP 503 on every try on 17 Dec 2026 (about 4 minutes of polling), so no new
pictures could be found. Shipped without.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| insulin-lipohypertrophy-abdomen | https://pmc-oa-opendata.s3.amazonaws.com/PMC11447759.1/gr1.jpg | Severe periumbilical insulin lipohypertrophy before and after site rotation (Figure) | Photo: AACE Clin Case Rep 2024;10(5):214-215, CC BY 4.0, via PMC | 5398e8ceb75a86af27060cf8f9aa1f49ac76c131d64ff0c93f8e0f4eeed26730 |

Added by the reviewer (17 Dec 2026): `b-dmx-lipo-image` after `b-dmx-sites`. 776 x 418, licence_code "CC BY" in the S3 .json; found via OpenAlex (Europe PMC still 503). No face and no device brand visible; panel B is two HbA1c results only. New to the library (sha256 not used by any other note). No CGM/AGP figure placed: open AGP figures carry device brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 404; `source.pages` is the whole chapter. Guidelines cited by name only.
- 5 sections, 43 blocks, 10 questions, 20 cards, 1 lesson (4 steps).

## Verify

1. Insulin action times in `b-dmx-insulins` (onset, peak, duration ranges; degludec over 40 h; U-300 over 24 h).
2. Starting TDD 0.4 to 0.6 units/kg; rules of 500 and 1800.
3. Teplizumab: delay about 2 years, age 8 and over, stage 2.
4. ADA 2026 wording: glucagon for all on insulin or at high risk of level 2/3; CGM recommendations (onset of type 1; all on insulin).
5. Dasiglucagon 0.6 mg; driving threshold 90 mg/dL and 45 minutes wait (UK DVLA uses 5 mmol/L and 45 minutes).
6. CGM lag of about 5 to 15 minutes; each 10% TIR roughly 0.5 to 0.8% HbA1c.
7. Inpatient: start insulin at 180 or more; 140 to 180 target; 110 to 140 in selected; 0.3 to 0.5 units/kg start, 0.1 to 0.25 in low-intake/old/CKD.
8. Perioperative: target 100 to 180 within 4 h of surgery; 75 to 80% of long-acting analogue; half NPH; SGLT2i 3 days (ertugliflozin 4); GLP-1 RA multisociety 2024 guidance (continue in most; 24 h liquid diet if high risk).
9. Sick-day ketone thresholds and extra 10% / 20% TDD (ISPAD-style rules).
10. IDF-DAR 2021: type 1 high risk; basal reduction 15 to 30%; break fast below 70 or above 300 mg/dL.
11. NLEM 2022 lists human insulins (and whether glargine was added); NPPA ceiling prices; Kerala Mittayi project scope.
12. In-use insulin about 4 weeks at room temperature; clay-pot storage evidence.

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- Inpatient targets: ADA Standards (Section 16, 2025 onward, carried into 2026) set 140 to 180 mg/dL for the critically ill and 100 to 180 mg/dL for the non-critically ill; 110 to 140 for selected patients. Block `b-dmx-inpt` text, q-dmx-sliding explanation, card 13 and the summary corrected (they said 140 to 180 for ward and ICU).
- The 0.1 to 0.25 units/kg low-risk inpatient start is not in the ADA text; removed. Dose now "based on the home regimen; 0.3 to 0.5 units/kg weight-based start common in the insulin-naive".
- Honeymoon: the usual definition is insulin need below 0.5 units/kg a day (ISPAD), not 0.3; corrected.
- NLEM 2022 added insulin glargine to the human insulins; India block updated.
- Added insulin icodec status: launched in India by Novo Nordisk in July 2026 (Medical Dialogues, Business Today, 9 to 11 Jul 2026); more lows than daily basal in type 1 (ONWARDS 6), so daily basal stays usual.

Verify list, confirmed:
1. Insulin action times: standard pharmacology ranges; accepted.
2. TDD 0.4 to 0.6 units/kg, rules of 500 and 1800: standard teaching; accepted.
3. Teplizumab: FDA 2022, age 8 and over, stage 2, median delay about 2 years (TN-10). Confirmed.
4. ADA: glucagon for everyone on insulin or at high risk; CGM at onset in type 1 and for insulin users; AID for type 1 (2026 adds no C-peptide or autoantibody requirement). Confirmed.
5. Dasiglucagon 0.6 mg; DVLA 5 mmol/L and 45 min. Confirmed.
6. CGM lag and TIR to HbA1c relation: Battelino 2019 consensus; accepted.
7. Inpatient: corrected as above (start at 180 or more, confirmed on two readings in 24 h; SC basal 2 h before stopping IV insulin confirmed).
8. Perioperative: 100 to 180 within 4 h of surgery, 75 to 80% long-acting analogue or half NPH, confirmed in ADA Section 16 (new Rec 16.5 in 2026). SGLT2i 3 days (ertugliflozin 4) and the 2024 multisociety GLP-1 RA guidance confirmed.
9. Sick-day ketone rules: ISPAD 2022 Table 1A gives +10% TDD for ketones 0.6 to 1.4 and +20% for 1.5 to 2.9 when glucose is above 14 mmol/L (250 mg/dL); lower (5 to 10%) at lower glucose. Note's numbers fit its 250 mg/dL trigger; kept.
10. IDF-DAR 2021: type 1 high risk; break fast below 70 or above 300 mg/dL confirmed; basal reduction 15 to 30% accepted.
11. NLEM 2022: corrected (glargine added). NPPA ceiling prices, Mittayi project: accepted.
12. In-use insulin 4 weeks at room temperature: accepted.
Consistency: hypoglycaemia levels, glucagon, CGM targets, SADMANS and SGLT2i 3 days match dm-type2-treatment and hypogly-approach; DKA cross-refs consistent with diabetic-ketoacidosis.

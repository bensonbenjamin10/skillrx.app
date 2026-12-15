# Media plan: dm-type2-treatment (topic 2 of 2: treating type 2 diabetes)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No pictures, no
video. This topic holds the chapter's one active lesson (`b-dmt-lesson`, type 2 diabetes after an MI: sort drugs by
proven heart or kidney benefit, choose the add-on, order the start of basal insulin, treat the first low), closing the
insulin section.

- `h-dmt-goals`: none. Targets are a table; a CGM ambulatory glucose profile would help explain time in range, but no
  open-licence one that teaches it cleanly was found in the time cap. Candidate for a Decode-style redraw.
- `h-dmt-drugs`: none. Drug choice is the algorithm `b-dmt-algorithm` and the table `b-dmt-drugs`; drug pictures
  would be decorative.
- `h-dmt-insulin`: none; the active lesson teaches the sequence. An insulin titration chart would duplicate it.
- `h-dmt-india`: none. Cost and practice are text.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 403 (pages 3094 to 3103, the whole chapter range); management is added by the
  brief for this chapter (in the print it sits in ch 404). Written in our own words. Guidelines: ADA Standards of
  Care 2026, ADA/EASD consensus 2022, RSSDI 2022, KDIGO 2022, IDF-DAR 2021.
- Cross-refers to `diabetic-ketoacidosis` (ch 405) for euglycaemic DKA and sick-day ketones; does not teach DKA.
  Diagnosis and classification are in `dm-diagnosis-types`.
- Tuning: 4 sections, 39 blocks, 9 questions (2, 3, 3, 1), 17 cards (4, 5, 5, 3), one lesson of 4 steps, 6 minutes.
  Warm-up: `q-dmt-hf`, `q-dmt-hypo`.

## Verify

1. ADA 2026 Section 9 wording: SGLT2i and/or GLP-1 RA "independent of HbA1c and metformin use"; combination if HbA1c
   1.5% or more above target; GLP-1 RA preferred before insulin; any 2026 changes (MASLD, HFpEF with GLP-1 RA or
   tirzepatide, CGM in type 2 on any therapy).
2. ADA 2026 targets: CGM older or high-risk targets (over 50% in range, under 1% below 70); LDL below 70 and below 55.
3. Metformin eGFR rules (FDA label: do not start 30 to 45, contraindicated below 30); "at most 1 g a day at 30 to 45"
   is KDIGO 2022 practice advice; contrast hold at eGFR 30 to 60.
4. SGLT2i: start down to eGFR 20 (KDIGO 2022); stop 3 days before surgery, ertugliflozin 4 (FDA 2022 label change).
5. SOUL (oral semaglutide, MACE reduction, NEJM 2025); FLOW (NEJM 2024); tirzepatide weight loss "10% to 15%" in type
   2 diabetes (SURMOUNT-2 about 13 to 15%).
6. Basal start 10 units or 0.1 to 0.2 units/kg; titrate 2 units every 3 days; over-basalisation above 0.5 units/kg and
   bedtime-to-morning differential 50 mg/dL or more (ADA Section 9).
7. Glucagon doses (1 mg IM or SC; 3 mg nasal); IV dextrose amounts.
8. Sulfonylurea hypoglycaemia recurrence "24 to 72 hours"; octreotide for recurrence.
9. DiRECT: remission about 46% at a year, 86% with 15 kg or more; diet 825 to 853 kcal/day for 3 to 5 months.
10. Metabolic surgery BMI 30 (27.5 in Asian people) per ADA 2026.
11. RSSDI 2022 points: early combination; prefer gliclazide or glimepiride over glibenclamide; premixed insulin
    acceptable.
12. NP-NCD free drugs list (metformin, glimepiride, insulin); generic empagliflozin (patent expiry 2025) and
    semaglutide (Indian patent ending March 2026) wording.
13. IDF-DAR 2021 fasting advice: basal insulin reduction 15 to 30%; break the fast below 70 or above 300 mg/dL.
14. Lesson step 1: sitagliptin placed in "glucose only" (TECOS neutral); acarbose likewise.

## Verify: reviewer (15 Dec 2026)

- 1: FIXED. ADA 2026 recommends a GIP/GLP-1 dual agonist with HF benefit (tirzepatide, SUMMIT) for type 2 diabetes with
  symptomatic HFpEF; GLP-1 or GIP/GLP-1 for MASLD (Healio, 8 Dec 2025, summary of 2026 Standards). The HF branch of
  `b-dmt-algorithm` now says tirzepatide or semaglutide for symptomatic HFpEF with obesity. Combination at HbA1c 1.5%
  above goal and GLP-1 RA before insulin: unchanged.
- 2: CGM older/high-risk (over 50% TIR, under 1% below 70); LDL below 70 and below 55: confirmed (ADA 2026 sections 6, 10).
- 3, 4: metformin (FDA label; KDIGO 2022 1 g/day at 30 to 44) and SGLT2i (start to eGFR 20; stop 3 days, ertugliflozin
  4 days before surgery, FDA 2022): confirmed.
- 5: SOUL NEJM 2025, FLOW NEJM 2024, SURMOUNT-2 12.8% to 14.7%: confirmed.
- 6, 7, 8: ADA Section 9 and Section 6 basal start, titration, over-basalisation, glucagon 1 mg / nasal 3 mg: confirmed.
- 9: DiRECT 46% at 12 months, 86% with 15 kg or more, 825 to 853 kcal for 12 to 20 weeks: confirmed.
- 10: ADA metabolic surgery BMI 30 (27.5 Asian) considered: confirmed.
- 12: FIXED. Semaglutide Indian patent expired 20 March 2026 and generics launched (Business Today, 19 and 20 Mar 2026);
  text now says generics are on sale since then. NP-NCD free drug list wording left general.
- 13: IDF-DAR 2021: basal reduction 15% to 30%; break fast below 70 or above 300 mg/dL: confirmed.
- 11, 14: consistent with RSSDI 2022 and TECOS; not re-verified online.
- Consistency with `diabetic-ketoacidosis`: euglycaemic DKA, ketone checks whatever the glucose, continue basal insulin:
  consistent.

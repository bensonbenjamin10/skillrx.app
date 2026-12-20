# Media plan: mitral stenosis, AF, anticoagulation, PTMC and pregnancy (MS topic 2 of 2)

Harrison's 21e ch. 263 (pp. 1991-1994). No pictures placed, no video, no active lesson.

- `h-msm-medical`: none. Follow-up intervals are a table; drugs a list.
- `h-msm-af`: none. Anticoagulation choice is a decision, taught by text, a trap and INVICTUS; a TOE still of LA
  appendage thrombus would fit but belongs better with PTMC (see next).
- `h-msm-intervention`: picture `b-msm-ptmc-img` after `b-msm-ptmc` (picture pass, 18 Dec 2026): fluoroscopy frame of
  the balloon inflated across a rheumatic mitral valve with its hourglass waist (JACC Case Rep 2024, CC BY-NC-ND 4.0,
  so licence agreement, LEGAL-PENDING). A TOE of LA appendage thrombus remains a candidate.
- `h-msm-pregnancy`: none. Risk table and numbered plan carry it; a picture would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ptmc-balloon-waist-fluoro | https://pmc-oa-opendata.s3.amazonaws.com/PMC11551964.1/gr3.jpg | Fluoroscopy, balloon inflated across a stenosed rheumatic mitral valve with a waist (Figure 3) | Fluoroscopy: JACC Case Rep 2024;29(20):102624, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | acb6db2975e5f0aa2d73dfdd0679e59ff121ff3e35c9da79a97e1068818c3a9b |

Licence read from the PMC S3 .json: license_code "CC BY-NC-ND" (4.0), so the agreement route (LEGAL-PENDING). Size 664 x 544. No face, no brand name.

## Drafting notes (builder, 14 Dec 2026)

- `source.pages` is the chapter's whole range. Grading thresholds and Wilkins are taught in `ms-diagnosis`; this topic
  repeats only "1.5 cm² or less" and "Wilkins 8 or less", worded the same.

## Verify

1. ESC/EACTS 2025 VHD: VKA recommended and NOACs not recommended in AF with moderate-severe MS; anticoagulation in
   sinus rhythm with prior embolism or LA thrombus (I), consider with dense spontaneous echo contrast or enlarged LA.
   Check the 2025 text and thresholds (2021 used LA diameter over 50 mm / volume over 60 mL/m²; omitted here).
2. INVICTUS (Connolly SJ et al., NEJM 2022;387:978-88): about 4,565 patients, rivaroxaban inferior for the composite;
   more deaths; no difference in major bleeding; most had MS; large Indian enrolment.
3. "Valvular AF" definition: moderate-severe MS or mechanical valve (ESC, 2023 ACC/AHA AF). DOAC allowed with
   bioprosthesis after 3 months (ESC).
4. Asymptomatic PTMC triggers: PASP over 50 mmHg (ACC/AHA 2a); ESC IIa list (embolism, dense SEC, new or paroxysmal
   AF, PASP over 50, major surgery, pregnancy desire). Check ESC 2025 for changes.
5. Echo intervals (ACC/AHA 2020): MVA over 1.5 every 3-5 y; 1.0-1.5 every 1-2 y; under 1.0 yearly.
6. Pregnancy (ESC 2025 pregnancy, 2018): mWHO mild II-III, moderate III, severe IV; intervention before pregnancy
   recommended under 1.0 cm² and to be considered under 1.5 cm²; PTMC in pregnancy for NYHA III-IV or PASP 50 or
   more, after 20 weeks; switch warfarin to LMWH/UFH at 36 weeks; warfarin 5 mg/day or less lower embryopathy risk.
7. Blood volume up 40-50%, heart rate up 10-20 bpm in pregnancy.
8. India block: REMEDY baseline (Zühlke L, Eur Heart J 2015) and 2-year outcomes (Zühlke L, Circulation 2016):
   anticoagulation underuse in AF; INR control often poor. Acenocoumarol common in India.
9. Closed mitral commissurotomy still used in some Indian centres.
10. Ivabradine for rate in sinus rhythm in MS (ESC).

## Reviewer check (14 Dec 2026, separate agent)

Sources read: 2025 ESC/EACTS VHD guideline full text (§10.2, Fig. 14, Table 8, Rec. Table 8); 2025 ESC pregnancy
guideline full text (§12.5.1.1, Rec. Table 18, mWHO 2.0 table).

- Confirmed (ESC 2025 VHD): VKA INR 2-3 in AF; **DOACs avoided at MVA 2.0 cm² or less** (added to text, trap, card,
  summary); OAC in sinus rhythm after embolism or LA thrombus, consider with dense SEC or LA over 50 mm / over 60 mL/m²;
  ivabradine listed among rate drugs; asymptomatic PMC IIa with high embolic risk (embolism, dense SEC, new or
  paroxysmal AF) or decompensation risk (SPAP over 50, major non-cardiac surgery, pregnancy wish); PMC may be considered
  at MVA over 1.5 if symptoms unexplained; LAA thrombus: OAC 1-3 months then repeat TOE (fixed "some weeks").
- Confirmed: INVICTUS (NEJM 2022) n 4,565; composite wording fixed to "death from vascular or unknown causes".
- Fixed (ESC 2025 pregnancy): intervention before pregnancy now **recommended at MVA under 1.5 cm² (class I)**, was
  under 1.0 (2018); **caesarean preferred in severe MS and refractory HF**: delivery plan, trap, card, summary
  updated. mWHO 2.0: mild MS II-III, moderate III, severe IV (unchanged); caption notes that pregnancy "moderate"
  (1.0-1.5) is "severe" in valve guidelines. PMC in pregnancy IIa for severe symptoms or SPAP over 50; warfarin 5 mg
  or less low embryopathy risk; switch at 36 weeks: confirmed.
- Still uncertain: "ideally after 20 weeks" for PMC in pregnancy is 2018 ESC advice, not restated in 2025.
- Echo intervals table is ACC/AHA 2020 (ESC 2025: severe yearly, moderate every 2-3 years); labelled as such.

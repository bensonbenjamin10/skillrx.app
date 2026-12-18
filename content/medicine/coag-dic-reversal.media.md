# Media plan: DIC, vitamin K, liver disease and reversing anticoagulants (topic 2 of 2, ch. 116)

1 picture (picture pass, 18 Dec 2026), no video, 1 active lesson (`b-cod-lesson`, a brain bleed on warfarin; the only lesson in
chapter 116).

- `h-cod-dic`: `b-cod-pf-photo` after `b-cod-dic-what`: purpura fulminans in pneumococcal sepsis with DIC (arm, legs,
  buttocks; black retiform purpura, bullae, sloughing, digital necrosis). Teaches that DIC clots as well as bleeds.
  No open-licence 20WBCT tube photo found (OpenAlex hits were flowcharts).
- `h-cod-vitk`: none. Mechanism and timing are text.
- `h-cod-liver`: none. A viscoelastic trace would need a labelled redraw; not worth a slot.
- `h-cod-reversal`: none. The table and the lesson teach it.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| purpura-fulminans-pneumococcal | https://pmc-oa-opendata.s3.amazonaws.com/PMC6993916.1/1373_Fig2.jpg | Purpura fulminans in pneumococcal sepsis, arm, legs and buttocks (Figure 2) | Photo: Eur J Case Rep Intern Med 2019;7(1):001373, CC BY-NC 4.0, via PMC (licence agreement, LEGAL-PENDING) | 37dcd8e520b5de5a61ae45bade4450a7a15712ad84c1cc06890dd33a5d61053d |

Licence from the PMC S3 .json: license_code "CC BY-NC" (XML: by-nc/4.0), so the agreement route (LEGAL-PENDING). Size 791 x 270 (three panels side by side). LOOKED at it: no face, no brand name, no identifier. Not used by any other note (sha256 grep).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 116, pages 910 to 918.
- Cross-references in text: `cirrhosis-complications` (variceal bleeding), `vte-treatment` and
  `af-stroke-prevention` (choosing and dosing anticoagulants). Consistent with `haemolysis-microangiopathic-acquired`
  (DIC versus TTP by clotting screen).

## Verify

1. ISTH overt DIC score: fibrin marker moderate 2, strong 3; PT under 3 s 0, 3 to 6 s 1, over 6 s 2; fibrinogen
   below 1 g/L 1; 5 or more overt.
2. DIC product thresholds (ISTH/BCSH): platelets below 50 if bleeding, 10 to 20 if not; plasma 15 to 30 mL/kg;
   fibrinogen below 1.5 g/L.
3. 20WBCT method and 6-hourly antivenom repeat (MoHFW STG 2017); NAPSE launched 2024 (name and year).
4. Vitamin K at birth: 1 mg IM, 0.5 mg if under 1,000 g (IAP/NNF); late VKDB "about half intracranial".
5. AGA 2021 cirrhosis thresholds (platelets about 50, fibrinogen about 1.2 g/L).
6. Warfarin table: INR 4.5 to 10 no routine vitamin K; INR 10 or more oral vitamin K 2.5 to 5 mg (ACCP 2012);
   4F-PCC 25 to 50 IU/kg by INR; FFP 15 mL/kg.
7. Idarucizumab 5 g; andexanet or 4F-PCC 50 IU/kg for Xa inhibitors (ACC 2020 ECDP); protamine 1 mg per 100 units.
8. "Acenocoumarol used as often as warfarin in India": soften or cite an Indian anticoagulation study.

### Reviewer (15 Dec 2026, separate agent)

- Item 1 fixed: ISTH SSC 2025 update (Iba et al, J Thromb Haemost 2025) scores D-dimer above 3 x ULN as 2 and above
  7 x ULN as 3; PT 3 to under 6 s 1, 6 s or more 2; platelets and fibrinogen unchanged; 5 or more overt. Table, card
  and `q-cod-isth` (stem now gives D-dimer as 10 x ULN; distractor B explanation was arithmetically wrong, fixed).
  SIC score (platelets, INR, SOFA) for sepsis added to `b-cod-trend`. No 2025 ISTH sepsis-DIC treatment guideline
  with specific anticoagulant recommendations found; treatment text kept general.
- Item 2 kept (BCSH 2009 thresholds). Item 3: MoHFW STG Snake Bite dated August 2017 (2 mL, clean dry glass tube,
  repeat 6 hours after ASV) confirmed; NAPSE launched 12 March 2024 (NCDC). Item 4 kept (IAP/NNF).
- Item 5 fixed: AGA update is 2019 (O'Leary et al, Gastroenterology 2019): platelets above 50,000, fibrinogen above
  120 mg/dL; AASLD 2021 also against routine plasma.
- Item 6 confirmed: ACCP 2012 and ASH 2018 (Witt et al, Blood Adv 2018, rec 16 and 17): no vitamin K for INR 4.5 to 10
  without bleeding; 4F-PCC over plasma plus IV vitamin K for life-threatening bleeding. IV vitamin K timing reworded
  (starts within hours, full by 12 to 24 hours) in text, trap, summary and two explanations.
- Item 7: idarucizumab 5 g, PCC 50 IU/kg, protamine confirmed. Andexanet withdrawn from the US market December 2025
  (FDA: excess thrombosis in ANNEXA-I; AABB news 23 Dec 2025), still licensed in the EU (G-BA assessment January 2026);
  text, card and summary now put 4F-PCC first and andexanet "where licensed".
- Item 8 softened: acenocoumarol "widely used, in many valve clinics more than warfarin" (93% of 91 valve-thrombosis
  patients in Bengaluru, Medicine 2019, doi 10.1097/MD.0000000000014365). "Superwarfarin a common poisoning in India"
  removed (unverified; zinc and yellow phosphorus dominate).
- Consistency: `vte-treatment` (protamine, idarucizumab), `af-stroke-prevention` (andexanet or PCC) and
  `snake-asv-treatment` (6-hourly 20WBCT) agree. `af-stroke-prevention` does not mention the US andexanet withdrawal.

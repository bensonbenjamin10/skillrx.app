# Media plan: Transfusion reactions and transfusion-transmitted infection (topic 2 of 2, ch. 113)

One line per level-1 section: what media it wants, or none and why. 1 picture placed, no video, 1 active lesson
(`b-trr-lesson`, TRALI or TACO, the only lesson in chapter 113).

- `h-trr-first`: none. The steps are a numbered list; the reactions a table.
- `h-trr-haem`: none. A spherocyte smear exists in the library (`haemolysis-approach-inherited`) but teaches
  hereditary spherocytosis, not a transfusion reaction; red urine photos found none under CC BY.
- `h-trr-lung`: one picture. After `b-trr-trali`: `b-trr-trali-image`, chest film with bilateral infiltrates and a
  normal-sized heart after FFP with donor anti-HLA antibodies (kind: scan). The case had overlapping anaphylaxis, which
  the caption says.
- `h-trr-late`: none. Iron overload MRI would teach but is covered in `hb-thalassaemia`.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| trali-cxr-bilateral-infiltrates | https://pmc-oa-opendata.s3.amazonaws.com/PMC13627637.1/40981_2026_867_Fig2_HTML.webp | Chest radiograph with bilateral infiltrates after transfusion, possible TRALI (Figure 2) | Radiograph: JA Clin Rep 2026;12:32, CC BY 4.0, via PMC | 37d4d5c3933295c59800954c92a0d6e0f50e0fb6be1b5941cadeb17fe59a27d7 |

licence_code "CC BY" in the PMC OA S3 metadata; 1600 x 1757 px; no face or brand name (a black box covers the corner label).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 113, pages 884 to 896 (whole chapter). No block-level pages or figure numbers.
- Scope: acute reactions, haemolytic, febrile, allergic, TRALI, TACO, TA-GVHD, PTP, iron, infection testing and NAT.

## Verify

1. TRALI within 6 hours (Vlaar 2019 redefinition); TACO within 12 hours (ISBT 2019 criteria).
2. "TACO now one of the commonest causes of transfusion-related death" (SHOT, FDA reports).
3. TACO prevention rate "about 1 mL/kg/hour".
4. Delayed haemolysis window "3 to 14 days".
5. Febrile reaction definition: rise of 1 °C or more to 38 °C or above.
6. Anaphylaxis adrenaline 0.5 mg IM; anti-haptoglobin mainly in East Asian recipients.
7. Premedication does not prevent febrile or allergic reactions (Cochrane and RCT evidence).
8. TA-GVHD onset 1 to 2 weeks, mortality above 90%.
9. Iron 200 to 250 mg per unit; iron load after about 20 units.
10. India: five mandatory tests (Drugs and Cosmetics Rules, Schedule F Part XII-B); NAT not mandatory nationally;
    ID-NAT yield "about 1 in 1,000 to 3,000" seronegative donations (check a specific Indian study, e.g. Asian J Transfus Sci).
11. Haemovigilance Programme of India run by IPC with NIB (check current owner wording).

## Verify: reviewer findings (15 Dec 2026)

1. Confirmed: TRALI within 6 hours (Vlaar, Transfusion 2019); TACO within 12 hours (ISBT 2018/2019 criteria).
2. Confirmed: TACO among the leading causes of transfusion-related death (SHOT annual reports; FDA fatality reports).
3. Kept with "about": 1 mL/kg/hour for at-risk patients (SHOT/BSH practice advice, not a trial result).
4, 5, 7, 8, 9. Confirmed (BSH 2023 acute reactions guideline; ISBT definitions).
6. Confirmed: adrenaline 0.5 mg IM in adults; anti-haptoglobin reported mainly in East Asian recipients.
10. Five mandatory tests confirmed. **Fixed**: NAT yield now "about 1 in 2,000 to 3,000" with named studies (Chigurupati and
    Murthy, Asian J Transfus Sci 2015: 1 in 2,000, all HBV; Jain et al, ISRN Hematol 2012: 1 in 2,972, all HBV).
11. **Fixed**: HvPI is run by the National Institute of Biologicals within the Pharmacovigilance Programme of India.

Picture caption check: read the source (PMC13627637). FFP from a donor with anti-HLA class I and II antibodies; echo with no
raised left atrial pressure; NT-proBNP 45 to 22 pg/mL; tryptase rose; authors could not exclude anaphylaxis-associated
pulmonary oedema. Caption reworded to say exactly that; sha256 of the S3 file matches.

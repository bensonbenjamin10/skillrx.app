# Media plan: antiphospholipid syndrome (ch. 357, topic 1 of 1)

Harrison's 21e, chapter 357; `source.pages` 2749 to 2750 (whole chapter; 2 pages, one topic). No block-level pages,
figure numbers or quotations. 0 pictures placed, no video, 1 active lesson (the chapter's only one).

- `h-aps-what`: one picture, `b-aps-livedo-image` after `b-aps-clinical` (picture pass, 18 Dec 2026): livedo
  racemosa and retiform purpura on both legs (JAAD Case Rep 2026, CC BY 4.0). The case was cholesterol emboli with
  antiphospholipid antibodies negative; the caption says so and uses it for the sign, which APS shares. No clear APS
  case of 640 px or more was found (earlier candidates: PMC12927911 600 px, PMC13105448 579 px, PMC12821792 faint;
  PMC13818499 is faint and CC BY-NC-ND).
- `h-aps-dx`: none. Tests and the 2023 criteria are a list and a table.
- `h-aps-tx`: none; the active lesson `b-aps-stroke-lesson` (confirm persistence, reveal triple positivity, choose
  warfarin over rivaroxaban, plan pregnancy).
- `h-aps-preg-caps`: none. Pregnancy plan is a table, CAPS an algorithm; a CAPS photo would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| livedo-racemosa-legs-retiform | https://pmc-oa-opendata.s3.amazonaws.com/PMC13781618.1/gr1.webp | Livedo racemosa and retiform purpura on the legs, dusky toes (Figure 1) | Photo: JAAD Case Rep 2026;78:132-4, CC BY 4.0, via PMC | 824af3cc5a266e9cd4822a503c48c26e626d987c70e7d724aca533d5207b2707 |

## Drafting notes (builder, 15 Dec 2026)

- Tuning: 4 sections, 36 blocks, 8 questions (2, 2, 2, 2), 17 cards (5, 4, 4, 4), 0 pictures, 1 lesson.

## Verify

1. ACR/EULAR 2023 weights as tabled (Barbhaiya et al., Arthritis Rheumatol / Ann Rheum Dis 2023): VTE 1 or 3;
   arterial 2 or 4; microvascular suspected 2, established 5; obstetric items 1, 1, 3, 4; valve thickening 2,
   vegetation 4; thrombocytopenia 20 to 130 × 10⁹/L 2; LA once 1, persistent 5; IgM only 1, moderate IgG 4, high
   IgG 5, high IgG both 7; entry within 3 years; 3 + 3 to classify. Check the question `q-aps-iso-igm` scoring.
2. aPL in SLE "about a third to two fifths".
3. EULAR 2019 (Tektonidou et al., Ann Rheum Dis 2019): arterial INR options; recurrence options; DOAC wording
   (avoid in triple positivity and arterial events; possible in those already on one / unable to take warfarin).
4. TRAPS (Pengo, Blood 2018): stopped early; 7 thromboembolic events (4 strokes, 3 MIs) on rivaroxaban vs none on
   warfarin; ASTRO-APS (apixaban) excess strokes.
5. Pregnancy: obstetric APS prophylactic LMWH plus aspirin; thrombotic APS therapeutic LMWH; 6 weeks postpartum;
   refractory options (HCQ, low-dose prednisolone, IVIG); "switch before 6 weeks".
6. CAPS: about 1% of APS, mortality "about a third" (CAPS Registry ~37%); triple therapy; rituximab, eculizumab.
7. India block: acenocoumarol use; ICMR-NIIH Mumbai LA testing; FOGSI recurrent pregnancy loss recommendation
   name and content; NLEM 2022 listing of warfarin and heparin. Replace sources with exact titles if found.
8. LA testing interference by DOACs and heparin (ISTH 2020 guidance).

## Review (reviewer agent, 15 Dec 2026)

Confirmed: 1. ACR/EULAR 2023 weights and entry rule as tabled (Barbhaiya et al., Ann Rheum Dis 2023;82:1258-70);
`q-aps-iso-igm` scores 1 + 1, correct; lesson scoring 4 / 5 + 7 correct. 2. aPL in 30 to 40% of SLE. 3. EULAR 2019
(Tektonidou, Ann Rheum Dis 2019;78:1296-304) INR options for arterial and recurrent events. **Fixed**: DOAC row said
"possibly in a patient already stable on a DOAC"; EULAR says DOACs only when target INR cannot be reached despite
adherence or VKA is contraindicated, and patients on rivaroxaban (especially triple positive) should be considered for
a switch to VKA. 4. TRAPS (Pengo, Blood 2018;132:1365-71): 7 events (4 strokes, 3 MIs) vs 0; ASTRO-APS excess strokes;
Ordi-Ros (Ann Intern Med 2019) rivaroxaban more strokes. 5. Pregnancy rows match EULAR 2019. 6. **Fixed** CAPS: CAPS
Registry 441 patients (Rodríguez-Pintó et al., ACR 2016 abstract / Autoimmun Rev 2016): precipitant in 62.7%
(infection 30%), first APS manifestation in 50.6%, mortality 36 to 39% ("about a third" kept). 7. **Fixed** India:
FOGSI source unverified, replaced with MoHFW STG "Management of Recurrent Spontaneous Abortion" (Jan 2017: LA + aCL
testing, low-dose aspirin plus heparin in APS); NLEM 2022 lists warfarin, heparin, enoxaparin (checked in the PDF);
NIIH wording softened to "such as". 8. ISTH 2020 LA guidance: DOAC/VKA/heparin interference, correct.

# Media plan: Pneumocystis pneumonia (Harrison's 21e ch. 220, topic 1 of 1)

One topic for the chapter (pages 1690 to 1694, 5 pages). 1 picture (reused), no video, 1 active lesson
(`b-pjp-lesson`, the chapter's only lesson: non-HIV PJP on a steroid taper, from test to prophylaxis).
Cross-refers to `hiv-opportunistic-infections` and `caninfx-defects-prophylaxis`.

- `h-pjp-who`: none; the HIV versus non-HIV table teaches it.
- `h-pjp-dx`: one picture, `b-pjp-ct-image` after `b-pjp-imaging`: CT with perihilar ground glass before and after
  treatment, in a patient without HIV. **Reused** from `hiv-opportunistic-infections` (same file, sha256 below);
  title and credit copied exactly from that note. Wanted later: Grocott silver stain of BAL showing cysts (search
  was down).
- `h-pjp-rx`: none; tables carry the doses, side effects and alternatives.
- `h-pjp-proph`: none; the lesson carries the case.

Picture search: Europe PMC returned HTTP 503 throughout on 17 Dec 2026.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hiv-pcp-ct-ground-glass | https://pmc-oa-opendata.s3.amazonaws.com/PMC13580520.1/cureus-0018-00000114640-i02.webp | Chest CT: bilateral perihilar ground-glass opacities of Pneumocystis pneumonia, before and after treatment (Figure 2) | CT: Cureus 2026;18(8):e114640, CC BY 4.0, via PMC | ddcb348eaacdea076a2b22121025bea6a3b512f6afc7ee0d46e288bd7753fceb |

Already in the library from `hiv-opportunistic-infections` (1600 x 866, CC BY). Register row appended as a reuse.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 220; `source.pages` 1690 to 1694. 4 sections, 36 blocks, 8 questions, 18 cards, 1 lesson (4 steps).

## Verify

1. Non-HIV mortality about 30 to 50% versus 10 to 20% in HIV.
2. Chest film normal in up to a quarter early.
3. Beta-D-glucan sensitivity about 90%; false-positive list.
4. Lower-dose co-trimoxazole evidence (about 10 mg/kg/day) and the 14 to 21 day non-HIV duration.
5. Steroid regimen and thresholds (PaO2 below 70, A-a 35 or more, within 72 h); non-HIV steroid statement.
6. Prophylaxis thresholds: steroid 20 mg for 4 weeks; EULAR 2022 15 to 30 mg for 2 to 4 weeks; SOT 6 to 12 months.
7. Stopping rules: CD4 above 200 for 3 months; US 100 to 200 with suppressed load for 3 to 6 months.
8. NACO 2021 co-trimoxazole preventive therapy criteria (CD4 350 or below, WHO stage 3 or 4) and stopping rule.
9. Name of an ICMR source on G6PD deficiency prevalence (cited generically).
10. Dapsone plus pyrimethamine plus leucovorin for toxoplasma-positive, CD4 below 100.

## Review (reviewer agent, 17 Dec 2026)

Fixed:
- Lesson step `st-pjp-dose`: "so 2 DS three times a day" did not follow from 1050 to 1400 mg (2 DS TDS is 960 mg). Reworded: 2 DS TDS is the standard adult oral regimen (NIH OI), close to the bottom of the range; IV by weight.
- India block: "malaria-like febrile illnesses" changed to "malaria" (WHO rationale for CPT).

Verify list, confirmed (NIH/CDC/IDSA OI guidelines, ECIL-5 2016, AST IDCOP 2019, EULAR 2022):
1. Mortality 10 to 20% HIV, 30 to 50% non-HIV: accepted.
2. Film normal in up to a quarter early: accepted.
3. Beta-D-glucan high sensitivity, false positives (IVIG, albumin, cellulose dialysis membranes, gauze): confirmed.
4. TMP-SMX 15 to 20 mg/kg/day TMP; 21 days HIV; ECIL-5 allows shorter (14 days) in non-HIV; lower-dose evidence (about 10 mg/kg/day) from meta-analyses, stated as suggestive. Accepted.
5. Steroids PaO2 below 70 or A-a 35 or more, within 72 h, 40 BD x5, 40 OD x5, 20 OD x11: confirmed. Non-HIV: not proven, ECIL-5 does not recommend routinely; consistent.
6. Prophylaxis: prednisolone 20 mg or more for 4 weeks or more; EULAR 2022 above 15 to 30 mg for more than 2 to 4 weeks; SOT 6 to 12 months (AST 2019): confirmed.
7. Stopping: CD4 above 200 for 3 months; 100 to 200 with undetectable load for 3 to 6 months (NIH): confirmed.
8. NACO CPT at CD4 350 or below or WHO stage 3/4: widely cited; the 2021 PDF section could not be read in full here. Still uncertain on the exact NACO stop rule wording.
9. G6PD source cited generically; no specific study named. Accepted.
10. Dapsone plus pyrimethamine plus leucovorin for toxoplasma IgG positive with CD4 below 100: confirmed.
Consistency: thresholds and doses match hiv-opportunistic-infections and caninfx-defects-prophylaxis.

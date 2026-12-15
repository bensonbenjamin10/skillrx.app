# Media plan: peri-effusion-constriction (topic 2 of 2: effusion, tamponade, constriction, TB pericarditis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 3 pictures
placed, no video. This topic holds the chapter's one active lesson (`b-pet-lesson`, tamponade from recognition to
drainage, 5 steps, 6 minutes), closing the echo-and-drainage section.

- `h-pet-tamponade`: two pictures, placed, same patient. `b-pet-alternans-image` (ECG: low voltage and electrical
  alternans, arrows in V1) and `b-pet-cxr-image` (water-bottle silhouette, clear lungs), both after `b-pet-ecg-cxr`.
  Why: alternans and the water-bottle heart are sight-recognition signs that exams show as pictures.
- `h-pet-echo-drain`: none placed. A still echo of RV diastolic collapse teaches poorly (collapse is timing, best as a
  short clip); the candidate found (PMC13827310 Fig 3) shows the effusion but not the collapse clearly, so it was
  not used. Later: a short echo clip of RA and RV collapse if a CC BY video is found. The lesson covers the drainage steps.
- `h-pet-constriction`: none placed. Candidate CT with subtle unlabelled calcification (PMC13674810 Fig 1) rejected as
  not readable at phone size. Later: a lateral chest X-ray with pericardial calcification, or a Decode-style drawing
  of discordant versus concordant LV/RV pressure traces.
- `h-pet-tb`: one picture, placed. `b-pet-tb-ct-image`, after `b-pet-tb-course`: contrast CT of tuberculous
  effusive-constrictive pericarditis, labelled effusion, thickened pericardium and pleural effusions. Why: shows the
  effusive stage turning constrictive, the bridge between the two halves of this topic.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| peri-ecg-electrical-alternans | https://pmc-oa-opendata.s3.amazonaws.com/PMC13827310.1/ytag827f1.webp | ECG with low voltage and electrical alternans in a massive pericardial effusion (Figure 1) | ECG: Eur Heart J Case Rep 2026;10(12):ytag827, CC BY 4.0, via PMC | 81b6790b4bd7f10017996c9daee64925c747bcb6328f5141f6791673a899d564 |
| peri-cxr-water-bottle | https://pmc-oa-opendata.s3.amazonaws.com/PMC13827310.1/ytag827f2.webp | Chest X-ray: water-bottle cardiac silhouette of a massive pericardial effusion (Figure 2) | X-ray: Eur Heart J Case Rep 2026;10(12):ytag827, CC BY 4.0, via PMC | 6801c2072dee65de08262e1325ef6d45d783201ceaefc9daeaf76d7ddb788a23 |
| peri-ct-tb-effusive-constrictive | https://pmc-oa-opendata.s3.amazonaws.com/PMC13633831.1/cureus-0018-00000115722-i04.webp | Contrast CT: pericardial effusion and thickening in tuberculous constrictive pericarditis (Figure 4) | CT: Cureus 2026;18(9):e115722, CC BY 4.0, via PMC | 17201f32c4a303b5fd6008391a15469a4c2bd2fcb8f1d62b02261f4865b60c40 |

Licences checked in each PMC open-data JSON (`license_code` "CC BY"); sizes 1599 x 949, 1600 x 1490, 1600 x 1065 px;
no faces or brand names (the ECG footer shows the printing hospital's Turkish word for "sequential" only).

## Drafting notes (author, 14 Dec 2026)

- Source: Harrison's 21e, chapter 270; `source.pages` is the whole chapter, 2019 to 2024. No block-level pages, figure
  numbers or quotations. Guidelines: ESC 2025 myocarditis and pericarditis (active vs fibrotic constriction,
  pericardiocentesis), ESC 2015 pericardial (triage, TB pericarditis, which 2025 covers little), INDEX-TB 2016, WHO
  Module 4 2022, IMPI (NEJM 2014).
- Lesson steps: sort, pick, pick, order, reveal (5 steps, 6 minutes), within tuning.

## Verify

1. Tamponade echo cut-offs: mitral inflow variation over about 25%, tricuspid over about 40%; IVC collapse under 50%.
2. Effusion size bands (under 10, 10 to 20, over 20 mm) and "fast 150 to 200 mL" for tamponade.
3. Mayo-style constriction features: medial e' preserved or high (annulus reversus), hepatic vein expiratory diastolic
   reversal; pulmonary artery systolic under 50 mmHg in constriction; pericardial thickness over about 4 mm.
4. "A meaningful minority" of proven constriction has normal pericardial thickness (often quoted near 18%); no number
   written.
5. ESC 2025 advice to try anti-inflammatory treatment first in active (inflammatory) constriction.
6. IMPI: prednisolone did not reduce the composite; reduced constriction and hospitalisation; more HIV-associated
   cancers (in the M. indicus pranii and prednisolone groups combined in HIV). Check the exact wording on cancers.
7. INDEX-TB 2016 recommendation for adjunctive steroids in HIV-negative pericardial TB, and WHO 2022 conditional
   recommendation for steroids in TB pericarditis: confirm both texts.
8. NTEP regimen for extrapulmonary TB written as 2HRZE/4HRE; pericardiectomy if no improvement after 4 to 8 weeks of
   treatment (ESC 2015).
9. Pericardial fluid ADA cut-off "above about 40 U/L".
10. Chest X-ray shows enlargement once more than about 200 to 250 mL has gathered.
11. "TB is the commonest cause of large effusion and constriction in India": stated qualitatively with INDEX-TB as source.

## Review (reviewer agent, 15 Dec 2026)

Sources: ESC 2025 myocarditis and pericarditis guideline via official summaries (see peri-acute-pericarditis.media.md),
ESC 2015 pericardial guideline, IMPI (Mayosi BM et al. NEJM 2014;371:1121-30), WHO Module 4 2022, INDEX-TB 2016.

- Verify 1: confirmed (mitral about 25%, tricuspid about 40%, IVC under 50% collapse; ASE/ESC 2015).
- Verify 2, 10: confirmed as conventional approximations (ESC 2015 size bands).
- Verify 3, 4: confirmed (Mayo criteria; pericardium over 4 mm; about 18% normal thickness, Talreja 2003; no number
  written).
- Verify 5: confirmed. ESC 2025 separates active (inflammatory) constriction, treated with anti-inflammatory therapy
  first, from fibrotic constriction, for pericardiectomy.
- Verify 6: confirmed. Prednisolone: composite neutral; constriction 4.4% vs 7.8%, hospitalisation reduced; prednisolone
  and M. indicus pranii both linked to more cancers, mainly HIV-associated.
- Verify 7: confirmed (WHO 2022 conditional recommendation, very low certainty; ESC 2015 IIb for HIV-negative).
- Verify 8: confirmed (ESC 2015 class I, 4 to 8 weeks; NTEP 2HRZE/4HRE).
- Verify 9: confirmed (ESC 2015, ADA 40 U/L or more).
- Verify 11: qualitative; consistent with INDEX-TB.
- No changes needed in this topic. Consistent with peri-acute-pericarditis.

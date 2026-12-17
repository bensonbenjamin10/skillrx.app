# Media plan: tricuspid-tr-ts-ebstein (chapter 266, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson. The chapter is 3 pages, so the topic is kept short (3 sections, 25 blocks, below
the brief's usual 30): proportionate, as the task asked.

- `h-tri-tr`: none placed. A colour Doppler of a wide TR jet, or hepatic vein systolic reversal on pulsed Doppler,
  would teach grading; none found within the time cap.
- `h-tri-manage`: none. Surgical thresholds are a table; a device image would be decorative.
- `h-tri-ts-ebstein`: one picture, `b-tri-ebstein-image` after `b-tri-ebstein` (kind scan): a chest X-ray of Ebstein
  anomaly with a huge globular heart and sparse lung vessels. Teaches the box-shaped heart and oligaemic lungs that
  exams pair with Ebstein. ECG electrodes and gown snaps are visible on the film and are described in the alt text.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ebstein-cxr-globular-heart | https://pmc-oa-opendata.s3.amazonaws.com/PMC11051131.1/jpm-14-00397-g018.jpg | Chest radiograph of Ebstein anomaly: globular heart with reduced pulmonary vascularity (Figure 18) | Chest X-ray: J Pers Med 2024;14(4):397, CC BY 4.0, via PMC | 652d0bb055eccad27b412831e033c6336c993b1e77b0e39bffe0e1ca45dade31 |

Licence read from the S3 article JSON: `license_code` "CC BY". 798 x 703 px. No faces or brand names.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e chapter 266; `source.pages` is the whole chapter, 2001 to 2003.
- Cross-references: rheumatic mitral disease in `ms-diagnosis`, `ms-management`, `mr-mitral-regurgitation`;
  endomyocardial fibrosis in `cmp-hcm-restrictive`; endocarditis in `infective-endocarditis`; Ebstein's congenital
  context in `achd-adult-congenital` (not repeated there).
- Tuning: 3 sections, 25 blocks, 6 questions (2, 2, 2), 13 cards (5, 3, 5), 1 picture. Warm-up `q-tri-carvallo`,
  `q-tri-ts`.

## Verify

1. ESC 2021 severe TR thresholds: vena contracta 7 mm or more, EROA 40 mm² or more, hepatic vein systolic reversal;
   massive and torrential grades (Hahn and Zamorano 2017) named, not quantified.
2. ESC 2021 tricuspid surgery: severe TR at left-sided surgery (I); mild or moderate secondary TR with annulus 40 mm
   or more (or above 21 mm/m²) at left-sided surgery (IIa); isolated severe primary symptomatic without severe RV
   dysfunction (I); isolated severe secondary (IIa).
3. TRILUMINATE (Sorajja, NEJM 2023): T-TEER improved quality of life; survival benefit not shown. TRISCEND II for
   replacement not cited by name.
4. TS significant at mean gradient 5 mmHg or more.
5. Ebstein: displacement index 8 mm/m² or more; accessory pathways about 15 to 20%; interatrial communication in most.
6. India: EMF source (Kartha, Cardiovasc Res 1995) to be confirmed by the reviewer.

## Review (reviewer agent, 17 Dec 2026)

Picture: viewed; AP film of a 73-year-old woman (source caption PMC11051131 Fig 18) with globular heart, reduced vascularity, telemetry electrodes and gown snaps; "older adult" in the caption is correct. One black redaction box on the left shoulder; no face or brand. CC BY confirmed; sha256 and 798 x 703 re-checked.

Fixed (ESC/EACTS 2025 VHD now cited):
- Verify 3: `b-tri-transcatheter` rewritten: T-TEER (TRILUMINATE) and TTVR (TRISCEND II, Hahn NEJM 2025) improve symptoms and quality of life, no survival benefit shown; ESC/EACTS 2025 class IIa (level A) for symptomatic severe TR at high surgical risk, not with severe RV/LV dysfunction or severe pre-capillary PH (escardio.org 2025 news; PCR Online 2025 summary; Stolz et al. 2026). Card updated; TRISCEND II added to source guidelines.
- Verify 2: surgery table row 2 now includes moderate secondary TR at left-sided surgery (2025 reinforced concomitant repair for moderate TR, annulus 40 mm or more); row 4 says transcatheter therapy if surgical risk is high. Card updated.

Confirmed: 1 (ESC 2021 severe thresholds unchanged); 4 (mean gradient 5 mmHg or more); 5 (ESC 2020 ACHD); 6 (Kartha CC, Cardiovasc Res 1995 exists).

# Media plan: interstitial nephritis, drugs, analgesics, reflux and CKDu (ch. 316, topic 1 of 1)

One line per level-1 section: the media it wants, or none and why. 2 pictures placed in the 18 Dec picture pass
(none in the 15 Dec build: Europe PMC returned 503/500 errors). One active lesson (`b-tin-lesson`, PPI-associated AIN),
the only one in chapter 316.

- `h-tin-ain`: none here; the AIN biopsy picture sits with the biopsy text in `h-tin-treat` (picture pass 18 Dec).
- `h-tin-treat`: `b-tin-biopsy-image` after `b-tin-biopsy` (kind: micrograph), a PAS-stained biopsy of drug-induced AIN:
  interstitial infiltrate between tubules, glomerulus spared, tubulitis. Stopping the drug and steroid dosing are
  decisions; the active lesson teaches them.
- `h-tin-chronic`: `b-tin-papillary-ct` after `b-tin-analgesic` (kind: scan), non-contrast CT of papillary necrosis with
  sloughed papillae in the calyces and at both ureteric orifices (licence agreement, LEGAL-PENDING). A DMSA scan of
  reflux scars is still a candidate for later.
- `h-tin-ckdu`: none. A map or a photo of farm work would be decorative.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| ain-biopsy-pas-tubulitis | https://pmc-oa-opendata.s3.amazonaws.com/PMC13723079.1/cureus-0018-00000117286-i02.webp | Kidney biopsy in drug-induced acute interstitial nephritis, infiltrate and tubulitis, PAS (Figure 2) | Biopsy: Cureus 2026;18(10):e117286, CC BY 4.0, via PMC | e7193f42e5e5611e328998a019a54f0720373cb03e3c16a49449488b94c17f37 |
| papillary-necrosis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12489810.1/gr1.jpg | Non-contrast CT in renal papillary necrosis, debris in calyces and at both ureteric orifices (Figure 1) | CT: Kidney Med 2025;7(10):101082, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | 0f16b8e55d5f2d1c3c8bb476369275fd05ed23136d95341967fc0cd0f0bf5829 |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 316; `source.pages` is the whole chapter, 2357 to 2363. No block-level pages.
- Cross-refers to the CKD notes (`ckd-staging-progression`) in `b-tin-chronic` and `b-tin-ckdu`; the CKDu facts
  (under 1 g/day protein, bland urine, small kidneys, Uddanam, Tatapudi 2019) match that note.
- Tuning: 4 sections, 42 blocks, 9 questions (2, 2, 3, 2 per section), 16 cards (4, 4, 5, 3), 0 pictures, 1 lesson.

## Verify

1. AIN share of biopsied AKI ("perhaps 10 to 15%") and drugs as "about two-thirds or more" of AIN.
2. Triad in "fewer than 10%".
3. Urine eosinophils: "found in only about 30% of proven AIN" (Muriithi, CJASN 2013).
4. Steroid regimen: prednisolone about 1 mg/kg/day, cap 40 to 60 mg, 2 to 4 weeks then taper over 4 to 6 weeks;
   trigger "no improvement within 5 to 7 days" (González, Kidney Int 2008).
5. ICI-AIN: prednisolone 0.8 to 1 mg/kg/day; ASCO 2021 guideline citation and rechallenge wording.
6. Lithium NDI mechanism via ENaC and amiloride; "large share of long-term users".
7. POSTCARDS expansion (R = renal vein thrombosis or rejection).
8. Reflux: surgical correction in adulthood does not protect the kidney.
9. Uddanam: "about one in five adults had CKD" in Tatapudi 2019 screening; Palasa centre and the surface-water scheme
   (2023) as a Government of Andhra Pradesh source; check the source string.
10. Sri Lanka: Jayatilake BMC Nephrol 2013;14:180; reverse osmosis plants; Ministry case definition wording.
11. Water, rest, shade: Wesseling et al BMJ Glob Health 2020 citation (title and year), and the claim that programmes
    in Central American sugarcane workers reduced kidney injury (Adelante Initiative).
12. Leptospirosis states list and the NPPCL source name.

## Verified (reviewer, 15 Dec 2026)

- 1–3: AIN share and triad under 10% match standard nephrology teaching (Harrison's 21e ch. 316). Muriithi CJASN 2013:
  urine eosinophils at 1% threshold in about 31% of biopsy-proven AIN, common in ATN and others. Kept.
- 4: Steroid evidence is observational only (González Kidney Int 2008; systematic review Kidney Int Rep 2025); the
  Danish PRAISE RCT (NCT04376216) has not reported. Text changed to "no completed randomised trial". Regimen kept
  as "a common regimen". No KDIGO or ERA guideline specific to AIN exists; KDIGO AKI 2012 kept as general AKI source.
- 5: FIXED. ASCO irAE guideline: grade 2 nephritis (creatinine 2–3x baseline) hold ICI, prednisone 0.5–1 mg/kg/day;
  grade 3–4 1–2 mg/kg/day; discuss resuming after recovery. "0.8 to 1" changed to "0.5 to 1 (1 to 2 if severe)" in
  `b-tin-ici` text and card. Q4 (creatinine 0.9 to 2.4, grade 2) still correct.
- 6–8, 12: standard teaching; kept.
- 9: Tatapudi Kidney Int Rep 2019;4(3):380-389 confirmed: 2,210 adults screened, CKD 18.2% ("about one in five"),
  CKDu 73% of CKD; 63% under 47 years. Palasa kidney research centre and Uddanam water project inaugurated Dec 2023.
- 10: Jayatilake BMC Nephrol 2013;14:180 confirmed.
- 11: FIXED. Wesseling 2020 is in Rev Panam Salud Publica 2020;44:e15, not BMJ Glob Health; citation corrected.

# Media plan: gn-nephritic (topic 1 of 3: nephritic or nephrotic, PSGN and IgA nephropathy)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter's one lesson is in `gn-rpgn`).

- `h-gnn-patterns`: none placed. A urine microscopy field with a red cell cast and acanthocytes would teach the sign
  well; the picture pass found only small fields (PMC12935341, 633 px; PMC10697315, 586 px). Candidate for a later
  pass.
- `h-gnn-workup`: none. Tests are a table and the first branch is an algorithm block; a picture would be decorative.
- `h-gnn-psgn`: `b-gnn-psgn-biopsy`, after `b-gnn-psgn-lab` (which names the biopsy): a six-panel PSGN biopsy,
  endocapillary proliferation with neutrophils, granular C3 and subepithelial humps on EM (an adult case with a
  crescent). Picture pass 18 Dec 2026; CC BY-NC-ND 4.0, so licence agreement, LEGAL-PENDING; 708 x 471.
- `h-gnn-iga`: none placed here. Granular mesangial IgA is shown in `gn-rpgn` (`b-gnr-linear-image`, panel B, beside
  linear IgG); a mesangial IgA immunofluorescence alone would be a later addition.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| psgn-biopsy-humps | https://pmc-oa-opendata.s3.amazonaws.com/PMC13294487.1/1349-7235-65-11-1495-g001.jpg | Renal biopsy in poststreptococcal glomerulonephritis, endocapillary proliferation, C3 and humps (Figure 1) | Biopsy: Intern Med 2026;65(11):1495-9, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | 270f35fb4ac6d75a2713c563d0e2eb147e1a7fe37c7adbffacc498af6fee0cee |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 314; `source.pages` is the whole chapter, 2331 to 2349. No block-level pages,
  figure numbers or quotations. Guidelines cited by name.
- Scope: the nephritic and nephrotic approach, work-up and biopsy, PSGN and infection-related GN, IgAN and IgAV.
  RPGN, anti-GBM, ANCA, lupus and MPGN are in `gn-rpgn`; nephrotic diseases in `gn-nephrotic`.
- Tuning: 4 sections, 43 blocks, 9 questions (2, 2, 2, 3), 19 cards (4, 5, 5, 5). Warm-up: `q-gnn-latency`,
  `q-gnn-iga-tx`.

## Verify

1. Acanthocytes above about 5% of urinary red cells as a glomerular marker (cut-offs in the literature vary, 2 to 5%).
2. UPCR conversions: 300 mg/g about 30 mg/mmol; nephrotic range about 3,000 mg/g (300 mg/mmol).
3. PSGN latent periods (1 to 3 weeks after pharyngitis, 3 to 6 weeks after skin) and C3 normalising within about
   8 weeks; anti-DNase B better than ASO after skin infection.
4. KDIGO 2021 practice point: PLA2R-positive nephrotic adult with normal eGFR may be diagnosed with MN without biopsy.
5. IgAN: kidney failure in "up to about 30 to 40% within 20 years"; serum IgA raised in "a third to a half".
6. KDIGO 2025 IgAN/IgAV guideline (published 2025): proteinuria target below 0.5 g a day, ideally below 0.3; treat
   proteinuria 0.5 g a day or more with risk of progression; sparsentan as an alternative to ACEi/ARB; SGLT2 inhibitor;
   targeted-release budesonide 9 months; systemic steroid cautions list. Check wording and that SBP "below 120 where
   safe" matches the guideline (it may come from KDIGO 2021 BP in CKD instead).
7. TESTING reduced dose: methylprednisolone 0.4 mg/kg a day, with PCP prophylaxis; India among recruiting countries.
8. Iptacopan and APRIL antagonists (atrasentan is an endothelin antagonist) approval status as of Dec 2026.
9. India block on IgAN: "among the commonest primary GN in Indian biopsy series" and late presentation; generic
   SGLT2 inhibitors in India (dapagliflozin generics from 2025). Sources are named generically; reviewer to name a
   specific Indian biopsy series or soften.
10. India PSGN block: skin infection as the dominant antecedent and the monsoon clustering are from memory of Indian
    paediatric series; the IAP textbook source is generic. Reviewer to name a specific study or soften.
11. IgAV: follow urine and BP for 6 months in children (KDIGO 2025 / SHARE).

## Reviewer (15 Dec 2026)

Confirmed: KDIGO 2025 IgAN/IgAV executive summary (kdigo.org): goal proteinuria below 0.5, ideally below 0.3 g/d;
optimised RASi for all; sparsentan in place of RASi; SGLT2i; Nefecon 9 months; TESTING dose 0.4 mg/kg/d (max 32)
tapered over 6 to 9 months with PCP prophylaxis; steroid cautions; RP-IgAN with cyclophosphamide per KDIGO 2024 AAV.
Item 6: BP target in KDIGO 2025 is at or below 120/70; trap text changed to that. Item 11: IPNA 2025 IgAV
(Pediatr Nephrol 2025) monthly follow-up for 6 months: confirmed. Item 9: Indian series now cited (Ganesh K, Indian J
Nephrol 2018;28:28-34, IgAN 21.6% of biopsies); unverified "pre-employment urine test" line removed; "South Asia"
dropped from geography. Item 10: cited Bhat IA, Cureus 2024;16:e63902 (pyoderma 76%, anti-DNase B > ASO); monsoon
clustering removed (not supported). TESTING citation completed (JAMA 2022;327:1888-98). Items 1 to 5, 7, 8 accepted
as standard teaching.

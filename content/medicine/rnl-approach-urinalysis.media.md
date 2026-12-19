Covers ch. 308, 309, pages 2279-2295

# Media plan: Approaching kidney disease (grouped note, topic 1 of 1, Harrison's 21e ch. 308, 309)

Wave 3 light note. 1 picture, no video, no active lesson. `source.pages` stays within ch. 308 (2279-2286), as the
validator requires; the physiology section draws on ch. 309 (2287-2295).

- `h-rnl-egfr`: none. eGFR and dating the disease are numbers and reasoning; an ultrasound of a small kidney adds
  little to the sentence that names it.
- `h-rnl-urine`: one micrograph (`b-rnl-casts-image`): hyaline, granular and tubular cell casts, unstained and
  stained. It teaches what a cast looks like next to the sediment table. Rejected: a dysmorphic red cell figure
  (Pediatr Nephrol 2022, Springer Fig 2): licence not confirmed in time, and its top panel is blurred.
- `h-rnl-protein`: none. Proteinuria is numbers and categories.
- `h-rnl-physio`: none. A nephron diagram would need to be drawn; the table carries the segment, drug and mimic.
  A Decode-style nephron schematic could be added later.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| urine-casts-hyaline-granular-rte | https://pmc-oa-opendata.s3.amazonaws.com/PMC5225455.1/srep40521-f3.jpg | Urinary casts, unstained and Sternheimer-stained: hyaline, granular and renal tubular epithelial cell casts (Figure 3) | Micrograph: Sci Rep 2017;7:40521, CC BY 4.0, via PMC | fd34233c3710fa65b8667f58d865d558cd11e26fbf424f61d74d36240ec7d0ff |

Licence checked in PMC5225455.1.json on the S3 copy: `license_code` "CC BY". 787 x 806 px. No face, no brand.
Europe PMC returned 503; found through OpenAlex.

## Drafting notes (builder, 17 Dec 2026)

- Sources: Harrison's 21e ch. 308 and 309. Original writing; guidelines named only.
- Tuning: 4 sections, 24 blocks, 6 questions (1, 2, 1, 2), 12 cards, 1 picture, 0 lessons.
  Warm-up: `q-rnl-cast`, `q-rnl-triple`.
- Cross-references by exact title: "Acute kidney injury"; "Glomerular disease: nephritic or nephrotic, PSGN and
  IgA nephropathy"; "Kidney and bladder cancer: renal cell carcinoma, haematuria and urothelial cancer";
  "Chronic kidney disease: staging, causes and slowing progression".

## Verify

1. KDIGO 2024 CKD guideline recommends CKD-EPI 2021 race-free creatinine equation, and eGFRcr-cys when eGFRcr is
   thought inaccurate.
2. Trimethoprim, cimetidine, dolutegravir raise creatinine by about 0.1 to 0.3 mg/dL via OCT2/MATE blockade.
3. Small kidneys "under about 9 cm" as a chronicity cut-off (sources vary, 9 to 10 cm).
4. Renal glucose threshold about 180 mg/dL.
5. KDIGO ACR grades A1 < 30, A2 30-300, A3 > 300 mg/g (3, 30 mg/mmol); persistence on 2 of 3 samples over 3 months.
6. PCR in mg/mg approximates g/day.
7. Gitelman: low urine calcium and low magnesium; Bartter: normal-high urine calcium.
8. Expected eGFR dip on starting SGLT2i or RAS blockade: up to about 30% (KDIGO 2024 practice point).
9. India block: low muscle mass in Indian adults makes creatinine flatter function (no single citation given;
   reviewer to confirm or soften); ICKD citation (Kumar V et al., BMC Nephrol 2018) and PMNDP 2016.

## Review (reviewer agent, 17 Dec 2026)

Verify list checked:
1. Confirmed: KDIGO 2024 CKD recommends race-free CKD-EPI 2021 eGFRcr, eGFRcr-cys when eGFRcr is likely inaccurate (matches "Chronic kidney disease: staging, causes and slowing progression").
2. Confirmed in principle (OCT2/MATE blockade); "0.1 to 0.3 mg/dL" kept as typical, not a ceiling.
3. Kept "under about 9 cm"; same cut-off as the CKD staging and interventional nephrology notes.
4-7. Confirmed (renal threshold ~180 mg/dL; KDIGO A1/A2/A3; PCR mg/mg ~ g/day; Gitelman low urine Ca and Mg, Bartter normal-high Ca).
8. Confirmed: KDIGO 2024 accepts a rise in creatinine up to 30% after RASi; SGLT2i dip not a reason to stop. Consistent with the CKD staging note.
9. Fixed: "eGFR well below 60" overstated (CKD-EPI 2021, woman 70 y, Cr 1.0 gives ~60); now "near or below 60 in an older woman". ICKD design paper does not report causes; source replaced with the Indian CKD Registry (Rajapurkar MM et al., BMC Nephrol 2012;13:10), which does.
Other fixes: ethylene glycol crystals now "needle-shaped (monohydrate) or envelope (dihydrate)"; picture alt corrected (tubular cells stain purple-pink inside a blue cast).
Picture: looked at; hash fd34233c... matches the S3 file; 787 x 806; PMC5225455 licence "CC BY"; caption accurate; credit names journal only, as the brief requires.

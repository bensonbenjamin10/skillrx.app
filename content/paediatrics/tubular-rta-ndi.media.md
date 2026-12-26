# Media plan: Tubular disorders in children: renal tubular acidosis, Bartter, Gitelman and nephrogenic diabetes insipidus

- `h-trn-find`: none. A table by segment does the work of a nephron drawing.
- `h-trn-rta`: none. Types, algorithm and doses are tables.
- `h-trn-salt`: none. Comparison tables; no picture needed.
- `h-trn-water`: none. Tests and treatment are tables.

## Coverage map

- Tubular function (chapter 568): `b-trn-map`, `b-trn-drug`, `b-trn-first`
- Renal tubular acidosis (569): `b-trn-rtadef` to `b-trn-cyst`
- Nephrogenic diabetes insipidus (570): `b-trn-ndiwhat` to `b-trn-saline`
- Inherited tubular transport abnormalities (571): `b-trn-bg` to `b-trn-nosalt`; Liddle and apparent mineralocorticoid excess in `b-trn-mimic`; Fanconi and cystinosis in `b-trn-fanconi`, `b-trn-cyst`
- One line each in `b-trn-rare`: Dent disease, cystinuria, type 3 RTA. Left out: rare magnesium leaks (few patients); X-linked hypophosphataemia (note rickets-vitamin-d); central diabetes insipidus (its own note)

## Verify

Confirmed while building:
- Distal RTA: urine pH limit 5.5, alkali 5, 2 to 3 and 1 to 2 mEq/kg/day, trough checks, potassium, no thiazide, scans every 1 to 2 years, hearing by 24 to 30 months, algorithm (ERKNet/ESPN 2021, author manuscript read, discovery.ucl.ac.uk/10127248).
- Proximal RTA alkali 10 to 15 mEq/kg/day (PMC13035296, PMC10762599).
- Bartter: sodium chloride 5 to 10 mmol/kg/day, chloride salt, indomethacin 1 to 4 mg/kg/day with acid blocker, targets (Konrad 2021, read, discovery.ucl.ac.uk/10121322). Gitelman targets 3.0 and 0.6 mmol/L (PMC12832861, PMC12506394, quoting KDIGO).
- Nephrogenic diabetes insipidus: thiazide 1 to 2 mg/kg/day, amiloride 0.1 to 0.3, indomethacin 1 to 2 (at most 3), protein, hypotonic fluid a little above urine output, X-linked about 90% (PMC13587170). Copeptin 21.4 from adults, children 20 to 30 (PMC13008999). Osmolality below 200 (MSD Manual).
- Cysteamine 1.3 g/m2/day in 4 doses, 2 g/day over 12 years and 50 kg (PMC12385045).
- Potassium infusion, sodium fall and hydrochlorothiazide 37.5 mg: DOSES.md.

Reviewer (26 Dec 2026):
- Every PMCID above was opened and is the paper it is said to be. Distal RTA points, Bartter consensus and Gitelman KDIGO paper read in full text (lirias.kuleuven.be/retrieve/654916 and the ERKNet site): doses, targets, hearing and scan intervals confirmed.
- Confirmed: cysteamine 1.3 g/m2/day, 2 g/day over 12 years and 50 kg, ceiling 1.95 g/m2/day, start at 1/6 to 1/4 over 4 to 6 weeks (Cystagon SmPC, medicines.org.uk product 6233; PMC11359252). Fractional bicarbonate excretion above 15% and below 5% (PMC13726659). Desmopressin rise of half or more (PMC12193309). Acid loading, urine pH 5.3 (PMC13035296, PMC13539925).
- The 2024 nephrogenic diabetes insipidus consensus is real (Levtchenko, Nat Rev Nephrol, doi 10.1038/s41581-024-00897-z) and was read in full (erknet.org PDF). Corrected from it: drip rate "a little above urine output" to "maintenance rate, then adjust", never a 5% dextrose bolus; sodium fall 0.5 mmol/L an hour to at most 8 mmol/L in a day; ultrasound every year to at least every 2 years; copeptin "small infant studies agree" to "not validated in children"; "water every 2 hours, many need a tube" to normal milk feeds plus water often, about 1 in 4 needs a tube; early gene test.
- Added: no extra salt in Bartter with high sodium (2021 consensus); `b-trn-rare` (acid loading, type 3 RTA, cystinuria, Dent disease; standard teaching).
- UNCHECKED: potassium citrate syrup about 2 mmol/mL (brands differ); urine chloride below 20 mmol/L; no ceiling in mg found for amiloride or indomethacin; the thiazide and amiloride figures come from PMC13587170, as the consensus text gives no doses; first sentence of the India block.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Added limits: indomethacin 150 mg a day (Kinderformularium (Dutch paediatric formulary), from its pain dose), and amiloride seldom over 10 mg a day (US adult label). No child limit is printed for amiloride.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-rta-rickets-wrist | https://pmc-oa-opendata.s3.amazonaws.com/PMC12444725.1/cureus-0017-00000090337-i02.jpg | Hand and wrist X-ray: rickets in a child with distal renal tubular acidosis (Figure 2) | X-ray: Cureus 2025;17(8):e90337, CC BY 4.0, via PMC | 68d3b39b2b40051952213c4dfd6760f1d452b25552b94e44e0274def368f4f7c | after `b-trn-clues`: Rickets that vitamin D does not heal |
| paed-rta-nephrocalcinosis | https://pmc-oa-opendata.s3.amazonaws.com/PMC12444725.1/cureus-0017-00000090337-i03.jpg | Ultrasound: medullary nephrocalcinosis in distal renal tubular acidosis (Figure 3) | Ultrasound: Cureus 2025;17(8):e90337, CC BY 4.0, via PMC | 26859525baf18534ac1dcbe45a6d7cce7ab90d822c4528597e30de2fe1a9a801 | after `b-trn-types`: Points to distal, not proximal, RTA |
| paed-cystinosis-cornea | https://pmc-oa-opendata.s3.amazonaws.com/PMC12727779.1/467_2025_6790_Fig3_HTML.jpg | Slit lamp view of corneal cystine crystals in a 3-year-old (Fig. 3) | Photograph: Pediatr Nephrol 2025;41(2):277-96, CC BY 4.0, via PMC | 2085a5f8aac24bbd591a205bb68a0441d470a62ea9b211f5968cbe1d63d4d374 | after `b-trn-cyst`: The eye sign of cystinosis |

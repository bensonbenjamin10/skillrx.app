# Media plan: asthma-diagnosis (topic 1 of 3: Asthma, what it is, and how to prove it)

Harrison's 21e ch. 287, pages 2147-2159. 1 picture placed. No active lesson here: the chapter's one lesson is in
`asthma-severe-acute` (acute attack case).

- `h-asd-what`: none. Definitions, burden and triggers are words and a table; no picture teaches them.
- `h-asd-mech`: one picture. `b-asd-biopsy-image`, after `b-asd-inflam`: bronchial biopsy with an eosinophil-rich
  infiltrate and a thickened basement membrane. Why: shows the T2 inflammation and remodelling the text describes.
  Note: the biopsy is from a chronic cough cohort (the source paper's patients include asthma); the caption says so and
  calls it the picture of eosinophilic airway disease, not of a named asthma patient.
- `h-asd-diagnose`: none placed. A flow-volume loop pair (normal, obstructive, after bronchodilator) and a 2-week PEF
  diary chart would teach well; none found under CC BY in the time cap. Candidate for an own schematic (origin `own`).
- `h-asd-mimics`: none. A flow-volume loop of inducible laryngeal obstruction (flattened inspiratory limb) would help;
  not found under an open licence. Candidate for an own schematic.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| asthma-biopsy-eosinophils-bm | https://pmc-oa-opendata.s3.amazonaws.com/PMC13565798.1/jcm-15-06579-g002.webp | Bronchial biopsy: eosinophil-rich infiltrate and basement membrane thickening (Figure 2) | Micrograph: J Clin Med 2026;15(17):6579, CC BY 4.0, via PMC | 889af898e877707e1600e5942a357102dd655fa297900d1b6ba35de32fbdd228 |

Licence checked in the article's S3 .json (`license_code` "CC BY"). Size 1600x1025.

## Drafting notes (builder, 14 Dec 2026)

- Own words, from knowledge of the chapter and GINA 2025, ICS/NCCP(I) 2015 and BTS/NICE/SIGN 2024; no block-level pages.
- Tuning: 8 questions (1, 2, 3, 2 per section), 16 cards (4, 4, 4, 4), 1 picture, no lesson. Warm-up `q-asd-bdr`,
  `q-asd-t2`. Aliases avoid the printed title "Asthma".
- Split: diagnosis and mechanisms here; GINA tracks, steps, inhalers and pregnancy in `asthma-control`; acute attack,
  severe asthma and biologics in `asthma-severe-acute`. ACO is a pointer only (COPD chapter covers treatment).

## Verify

1. India burden: about 38 million with asthma in 2016 and among the highest age-standardised asthma death rates
   (India State-Level Disease Burden Initiative CRD Collaborators, Lancet Glob Health 2018).
2. INSEARCH (Jindal SK, Int J Tuberc Lung Dis 2012): adult prevalence about 2% (2.05%), 16 centres; associations
   with female sex, smoking, biomass fuel, family history.
3. "Roughly one in twenty adults worldwide" and "most asthma deaths preventable on review" (NRAD UK 2014).
4. T2-high thresholds: eosinophils 150/µL or more, FeNO 20 ppb or more, sputum eosinophils 2% or more (GINA severe
   asthma guide).
5. GINA 2025 diagnostic thresholds: BDR more than 12% and 200 mL; PEF diurnal variability more than 10% (adults);
   exercise challenge fall more than 10% and 200 mL; withhold SABA 4 hours and LABA 24 to 48 hours. Check whether
   GINA 2025 adopted the ATS/ERS 2022 BDR criterion (more than 10% of predicted).
6. BTS/NICE/SIGN 2024 (NG245) adult pathway: eosinophils above reference range or FeNO 50 ppb or more confirms;
   then BDR, then PEF variability 20% or more, then challenge. Children 5 to 16: FeNO 35 ppb or more.
7. Tropical pulmonary eosinophilia: eosinophils often above 3000/µL; DEC for 2 to 3 weeks (WHO/IAP: 6 mg/kg/day
   for 21 days).
8. Paracetamol and COX-2 selective drugs usually tolerated in AERD (paracetamol at high doses may cross-react).

## Review (reviewer agent, 15 Dec 2026)

- 1: abstract (Lancet Glob Health 2018, PMID 30219316) gives 37.9 million cases in 2016 and DALYs per case 2.4 times
  the global average; it gives no age-standardised death rank. Text, summary and card changed to the DALY figure.
- 4, 5: confirmed in the GINA 2025 Summary Guide: adult BDR is 12% and 200 mL (10%-of-predicted is not used for
  adults); PEF diurnal variability more than 10% over 2 weeks in adults. T2 thresholds as in GINA severe asthma guide.
- 6: NG245 adult FeNO 50 ppb or eosinophils above range, children 35 ppb: consistent with NICE NG245 (not refetched).
- Fixed: exercise bronchoconstriction "starts 5 to 10 min after" changed to "usually peaks 5 to 15 min after";
  Charcot-Leyden crystals attributed to galectin-10 (an eosinophil protein), not granule protein.
- 2, 3, 7, 8: consistent with reviewer knowledge; not refetched.

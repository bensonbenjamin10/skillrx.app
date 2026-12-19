# Media plan: enteric fever, the illness, its complications and the diagnosis (topic 1 of 2, Harrison's 21e ch. 165)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, no active lesson
(the chapter's one lesson is in `typhoid-treatment-prevention`, where the case runs from culture to perforation).

- `h-tef-organism`: none. Reservoir, spread and pathogenesis are a chain of steps that prose and one pearl carry; a
  Gram stain of gram-negative rods would look like any other enteric bacillus and teach nothing specific.
- `h-tef-clinical`: none placed. A rose-spot photo was wanted (salmon-pink macules on the abdomen; kind photo) but no
  CC BY image of adequate size was found within the time cap. The week-by-week table and the differential table
  are blocks.
- `h-tef-complications`: one picture. `b-tef-perf-image` after `b-tef-perforation`: laparoscopic view of a single
  perforation of the distal ileum in typhoid fever (photo). Teaches the site and the small size of the hole beside
  the inflamed loop. The paper's erect chest X-ray was looked at and rejected: the free air is not clearly visible
  at teaching size. An ultrasound of acalculous cholecystitis (PMC13061689) was rejected: 600 px long side.
- `h-tef-diagnosis`: none. Culture, Widal and rapid tests are a table and an algorithm; a photo of a culture bottle
  or Widal tubes would be decorative.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| typhoid-ileal-perforation | https://pmc-oa-opendata.s3.amazonaws.com/PMC13371964.1/rjag557f3.jpg | Laparoscopic view of a single perforation of the distal ileum in typhoid fever (Figure 3) | Photo: J Surg Case Rep 2026;2026(7):rjag557, CC BY 4.0, via PMC | 46fb4b76fdc8ccd0cd38d40d94c88037d3f11b6cd158bdf04240e4ca7e27859c |

Licence read from the PMC open-data JSON (`license_code` "CC BY"). 720 x 478 px JPEG. No face, no brand name.
Source article: "Fluoroquinolone-resistant Salmonella Typhi presenting as ileal perforation in a traveler".

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 165 Salmonellosis, pages 1291 to 1297 (whole chapter). Original writing; guidelines
  named only. Chapter split into two topics (7 pages): this one (organism, clinical picture, complications,
  diagnosis) and `typhoid-treatment-prevention` (resistance, treatment, carriers, vaccines, non-typhoidal Salmonella).
- Tuning: 4 sections, 40 blocks, 9 questions (2, 2, 2, 3), 16 cards (3, 4, 4, 5), 1 picture.

## Verify

1. Infecting dose "roughly a thousand to a million organisms"; incubation 10 to 14 days, range about 5 to 21.
2. Paratyphi A share in India "about a fifth to a quarter of culture-proven cases".
3. SEFI incidence "roughly 600 to 1,200 per 100,000 child-years" and the NEJM 2023 citation (John J et al.,
   388:1491-1500); whether adult hospital surveillance figures are worded fairly.
4. Perforation "roughly 1 to 3% of hospitalised patients", "within the last 60 cm" of ileum.
5. Blood culture sensitivity "about 40 to 80%"; volume 10 to 15 mL adults, 2 to 4 mL young children; bone marrow
   "80 to 90%" (Harrison may give a wider range, e.g. 55 to 90%).
6. Widal: "many Indian laboratories take O 1:160 or more as suggestive"; paired sera "7 to 14 days apart".
7. Typhidot antigen "50 kDa outer membrane protein"; Tubex detects IgM to O9 and misses Paratyphi A (O2).
8. ICMR 2022 wording: blood culture before antibiotics; against Widal alone and against RDTs as stand-alone tests.
   Confirm the edition title and year ("2nd edition, 2022") and the enteric fever section.
9. IAP guidance on diagnosis of enteric fever in children: name the exact document (IAP Infectious Diseases Chapter
   consensus) and year; replace the generic citation.
10. Rose spots size 2 to 4 mm; relative bradycardia also in dengue (kept as "suggests, never proves").
11. Algorithm threshold "fever for 3 days or more" (ICMR may use a different duration).

### Reviewer check (15 Dec 2026, separate agent)

- 1, 4, 10: consistent with standard texts; kept. 2: specific share not verifiable (NSSEFI found few Paratyphi A
  isolates); numbers removed, "substantial minority, varies by region" kept.
- 3: corrected to NSSEFI, John J et al. "Burden of typhoid and paratyphoid fever in India", NEJM 2023;388:1491-1500:
  typhoid 576 (Delhi), 714 (Kolkata), 1,173 (Vellore) per 100,000 child-years, 35 in rural Pune; adults a large share
  of hospitalised cases. "Highest in school years" removed. IDSP wording changed to "reportable".
- 5: blood culture 40 to 80% and volume effect confirmed (British Infection Association 2022); bone marrow reworded to
  "up to about 90%".
- 6: IAP STG 2022 uses O or H 1:160; kept.
- 8: the ICMR 2022 enteric text could not be retrieved; ICMR 2019 (2nd edition) and the NCDC/ICMR National Treatment
  Guidelines v2.0 (July 2025, section 3.2) were read. Citations switched to NTG 2025: "Blood culture remains the gold
  standard", "Avoid using Widal test", "Empirical use of fluoroquinolones should be avoided".
- 9: IAP source named: IAP Standard Treatment Guidelines 2022, Enteric fever (culture reference standard; serology
  not to drive management).
- 11: algorithm opening reworded to "fever of several days" (ICMR 2019 adds blood cultures from day 5).

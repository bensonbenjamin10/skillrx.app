# Media plan: The baby who sickens on milk: inborn errors of metabolism, ammonia and amino acids

- `h-iem-when`: none. The six tests read best as a table.
- `h-iem-crisis`: none. Steps are an algorithm, doses a table.
- `h-iem-amino`: none. Smells, signs and tests are a table.
- `h-iem-other`: none. A child with progeria is identifiable, so no photograph.

## Coverage map

- Approach to inborn errors (104): `b-iem-what` to `b-iem-save`, crisis care `b-iem-steps` to `b-iem-after`, `b-iem-case`
- Amino acids (105), with urea cycle and organic acids: `b-iem-read`, `b-iem-drugs`, `b-iem-aa`, `b-iem-pku`, `b-iem-hcu`, `b-iem-trans`
- Mitochondrial disease (108): `b-iem-mito`, `b-iem-mitocare`
- Purines and pyrimidines (110) and porphyrias (112): `b-iem-pur`
- Progeria (111): `b-iem-prog`
- Albinism `b-iem-alb`; normal first tests `b-iem-normal`
- Left out: histidine, proline and creatine disorders (rare, few exam questions); fat oxidation, galactosaemia, glycogen and lysosomal storage in full (`iem-storage-gsd-mps`); tyrosinaemia and Wilson disease in full (`cholestasis-biliary-atresia-metabolic-liver`); cystinosis (`tubular-rta-ndi`); cutaneous porphyrias of adults

## Verify

Confirmed while building:
- Benzoate safe with the cause unknown, start above 150 micromol/L, transfer above 250, protein back early, sugar plus insulin, filtration better than peritoneal dialysis: PMC11828970 (2025).
- Benzoate 250 mg/kg over 90 minutes then 250 to 500 mg/kg/day, 5.5 g/m2 above 20 kg; phenylbutyrate the same: PMC12734145, PMC8790400. Arginine 250 mg/kg then 250 mg/kg/day, dialysis above 500 or no fall in 3 to 6 hours: PMC8790400.
- Carglumic acid 100 to 250 mg/kg/day, mean first dose about 100 mg/kg: PMC4815113. Carnitine 100 mg/kg/day: PMC8252715. Hydroxocobalamin 1 mg IM daily: PMC5203859 (cblC guideline). Biotin 5 to 20 mg/day: PMC12998520.
- Maple syrup urine disease: leucine above 1,100 micromol/L in children, thiamine 50 to 200 mg/day: PMC13471534.
- PKU 360 and 600 micromol/L targets: PMC13363231. Homocystinuria pyridoxine 10 mg/kg/day (at most 500 mg), betaine 3 g twice daily and up to 200 mg/kg/day, tiopronin limits: PMC12734145.
- Biotin and thiamine doses: PMC10478457. Allopurinol 5 to 10 mg/kg/day, at most 300 mg: PMC13501462. Progeria mean age at death 14.6 years: PMC10237348. Haem 3 mg/kg/day for 4 days: agrees with `medicine/porph-porphyrias`; 3 to 4 mg/kg in PMC13139629.
- Policy groups: list of diseases on static.pib.gov.in (2024). Rs 50 lakh and 13 centres: Lok Sabha answer of 28 March 2025. News in December 2026 of five added diseases was not used, since the official text was not opened.

Reviewer (26 Dec 2026):
- Corrected: daily limits were missing. Sodium benzoate, phenylbutyrate and arginine: at most 12 g a day each; above 20 kg benzoate and phenylbutyrate 5.5 g/m2/day (PMC3488504, PMC4180313).
- Confirmed: betaine 100 mg/kg/day in 2 doses, children and adults (EMA Cystadane product information); haem at most 250 mg a day (PMC12637354).
- Confirmed as far as the text goes: RBSK 2.0 guidelines (2026, nhm.gov.in) name no metabolic blood test and list congenital hypothyroidism as optional.
- Added to the India block: five diseases joined the rare-disease policy in December 2026 (Ministry release as reported by DD India, 23 December 2026; the release itself was not opened). Lysinuric protein intolerance is in Group 2.
- Added: `b-iem-nh3` (micrograms/dL to micromol/L), `b-iem-normal` (non-ketotic hyperglycinaemia and others with normal first tests), `b-iem-alb` (albinism). These two are no longer left out of the coverage map.
- UNCHECKED: normal ammonia by age (100, 180 and 200 in a newborn; 50 and 100 later); protein restart at 0.5 g/kg/day; dextrose at 8 mg/kg/min; PKU treatment within 10 days and the US target for life (standard teaching).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-urea-cycle | https://pmc-oa-opendata.s3.amazonaws.com/PMC13587337.1/13023_2026_4466_Fig1_HTML.webp | The urea cycle and its enzymes (Figure 1) | Diagram: Orphanet J Rare Dis 2026;21:320, CC BY 4.0, via PMC | dab74fc1edc57f5609b81355722ddc9f4acd87a4df7ebb7e9e02c47a74afb454 | after `b-iem-nh3`: Where ammonia goes, and which enzyme each disorder lacks |
| paed-alkaptonuria-urine | https://pmc-oa-opendata.s3.amazonaws.com/PMC12675957.1/cureus-0017-00000096028-i05.jpg | Urine in alkaptonuria, fresh and after 24 hours in air (Figure 5) | Photo: Cureus 2025;17(11):e96028, CC BY 4.0, via PMC | 3ec41dee3d3f2fd12f6b384020d652051b88e3e3fb96070be1ab8e6b3443feef | after `b-iem-aa`: The bedside test: let the urine stand |
| paed-homocystinuria-lens | https://pmc-oa-opendata.s3.amazonaws.com/PMC8120774.1/12886_2021_1974_Fig1_HTML.jpg | Dislocated lenses in a boy with cystathionine beta-synthase deficiency (Figure 1) | Photo: BMC Ophthalmol 2021;21:212, CC BY 4.0, via PMC | d9f163923da0924ddea9ef966c612ecde47146e236e751d437677ccd017d6c58 | after `b-iem-hcu`: A dislocated lens, and why it can be an eye emergency |
| paed-leigh-putamen-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC9157758.1/fped-10-812408-g001.jpg | Brain MRI in Leigh syndrome: both putamina affected (Figure 1) | MRI: Front Pediatr 2022;10:812408, CC BY 4.0, via PMC | dfabdf29607e845adf51f6f3c9ffaf8b3fdc2a9786894718ba07a69b04e43999 | after `b-iem-mito`: The matching deep grey matter lesions of Leigh syndrome |

# Media plan: Big liver, big spleen, coarse face: glycogen, fat and lysosomal storage diseases

- `h-ist-sugar`: none. The types and the sample are read from tables and an algorithm.
- `h-ist-fuel`: none. Timing and diet are tables.
- `h-ist-lyso`: none. A cherry-red spot and a flask-shaped femur film would help later.
- `h-ist-mps`: none. A child's face is identifiable. A dysostosis multiplex film would help later.

## Coverage map

- Carbohydrate metabolism (107): glycogen storage `b-ist-gsd` to `b-ist-gsdrx`; galactose, fructose, gluconeogenesis `b-ist-carb`, `b-ist-galend`, `b-ist-syrup`; Pompe `b-ist-pompe`
- Lipid metabolism (106): fat oxidation `b-ist-fao`, `b-ist-faorx`; lipidoses `b-ist-lip` to `b-ist-spleen`; peroxisome and white matter `b-ist-white`, `b-ist-aldrx`; lipoproteins `b-ist-fh`
- Mucopolysaccharidoses (109): `b-ist-mpswhat` to `b-ist-neck`
- Zellweger syndrome, lipoprotein lipase deficiency: `b-ist-zell`
- Left out: mucolipidosis, Wolman disease, pentose defects, glycosylation disorders and rare lipoprotein disorders (few exam questions). Pyruvate defects and the metabolic crisis: `iem-approach-aminoacid`. Neonatal low glucose: `nmet-idm-hypoglycaemia`

## Verify

Confirmed while building:
- GSD I: cornstarch 1 to 1.5 g/kg every 3 to 4 hours and 1.5 to 2 g/kg every 4 to 5 hours, start at 6 to 12 months, glucose 8 to 10 and 4 to 8 mg/kg/min, allopurinol 10 mg/kg/day in 3 doses: PMC10354582, PMC13380477. Empagliflozin 0.3 to 0.66 mg/kg/day in reported children: PMC13469818.
- MCAD longest fast by age: PMC6091831 (PMC12619415, a German source, is stricter: 8, 10 and 12 hours by 1, 2 and after 2 years). Long-chain defects: newborn feeds at most 3 hours apart, no proof for carnitine: PMC13601914.
- Gaucher: commonest in Indian series, L444P: PMC10305895, PMC12513821, PMC12918591. Dose 60 units/kg every 2 weeks in children with type 3, 30 to 60 otherwise: PMC5758841, PMC12497977.
- Pompe 20 mg/kg every 2 weeks: PMC10354582, PMC13687816; up to 40 mg/kg weekly: PMC13797657.
- MPS enzyme doses, transplant before 24 to 30 months: PMC13406935, PMC10005963. Tividenofusp (US, March 2026) and pabinafusp (Japan): PMC13510929.
- Adrenoleukodystrophy MRI every 6 months from about 2 to 12 years: PMC12102243.
- Familial hypercholesterolaemia thresholds, statin age and goals: EAS consensus 2026, PMC13337236; LDL above 400 with xanthomas before 10: PMC13856820.
- Policy groups: list on static.pib.gov.in. Rs 50 lakh: Lok Sabha answer of 28 March 2025.

Reviewer (26 Dec 2026):
- Confirmed: high cholesterol thresholds of 175 and 135 mg/dL, statin from 6 and by 10 years, goals of 135 and 115 mg/dL (PMC13337236); MCAD fasting hours (PMC6091831); allopurinol 10 mg/kg/day in 3 doses in GSD I (PMC10354582); tividenofusp approval (PMC13510929).
- Added: `b-ist-zell` (Zellweger syndrome and lipoprotein lipase deficiency), no longer left out of the coverage map.
- The December 2026 additions to the rare-disease policy do not touch the diseases in this note.
- UNCHECKED: allopurinol limit of 300 mg a day in GSD I (found only for stones and other urate disorders, PMC13501462); no IV carnitine in long-chain defects; ages at death, white matter clues, the type table and the new block (standard teaching).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Allopurinol in glycogen storage disease: Kinderformularium (Dutch paediatric formulary) gives 10 to 20 mg/kg/day, at most 600 mg, so 300 mg is a cautious limit.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ist-cherry | https://pmc-oa-opendata.s3.amazonaws.com/PMC12955078.1/gr1.jpg | Cherry-red spots in both eyes of a child with Tay-Sachs disease (Figure 1) | Fundus photographs: Am J Ophthalmol Case Rep 2026;42:102548, CC BY 4.0, via PMC | 8063c95440605f6a78b62d25c352760a4d9b1a2b4f43b17a658b91737ffb0223 | after `b-ist-cherry`: Recognise the cherry-red spot |
| paed-ist-gaucher | in library | Bone marrow aspirate and biopsy in Gaucher disease: clustered Gaucher cells with wrinkled-paper cytoplasm (Figure 1) | Micrograph: Cureus 2026;18(1):e101435, CC BY 4.0, via PMC | 6a72a7eaa756a3f6e510aced851288bfc22f099e777cc6076cbd98a4afbed78e | after `b-ist-gaucher`: Recognise the Gaucher cell on a marrow film |
| paed-ist-ald | https://pmc-oa-opendata.s3.amazonaws.com/PMC13862592.1/247_2026_6796_Fig1_HTML.webp | Patterns of white matter change on MRI in X-linked adrenoleukodystrophy (Figure 1) | MRI: Pediatr Radiol 2026;56(13):2900-2919, CC BY 4.0, via PMC | 6f2502a3868a40fb7c1436760d639882b54b1f98ec954ad58b81e7b47de2e91f | after `b-ist-white`: Recognise the MRI pattern of adrenoleukodystrophy |
| paed-ist-spine | https://pmc-oa-opendata.s3.amazonaws.com/PMC8485863.1/jbsr-105-1-2611-g1.jpg | Gibbus with beaked vertebrae in mucopolysaccharidosis type VI (Figure 1) | Radiograph and MRI: J Belg Soc Radiol 2021;105(1):54, CC BY 4.0, via PMC | 53f49df2de9cabf3925e1ca23ab7dc803e784b3ffa0bd407f2eab83f2efdde72 | after `b-ist-mpst`: Recognise the MPS spine |

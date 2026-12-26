# Media plan: Short, brittle or bendy: skeletal dysplasia, osteogenesis imperfecta and Marfan syndrome

- `h-dys-short`: none. Body parts, genes and clues are tables; no pictures in this set.
- `h-dys-ach`: none. The age table carries it.
- `h-dys-brittle`: none. Types, doses and dense-bone diseases are tables; the fracture work-up is an algorithm.
- `h-dys-bendy`: none. Criteria, drugs and look-alikes are tables.

## Coverage map

- General considerations (735): `b-dys-define`, `b-dys-where`, `b-dys-work`
- Cartilage matrix (736), transmembrane receptors (737), ion transporters (738), transcription factors (739): `b-dys-genes`; achondroplasia in full: `b-dys-achon`, `b-dys-achcare`, `b-dys-cnp`
- Osteopetrosis and defective resorption (740): `b-dys-dense`, `b-q-dys-petro`
- Other inherited disorders (741): `b-dys-other`
- Osteogenesis imperfecta (742): `b-dys-oi` to `b-dys-abuse`
- Marfan (743): `b-dys-marfan`, `b-dys-ghent`, `b-dys-aortarx`, `b-dys-case`
- Ehlers-Danlos (744), cutis laxa (745): `b-dys-mimic`, `b-dys-hyper`
- Hyperphosphatasia (748): `b-dys-dense`. Osteoporosis (749): `b-dys-osteo`, `b-dys-steps`
- Left out: rare single genes beyond the clue table; hypophosphatasia care (Rickets note); molecular detail of 747 (not in this note's chapters).

## Verify

Confirmed while building:
- Pamidronate by age, 9 mg/kg/year ceiling, zoledronic acid 0.05 mg/kg 6-monthly from 2 years and 0.025 every 3 months under 2 years, no jaw necrosis reported in children: PMC10875302. Daily maximum 60 mg pamidronate and 4 mg zoledronic acid, vitamin D 20 ng/mL or more: PMC13498659.
- ISCD definition (one vertebral fracture, or 2 long bone by 10 or 3 by 19 with Z -2.0 or less): PMC10875302, PMC13498659.
- Achondroplasia MRI within 3 months, sleep study within 6 months: UK consensus 2026, PMC13217056. Most babies who died had no warning signs: PMC13082766. Vosoritide 1.57 cm a year: PMC13511201. Navepegritide FDA approval 27 Feb 2026, from 2 years: contemporarypediatrics.com report of the FDA action.
- Marfan drug ranges (losartan 0.4 to 1.4, atenolol 0.5 to 4 mg/kg), losartan 0.7 mg/kg to 50 mg: PMC7613630. Surgery at 5.0 cm, considered from 4.5 cm with risk, same in children: PMC13437636.
- Rare disease policy lists osteopetrosis (transplant) and OI (bisphosphonates): policy text on rarediseases.mohfw.gov.in (the copy opened may predate the 2021 edition).

Reviewer (26 Dec 2026):
- Confirmed: zoledronic acid and pamidronate schedules, GFR limit (adjust below 60), steroid stress cover: PMC10875302. Losartan 0.4 to 1.4 mg/kg, max 100 mg, and atenolol 0.5 to 4 mg/kg, with no difference between them: trial paper PMC4386623. Ghent systemic score: PMC13447783, PMC13114867.
- Corrected: AAP 2020 "asks for both" to a sleep study for all with imaging by signs, by the study, or at late diagnosis (AAP 2020 report, read through a page summary). First bisphosphonate dose now halved: zoledronic acid 0.025 mg/kg, max 2 mg; half dose "first pamidronate cycle, 2 to 3 years" to any age; not below GFR 30; run over 45 minutes; lower plan to 5 years (GOSH protocol). The vitamin D question now says he comes from pamidronate, so 0.7 mg is right. "Too much vitamin D adds bone" to "raises calcium and harms the kidneys". Atenolol: trial ceiling 250 mg named.
- Added: X-ray clue table (`b-dys-xray`), systemic score (`b-dys-score`), CA2 osteopetrosis, two-copy achondroplasia.
- UNCHECKED (standard teaching): atenolol 100 mg as usual ceiling; hearing test from 5 years in OI; alkaline phosphatase again at 2 to 3 months; gene to disease table; X-ray clue table; aortic dissection steps.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Atenolol to 4 mg/kg/day, at most 250 mg, in Marfan syndrome: Kinderformularium (Dutch paediatric formulary). 100 mg stays the usual ceiling.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-achondroplasia-newborn-films | https://pmc-oa-opendata.s3.amazonaws.com/PMC13584173.1/cureus-0018-00000114690-i01.webp | Achondroplasia in a newborn: pelvis, spine, skull and hand (Figure 1) | Radiographs: Cureus 2026;18(8):e114690, CC BY 4.0, via PMC | a4c8d3dc0433fa39561c34307b8e0fc1b43090be2298834a33c31e60e04d40b3 | after `b-dys-achon`: The set of films that names the disease at birth |
| paed-oi-type-3-newborn | https://pmc-oa-opendata.s3.amazonaws.com/PMC12753989.1/fped-13-1737710-g003.jpg | Severe osteogenesis imperfecta, type III, in a 9-day-old (Figure 3) | Radiographs: Front Pediatr 2025;13:1737710, CC BY 4.0, via PMC | 96ae39396390e22e91fa1a988b00c4f2a4003b31839ff2b527e9ce0ec73abc66 | after `b-dys-types`: What brittle bone looks like on the first film |
| paed-marfan-thumb-wrist-signs | https://pmc-oa-opendata.s3.amazonaws.com/PMC13062581.1/cureus-0018-00000104956-i01.jpg | Long fingers, thumb sign and wrist sign in Marfan syndrome (Figure 1) | Photos: Cureus 2026;18(3):e104956, CC BY 4.0, via PMC | c909f813869c8224556d9afa5ec53ff5cb4586428f6daa940a685422dadfabd5 | after `b-dys-score`: How to do the two signs that score most |
| paed-ectopia-lentis-child | https://pmc-oa-opendata.s3.amazonaws.com/PMC10680347.1/12886_2023_3230_Fig3_HTML.jpg | Lens displaced to the temporal side in a 5-year-old, pupil dilated (Fig. 3) | Photo: BMC Ophthalmol 2023;23:485, CC BY 4.0, via PMC | 7200d986e126e943243b323bf134b60b1a5711371ad9b11475030f61b5350375 | after `b-dys-ghent`: The eye sign that counts in the Ghent rules |

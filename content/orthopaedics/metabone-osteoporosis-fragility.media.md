# Media plan: osteoporosis for the orthopaedic surgeon

- `h-mbo-bone`: none. Cells, hormones and blood patterns are tables.
- `h-mbo-dx`: none. A vertebral fracture film set is already in the medicine note on osteoporosis.
- `h-mbo-fix`: algorithm `b-mbo-valg`.
- `h-mbo-next`: none. The service is a numbered list.
- `h-mbo-aff`: image `b-mbo-aff-image`.

## Coverage map

- Bone composition, cells, hormones, Wolff, blood patterns: `h-mbo-bone`
- Fragility fracture, work-up, pathological fracture, Singh index, CT, before planned surgery: `h-mbo-dx`
- Fixation in weak bone, by site, vertebral fracture, cement: `h-mbo-fix`
- Fracture liaison service, drugs, timing, India: `h-mbo-next`
- Atypical femoral fracture: criteria, warning pain, nailing, bowed femur, drugs after: `h-mbo-aff`
- Left to other notes: rickets, osteomalacia, hyperparathyroidism and Paget disease (next note of this chapter), hip fracture operations.

## Verify

Checked 25 Dec 2026:

- All drug doses, creatinine clearance 35, denosumab warning, vitamin D regimen, calcium: FACTS.md and medicine/osteo-treatment.
- T-score, bloods, two in three vertebral fractures missed, above T7: medicine/osteo-diagnosis. Tip-apex 25 mm, hip timing, zoledronic acid from 2 weeks: surgery/hipdis note.
- HORIZON recurrent fracture trial, within 90 days, deaths down 28%: PMC12409151, PMC13817532. No delay in union: PMC13592156, PMC13891228.
- L1 of 100 HU or less: PMC13796540.
- Fracture liaison service, odds ratio 0.70 for later fractures: Osteoporos Int 2021, s00198-021-05911-9 (deaths: no clear overall difference, so not claimed). India 1 to 9% of hospitals: PMC13325840.
- Calcitonin 50 to 100 IU daily by injection for up to 4 weeks: PMC12417299 (UK guideline 2024). Brace: PMC13069740. VERTOS IV: PMC13395949, PMC10965423. Cement indications: nice.org.uk TA279.
- Atypical fracture criteria: PMC12766619, PMC12504398, PMC11456720. Asian women, hazard ratio 4.84: PMC13629411. Other femur 28 to 40%, 47% progression without surgery: PMC12766619. 97% healed after a preventive nail, plate revision 31.3 v 12.9%: PMC12504398. Slow union (38 v 19 weeks): PMC12916922.
- Standard teaching, from knowledge: bone composition, hormone table, Singh index, a third of mineral lost before a film changes, fixation principles, bowed femur technique, teriparatide exclusions (also in the medicine note).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| mbo-atypical-femoral-fracture | https://pmc-oa-opendata.s3.amazonaws.com/PMC12225746.1/cureus-0017-00000085295-i01.jpg | Atypical femoral fracture: transverse subtrochanteric break with medial spike (Figure 1) | Radiograph: Cureus 2025;17(6):e85295, CC BY 4.0, via PMC | 3a62fabafcc1c1849ec98da74962f8ab3395c5e9070f265ab39b3903c9d9eca8 |

### Review

Reviewed 25 Dec 2026 by a different agent.

- Confirmed (sources opened): HORIZON 28% (PMC12409151), L1 100 HU (PMC13796540), calcitonin 50 to 100 IU up to 4 weeks (PMC12417299), brace (PMC13069740), VERTOS IV (PMC10965423), India 1 to 9% (PMC13325840), Asian hazard ratio 4.84 (PMC13629411), other femur 28 to 40% and 47% v 97% (PMC12766619), plates 31.3 v 12.9% (PMC12504398), slow union (PMC12916922), cement indications (NICE TA279 page). Drug doses match FACTS.md.
- Added: osteopenia range and FRAX, Genant grades (medicine/osteo-diagnosis), review at 5 years oral or 3 years IV and no holiday from denosumab (medicine/osteo-treatment).
- UNCHECKED: fracture liaison odds ratio 0.70 (the builder cites the paper; the reviewer could not open it); a third of mineral lost before a film changes; Singh index.
- Pictures: downloaded, sha256 and CC BY licence match, captions and alt text match what is seen, no face or patient name.

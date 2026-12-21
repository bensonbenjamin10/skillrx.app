# Media plan: cns-classification-principles (topic 1 of 4, chapter 40 Primary Intracranial Neoplasms, Perez & Brady 8e)

One line per level-1 section: what media it has, or none and why. 1 picture placed, no video, no lesson (no
step-by-step case in this chapter teaches better as a lesson than as text; none used in chapter 40).

- `h-cp-who`: none. Classification and markers are tables; a histology slide would not teach the molecular point.
- `h-cp-workup`: none. Wanted later: a CC BY MRI panel of tuberculoma versus neurocysticercosis versus glioma for the India block.
- `h-cp-volumes`: one picture.
  1. `b-cp-volumes-image`, after `b-cp-gbm-volumes`: planning CT in three planes with RTOG initial and boost PTVs, EORTC PTV and ESTRO-EANO PTV outlined on one glioblastoma (kind scan). Shows that the RTOG first-phase volume is the largest. Fig. 1 of the same paper (five definitions incl. ABTC, NCCTG) rejected as busier.
- `h-cp-oar`: none. Constraints are a table. Wanted later: a drawn OAR atlas slice (EPTN) showing hippocampi, cochleae, chiasm.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| gbm-rtog-eortc-estro-ptv | https://pmc-oa-opendata.s3.amazonaws.com/PMC12566177.1/medicina-61-01860-g002.jpg | RTOG, EORTC and ESTRO-EANO planning target volumes for glioblastoma (Figure 2) | Planning CT: Medicina (Kaunas) 2025;61(10):1860, CC BY 4.0, via PMC | e6ff55548656c1d77c60924785b319ca9b9eaf37efdade4221fd50051dc10c5c |

756 × 318 px (long side over 640). Licence checked in the PMC open-data JSON: `license_code` "CC BY". No face, no brand.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 40 (licensed text, read in context only; nothing saved). Own words and own tables. The chapter does not spell out EORTC versus RTOG margins; those come from the ESTRO-ACROP 2016 and ESTRO-EANO 2023 guidelines and NRG protocols.
- Coverage checked: CNS5 principles (layered diagnosis, Arabic grades, NOS/NEC), adult-type diffuse gliomas, molecular GBM, markers (IDH, 1p/19q, MGMT, CDKN2A/B, H3 K27, BRAF, methylation), ependymoma and meningioma molecular changes, MRI and PET, tissue exceptions, CSF timing, steroids, antiseizure drugs, patterns of failure (Hochberg-Pruitt, Wallner), EORTC-ESTRO vs RTOG/NRG volumes, LGG/meningioma/ependymoma/PCNSL volumes, QUANTEC and EPTN constraints, toxicity phases, pseudoprogression, RANO 2.0, necrosis treatment, hippocampal avoidance, follow-up.

## Verify

1. ESTRO-EANO 2023 glioblastoma CTV margin 15 mm (Niyazi, Radiother Oncol 2023) and whether it advises including FLAIR non-enhancing tumour in the GTV.
2. RTOG/NRG two-phase volumes: 46 Gy in 23 to GTV1 (FLAIR) plus 2 cm, 14 Gy in 7 to GTV2 plus 2 cm; PTV 3 to 5 mm.
3. CNS5: IDH R132H-negative tumours in patients under about 55 need sequencing (age cut-off wording).
4. Dexamethasone "about 4 to 8 mg a day" as the low effective range (the chapter gives 2 to 4 mg twice daily).
5. ASCO-SNO 2021 antiseizure prophylaxis wording (no prophylaxis; perioperative use optional).
6. Postoperative MRI within 48 to 72 hours.
7. QUANTEC: brainstem Dmax under 54 Gy, 1 to 10 mL up to 59 Gy; optic Dmax under 55 Gy, 55 to 60 Gy 3% to 7%; cord 0.2% at 50 Gy, 6% at 60 Gy, 50% at 69 Gy; cochlea mean 45 Gy or less; SRS V12 5 to 10 mL.
8. EPTN 2018 (Lambrecht): lens D0.03 mL 10 Gy, retina 45 Gy, lacrimal mean 25 Gy, pituitary mean 45 Gy and GH from about 20 Gy.
9. NRG CC001 hippocampal D100% 9 Gy and Dmax 16 Gy.
10. Pseudoprogression frequency "a fifth to a third"; RANO 2.0 12-week rule and confirmation scan.
11. NCCN follow-up intervals for high-grade (2 to 6 weeks after RT, then every 2 to 4 months for 2 to 3 years) and low-grade glioma.
12. Myxopapillary ependymoma CNS5 grade 2 (the chapter still calls it grade I; CNS5 changed it).

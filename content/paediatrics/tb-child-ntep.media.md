# Media plan: Childhood TB the NTEP way: suspect, sample, treat by weight and protect the contacts

- `h-tbc-suspect`: none. Clues and forms are a list and a table; no pictures in this set.
- `h-tbc-prove`: none. The algorithm carries it; no pictures in this set. A film of hilar nodes would help later.
- `h-tbc-treat`: none. Doses and bands are tables; no pictures in this set.
- `h-tbc-contact`: none. Tables; no pictures in this set.

## Coverage map

- Tuberculosis (261): `b-tbc-path` to `b-tbc-trial` (path, forms, tests), `b-tbc-bands` to `b-tbc-worse` (treatment, meningitis, follow-up, paradoxical reaction), `b-tbc-tpt` to `b-tbc-bcg` (contacts, newborn, BCG node)
- Principles of antimycobacterial therapy (260): `b-tbc-why`, `b-tbc-doses`, `b-tbc-dr`, side effects in `b-tbc-follow`
- Nontuberculous mycobacteria (263): `b-tbc-ntm`
- Left out: TB with HIV and antiretroviral choices (its own note, hiv-exposed-infected-child), drug-resistant drug doses (specialist centre)

## Verify

Confirmed while building:
- NTEP Paediatric TB Management Guideline 2022 read: definitions, doses and maximums, tablet bands, 2HRZE + 4HRE, 10-month continuation for brain and spine, steroids, 6H, 3HP bands, 6Lfx, 4R, newborn, BCG node. The IAP STG and ICMR workflow 2022 agree.
- NTEP DR-TB guideline (2024): under 14 years 9 to 11 months oral, bedaquiline from 5 years, BPaLM from 14 years.
- Central TB Division letter of 6 August 2025: 3HP at 2 to 14 years in all states, 6Lfx and 4R for contacts of resistant TB. Rs 1,000 a month: 2026 campaign document.
- 4-month course not in India's guideline and stool tests under study: MSF country factsheet, October 2024.
- Mild TB trial definition: PMC11755361. NTM excision 96% against 66%: PMC8535130. Infant risk 30 to 40%: PMC13849662. Prednisolone at most 60 mg: PMC12964819. Six-month meningitis course: PMC9167638.

Reviewer (26 Dec 2026):
- NTEP Paediatric TB Guideline 2022 reopened. Confirmed: Mantoux 10 mm (5 mm with HIV); drug doses and maximums; 6H 10 mg/kg under 10 years and 5 mg/kg from 10; 3HP bands from 2 years; 4R 15 then 10 mg/kg, max 600 mg.
- 4-month course: not in the 2022 guideline or the MSF factsheet (October 2024). A 2026 review in Annals of NAMS says uptake of shorter courses in NTEP "remains limited". A July 2026 magazine article claims adoption but names no order or children's rule. Six months kept.
- Corrected: gastric aspirate, fasting 4 to 6 hours -> overnight, 4 to 6 hours at the least; 6Lfx, no maximum -> at most 750 mg under 15 years (also PMC12378377); BCG node, first 6 months -> any time in the first year or so (all NTEP 2022).
- Added: abdominal TB row, IGRA (NTEP 2022).
- 4R: the 2022 guideline limited it to selected places at 0 to 14 years; the August 2025 letter is later and is followed.
- 3HR: not among the NTEP 2022 regimens; the MSF factsheet calls it an expert group recommendation. Left out here. The medicine note needs a check.
- UNCHECKED: WHO advice to delay BCG; ALT stopping limits; risk by age beyond infancy; stool NAAT in India since October 2024.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-tb-hilar-node-cxr | https://pmc-oa-opendata.s3.amazonaws.com/PMC9131565.1/12887_2022_3347_Fig1_HTML.jpg | Chest X-rays: right hilar node in childhood TB, with normal films (Figure 1) | X-ray: BMC Pediatr 2022;22:307, CC BY 4.0, via PMC | bdd01150ed4f5f847361de2ec18ddcc9b43e0399fe77c82ba4f25a4531d5794a | after `b-tbc-forms`: Find the hilar node, the commonest X-ray sign of childhood TB |
| paed-miliary-tb-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC10983680.1/12887_2023_4427_Fig3_HTML.jpg | Chest CT: miliary tuberculosis in a 12-year-old (Figure 3) | CT: BMC Pediatr 2024;24:223, CC BY 4.0, via PMC | 92b4457d50de443c665d475ae8d300183f8d2d9ace9fbd0202f484abf84b6435 | after `b-tbc-testlimits`: Recognise the miliary pattern, then look at the brain |
| paed-tb-meningitis-scan | https://pmc-oa-opendata.s3.amazonaws.com/PMC10891234.1/381_2023_6205_Fig1_HTML.jpg | MRI and CT: basal enhancement and infarct in TB meningitis (Figure 1) | MRI and CT: Childs Nerv Syst 2024;40(3):695-705, CC BY 4.0, via PMC | 9235f64db9fe81efcc2858a8871c5c9c100e38601a1bb6c9531494cda2c7eb6e | after `b-tbc-tbm`: The scan triad of TB meningitis: basal exudate, infarct, hydrocephalus |

# Media plan: Air, heat, radiation, a crowd of sick children, and the lab report

- `h-edl-env`: none. Exposures are a table.
- `h-edl-mass`: none. Agents are a table and the school event an algorithm. No picture of victims.
- `h-edl-lab`: none. Normal values are a table.

## Coverage map

- 757 environmental health: `b-edl-why`, `b-edl-hist`, `b-edl-expo`, `b-edl-inhaler`
- 758 ionising radiation: `b-edl-rad`, `b-edl-alara`, potassium iodide in `b-edl-proph`
- 763 biological and chemical terrorism: `b-edl-dis`, `b-edl-agents`, `b-edl-decon`, `b-edl-proph`
- 764 mass psychogenic illness: `b-edl-mpi`, `b-edl-flow`
- 769 laboratory testing: `b-edl-ref`, `b-edl-pre`, `b-edl-chase`, `q-edl-ppvq`
- 770 reference intervals: `b-edl-norm`
- Left out: chelation, arsenic and mercury in detail (poison-child); heat stroke in full (ortho-fracture-sport); treatment doses for anthrax, plague and smallpox, and cyanide antidote doses (rare, specialist centre); a full table of reference values (labs differ, use the local one).

Light note: 3 sections.

## Verify

Confirmed while building:
- Lead 5 and 45 micrograms/dL; atropine 0.05 mg/kg, at most 2 mg at first, doubled every 5 minutes; pralidoxime 30 mg/kg, at most 2 g: copied from poison-child. US nerve-agent tables allow atropine up to 5 mg a dose (PMC7235629).
- 1 to 2 blood cancers per 10,000 children after one CT, 12 years, 876,771 people analysed: EPI-CT, PMC10719096.
- AQI bands and advice: NCDC advisory on air pollution and health; bands also in PIB explainer, Sept 2026.
- Heat stroke 40 C, cool below 39 C, wetting and fanning before puberty: NPCCHH 2024, same as ortho-fracture-sport.
- Anthrax 60 days after inhaled exposure: CDC 2023. Ciprofloxacin 30 mg/kg/day in 2 doses, 500 mg a dose, doxycycline 4.4 mg/kg/day in 2 doses, 100 mg a dose: AAP and CDC, PMC4479255 (the 2023 child table was not readable).
- Potassium iodide by age, and within 24 hours before to 4 hours after: CDC page.
- Background equivalents 10 days, 7 months, 2.6 years: RadiologyInfo (RSNA and ACR).
- Clothing removes up to 80 to 90% of contamination: CHEMM, US HHS.
- Mass psychogenic illness, line-of-sight spread and handling: American Family Physician 2000;62:2649.
- Blood sample 3 mL/kg in 24 hours, less if ill: Howie, Bull WHO 2011;89:46.
- Hb low point and 10.5 cut-off: ida-nutritional-anaemia. Toddler creatinine: aki-ckd-hus.
- Two in three well children with one abnormal result in 20 tests: 1 minus 0.95 to the power 20 = 0.64. Predictive value 9 of 108 = 8%.

Reviewer (26 Dec 2026):
- Confirmed: lymphocytes lead until 4 to 5 years (PMC13610868); phosphatase higher in younger children (PMC13819035). Lead, atropine, pralidoxime, haemoglobin and creatinine match poison-child, ida-nutritional-anaemia and aki-ckd-hus. Sums rechecked: 64% and 8%.
- Corrected: benign phosphatase rise "2 to 4 months" to "within some months", with a repeat test (4 to 6 months in PMC11404655).
- Added: radioactive dust in `b-edl-decon` (clothing off, wash: PMC13369915).
- UNCHECKED (standard teaching): white count 30,000 on day 1; phosphatase two to three times adult; newborn potassium; TSH surge; 24-hour watch after a lung irritant; 15-minute eye rinse; 80 to 100 mL/kg blood in a preterm baby; vomiting and lymphocyte fall as signs of a large radiation dose. The background equivalents are adult-size estimates. The child table of CDC 2023 for anthrax did not open: doses stand on PMC4479255.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Anthrax: ciprofloxacin 15 mg/kg 12-hourly, at most 500 mg, and doxycycline 2.2 mg/kg 12-hourly, at most 100 mg: CDC 2023 (PMC10651316).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-age-reference-intervals | https://pmc-oa-opendata.s3.amazonaws.com/PMC13819035.1/cureus-0018-00000118895-i02.webp | Reference intervals by age for six blood tests (Figure 2) | Graph: Cureus 2026;18(10):e118895, CC BY 4.0, via PMC | f374777b7a529c5540dab035de94bff9f2c93243c7db2061c259eb9c49f01b3a | after `b-edl-norm`: Shows why adult ranges mislead |
| paed-lead-lines-knees | https://pmc-oa-opendata.s3.amazonaws.com/PMC11385717.1/cureus-0016-00000066574-i02.jpg | Lead lines at the knees of a child (Figure 2) | X-ray: Cureus 2024;16(8):e66574, CC BY 4.0, via PMC | e60d6d4353a8ca9c1df06a4bd5a03a3a86c68742db6c00bfbb7de9530552cf55 | after `b-edl-expo`: X-ray sign for the lead row |

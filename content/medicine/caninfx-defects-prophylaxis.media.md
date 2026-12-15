# Media plan: infections in cancer, the defect, the line, prophylaxis and vaccines (topic 1 of 1, Harrison's 21e ch. 74)

One line per level-1 section: the media it carries, or none and why. One picture placed, no video, one active
lesson (the only one in the chapter).

- `h-cif-defects`: none. The defect-to-organism map is a table; no picture shows an immune defect.
- `h-cif-sites`: one picture. After `b-cif-skin`: ecthyma gangrenosum, a black eschar with a wide red halo (kind:
  photo). Teaches the sign a learner must recognise at the bedside. The case's organism was Streptococcus pyogenes;
  the caption says so and names Pseudomonas as the classic cause in neutropenia. Rejected: the same article's
  Figure 1 (hand lesions) because a tablet screen with a brand name shows. A CT halo sign was not sought again:
  `asperg-aspergillosis` carries one.
- `h-cif-line`: the active lesson `b-cif-lesson` walks a patient with a Hickman line through paired cultures, the
  2-hour differential, remove-or-keep and the S. aureus plan. No picture: an exit site photo adds little to it.
- `h-cif-proph`: none. Drug choices by risk are a table.
- `h-cif-vax`: none. Schedules are a table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ecthyma-gangrenosum-eschar | https://pmc-oa-opendata.s3.amazonaws.com/PMC13378733.1/cureus-0018-00000111039-i02.jpg | Ecthyma gangrenosum: a black eschar with surrounding erythema on the upper arm (Figure 2) | Photo: Cureus 2026;18(6):e111039, CC BY 4.0, via PMC | 52b3597b8004e9bca90eb8cb69f1f61d1daf69eaabb91c826fce458de1dd4bdf |

Licence read from the S3 JSON: `license_code` "CC BY". Original 750 x 585 px. Not used by any other note (sha256 grep).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 74, pages 556 to 564 (whole chapter). Original writing; guidelines by name only.
- One topic: the chapter is 9 pages. Febrile neutropenia (definition, MASCC, empirical antibiotics, G-CSF) is not
  repeated: it lives in `oncemerg-neutropenia-viscosity` and is named by title in `b-cif-intro`; the trap
  `b-cif-fq-trap` matches that note's "no fluoroquinolone after fluoroquinolone prophylaxis".
- Tuning: 5 sections, 42 blocks, 10 questions (2, 2, 2, 2, 2), 22 cards (5, 4, 4, 5, 4), 1 picture, 1 active lesson.

## Verify

1. IgG threshold for immunoglobulin replacement in CLL and myeloma ("below about 400 to 500 mg/dL").
2. Prophylaxis table against ASCO/IDSA 2018 and current NCCN: fluoroquinolone threshold (ANC below 100 for over
   7 days); fluconazole groups; posaconazole groups; PJP list (prednisolone 20 mg a day for a month, temozolomide
   with RT, fludarabine, alemtuzumab, ALL, allo-HSCT); VZV prophylaxis with proteasome inhibitors; letermovir.
3. Fluoroquinolone prophylaxis and all-cause mortality (meta-analyses) and viridans streptococcal bacteraemia after
   high-dose cytarabine.
4. ASCO 2020 HBV PCO: universal testing (HBsAg, total anti-HBc, anti-HBs); prophylaxis for past infection with
   anti-CD20 or HSCT; duration "at least 12 months", and the "18 months after anti-CD20" view (EASL).
5. CRBSI (IDSA 2009): 2-hour differential time to positivity; removal list; CoNS lock 10 to 14 days; S. aureus 14
   days from first negative culture, 4 to 6 weeks if complicated; candidaemia 14 days after clearance (IDSA 2016).
6. Exit-site versus tunnel cut-off of 2 cm.
7. Vaccines: PCV20 or PCV21, or PCV15 then PPSV23 (ACIP 2024); recombinant zoster from age 19 for the
   immunocompromised; live vaccines 3 months after chemotherapy and 6 months after anti-B-cell antibodies
   (IDSA 2013); splenectomy vaccines 2 weeks before or after; HSCT inactivated from 3 to 6 months, MMR at 24 months.
8. India block: HBsAg 2 to 4% (NVHCP 2018); NTEP TPT 2021 risk groups (transplant, anti-TNF); fluoroquinolone
   resistance in E. coli and Klebsiella in ICMR AMRSN 2022.
9. Typhlitis antibiotic choice and surgical indications.

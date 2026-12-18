# Media plan: msclerosis-treatment (topic 2 of 2: relapses, DMTs, screening, pregnancy, symptoms)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No pictures,
no video, no active lesson (the chapter's lesson is in `msclerosis-diagnosis`).

- `h-msct-relapse`: none. A drug and a dose; a picture of an infusion would be decorative.
- `h-msct-dmt`: picture `b-msct-pml-img` after the question `bq-msct-pml` (picture pass, 18 Dec 2026), so it does not
  give the answer away: MRI of PML, large subcortical FLAIR lesion with U-fibre involvement and a diffusion rim
  (Radiol Case Rep 2026, a CLL patient; CC BY-NC-ND 4.0, so licence agreement, LEGAL-PENDING). The drug table carries
  the rest.
- `h-msct-screen`: none. Lists of tests; nothing to see.
- `h-msct-living`: none. Pregnancy plans and symptom drugs are tables; nothing visual teaches them.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| pml-mri-subcortical-flair | https://pmc-oa-opendata.s3.amazonaws.com/PMC13506259.1/gr2.webp | MRI in progressive multifocal leukoencephalopathy, subcortical FLAIR lesion with diffusion rim (Figure 2) | MRI: Radiol Case Rep 2026;21(11):5526-5532, CC BY-NC-ND 4.0, via PMC (licence agreement, LEGAL-PENDING) | 1cf245bc6516db65b2fec0839bd221759d258ac59176d700c168d278ee9b3732 |

Licence read from the PMC S3 .json: license_code "CC BY-NC-ND" (4.0), so the agreement route (LEGAL-PENDING). Size 1600 x 1810. No face, no brand name.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 444; `source.pages` is the whole chapter, 3462 to 3476. No block-level pages, figure
  numbers or quotations. Guidelines and trials cited by name.
- Scope: everything after diagnosis. Diagnosis, MRI and mimics are in `msclerosis-diagnosis`.
- Tuning: 4 sections, 37 blocks, 9 questions (2, 3, 2, 2), 18 cards (4, 5, 4, 5), 0 pictures, no lesson. Warm-up:
  `q-msct-steroid`, `q-msct-hbv`.

## Verify

1. Relapse: methylprednisolone 1 g a day for 3 to 5 days; COPOUSEP (Le Page, Lancet 2015) oral 1000 mg for 3 days
   non-inferior to IV. ONTT: oral prednisone 1 mg/kg alone followed by more recurrences.
2. Plasma exchange: 5 to 7 exchanges; "about 4 in 10 improve" (Weinshenker 1999) in the question explanation.
3. Efficacy tiers and the approximate relapse reductions (a third, a half, two-thirds or more) are rounded class
   figures, not single-trial numbers; check they do not mislead.
4. Alemtuzumab: thyroid disease "about a third", monitoring for 48 months after the last course.
5. Natalizumab PML risk factors and extended-interval dosing lowering risk (NOVA, observational data).
6. Vaccines: ECTRIMS/EAN 2023: live at least 4 weeks before, inactivated ideally at least 2 weeks before starting.
7. Pregnancy table: fingolimod stop about 2 months before conception; cladribine 6 months after last dose;
   alemtuzumab 4 months; anti-CD20 before conception and labels' waiting times (vary by drug and region: not
   stated in the note on purpose); natalizumab into the third trimester (often to about 30 to 34 weeks) with neonatal
   blood count; breastfeeding with monoclonals.
8. India: rituximab doses "500 mg to 1 g IV every 6 months after an induction dose" (practice ranges; no Indian
   guideline document named). The "Indian Academy of Neurology: practice statements" source is a generic pointer and
   needs a named document, or removal. NTEP TPT guideline 2021: check that people on immunosuppressive therapy are
   named among those tested for TB infection. NVHCP 2018 guideline name. Ivermectin before high-dose steroids where
   strongyloidiasis is common: practice, not a guideline; soften or source.
9. Fampridine cautions (seizures, CrCl below 50 mL/min contraindicated in EU label); amantadine and modafinil weak
   (TRIUMPHANT-MS 2021: neither beat placebo).
10. DMF and lymphopenia-linked PML; siponimod CYP2C9 genotype (contraindicated in *3/*3).

### Reviewer check (15 Dec 2026, different agent)

- 1, 6, 7, 9, 10 confirmed (COPOUSEP; ONTT; ECTRIMS/EAN 2023 vaccination: live 4 weeks, inactivated 2 weeks before;
  fingolimod 2 months, cladribine 6 months, alemtuzumab 4 months; TRIUMPHANT-MS; siponimod CYP2C9*3/*3).
- 2: Weinshenker et al., Ann Neurol 1999 (about 42% improved) now cited in the plasma exchange question in place of the
  AAN 2018 DMT guideline, which does not address plasma exchange.
- 4, 5 accepted (alemtuzumab monitoring 48 months; NOVA showed 6-weekly dosing keeps efficacy, PML reduction is from
  observational data). Anti-CD20 "no PML signal" softened to "PML very rare".
- 8 fixed: rituximab doses now from named Indian cohorts (Mathew T et al., Mult Scler Relat Disord 2020;43:102210:
  500 mg 6 to 12 monthly; Patil VA et al., Ann Indian Acad Neurol 2021;24(5):732-739: 1 g x 2 every 6 months).
  Generic IAN and 2015 supplement sources removed. NTEP PMTPT 2021 confirmed: "people initiated on immunosuppressive
  therapy" are a TPT target group (NTEP PMTPT FAQ). NVHCP 2018 guideline name confirmed. Ivermectin softened to
  "some clinicians" (practice, unsourced).

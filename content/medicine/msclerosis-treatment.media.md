# Media plan: msclerosis-treatment (topic 2 of 2: relapses, DMTs, screening, pregnancy, symptoms)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No pictures,
no video, no active lesson (the chapter's lesson is in `msclerosis-diagnosis`).

- `h-msct-relapse`: none. A drug and a dose; a picture of an infusion would be decorative.
- `h-msct-dmt`: none. The drug table carries it; a PML MRI (large non-enhancing subcortical lesion) would teach the
  natalizumab question and is a candidate for a later pass.
- `h-msct-screen`: none. Lists of tests; nothing to see.
- `h-msct-living`: none. Pregnancy plans and symptom drugs are tables; nothing visual teaches them.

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

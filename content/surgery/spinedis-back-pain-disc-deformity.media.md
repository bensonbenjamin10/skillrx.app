# Media plan: spinedis-back-pain-disc-deformity

- `h-sd-back`: none. Tables sort the pain.
- `h-sd-disc`: none. A disc MRI already teaches in the medicine note `backpain-red-flags-sciatica`.
- `h-sd-def`: none. No clean scoliosis film was looked for in the time allowed.
- `h-sd-inf`: `b-sd-pott-image`, MRI of thoracic tuberculosis with a prevertebral abscess.

No active lesson: tables and steps carry the decisions.

## Coverage map (chapter 37, from general knowledge of the subject)

- Red flags, roots, cauda equina, foot drop -> `h-sd-back`
- Disc prolapse, microdiscectomy, stenosis, cervical myelopathy (one line), spondylolisthesis -> `h-sd-disc`
- Scoliosis, bracing, surgery, kyphosis -> `h-sd-def`
- Tuberculosis, pyogenic and brucellar infection, paraplegia, fragility fracture, myeloma warning -> `h-sd-inf`
- Left out: spinal injury (chapter 30 note), metastatic cord compression, epidural abscess and spina bifida (neurosurgery note), axial spondyloarthritis treatment.

## Verify

Checked while building (Europe PMC, 25 Dec 2026):
- BrAIST 72% against 48%; benefit of more than 18 hours a day: PMC13805994.
- Fusion added to decompression gives no clear gain in low-grade slip (NORDSTEN): PMC13506984, PMC13601106.
- Meyerding grades by quarters, 50% and over as high grade: read in Europe PMC passages on spondylolisthesis (identifiers not kept).
- Spine-at-risk signs, two or more: PMC13535057.
- Pars stress fracture, about 3 months off sport: PMC7001669.
- Left thoracic curve predicts a cord anomaly: PMC4847178, PMC12588792.
- Brucellar spondylitis about 3 months of doxycycline combinations: PMC11747049.
- Vertebroplasty: small or no effect in blinded trials: PMC13769260.
- Spinal tuberculosis 12 months, cauda equina timing and residual volume agree with `cord-syndromes-compression`, `osteomyelitis-bone-infection`, `backpain-red-flags-sciatica` and `neurosurg-tumours-hydrocephalus-spine`.

Reviewed 25 Dec 2026 (different agent):
- Corrected from the ICMR musculoskeletal TB workflow (March 2022, icmr.gov.in PDF read): worsening before 3 months is often paradoxical, after 4 months suggests resistance. The note had said new pain or abscess at 2 to 3 months means resistance. Also added: four drugs for up to 4 months, 12 months in all, contrast MRI before stopping.
- 2HRZE then 10HRE: printed in the ICMR NTEP workflow PDF (paediatric column seen); the adult musculoskeletal workflow gives 12 months without naming the later drugs.
- Corrected: operate if no improvement within about 4 to 6 weeks (Tuli middle path, PMC13535057), was 3 to 4.
- Confirmed: brace 25 to 40 (PMC13695457), some to 45 (PMC13585927). Disc recurrence 5 to 11% (PMC13747712).
- Picture: downloaded, sha256 matches, CC BY 4.0, caption matches Figure 2, no names or numbers in the image.
- Still UNCHECKED: observation interval of 4 to 6 months in scoliosis; steps after loss of cord signal; NORDSTEN year.

Book check 26 Dec 2026 (Bailey & Love 28e ch 37, pp 508-525): confirmed traversing and exiting root rule, crossed leg raise, microdiscectomy steps, stenosis, Meyerding grades, Cobb 10 degrees, watch under 25, cord monitoring, disc spared in tuberculosis; corrected L4 row (L4 also lifts the ankle); added femoral stretch, bladder control and urgency, neck root surgery, fusion in situ, C1 on C2 slip in rheumatoid, fracture in ankylosing spondylitis, early-onset, congenital and Duchenne curves, Scheuermann limits; book differs on brace range (20 to 29), curve for surgery (beyond 40), age for early onset (8), cauda equina timing (24 hours), cement at 6 weeks, pregabalin for sciatica. Still UNCHECKED: 4 to 6 month interval in scoliosis, steps after loss of cord signal, NORDSTEN year. Review: cauda equina surgery now best within 24 hours of losing bladder or bowel control (book p 514), worse after 48 hours (PMC13646788); L4 row reworded.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| spinedis-tb-prevertebral-abscess-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC12507386.1/cureus-0017-00000091815-i02.jpg | Sagittal MRI: thoracic spinal tuberculosis with a prevertebral cold abscess (Figure 2) | MRI: Cureus 2025;17(9):e91815, CC BY 4.0, via PMC | a763d6e9d2571fa9a2b29eb8241436539902a6d5c6d4c2cf751c27f7f49bf92e |

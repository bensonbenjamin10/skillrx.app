# Media plan: spinedis-back-pain-disc-deformity

- `h-sd-back`: `b-sd-cesimg`, MRI of a large L4/5 disc with cauda equina syndrome (reused).
- `h-sd-disc`: `b-sd-slipimg`, MRI of an L5 on S1 slip (reused from `back-scoliosis-kyphosis-listhesis`).
- `h-sd-def`: `b-sd-cobbimg`, Cobb angles drawn on films (reused from the same note).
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

Deepened 26 Dec 2026: introduction, examination steps, early care of sciatica, how to measure a Cobb angle, reasons for each cut-off, one new question (`q-sd-sten`), three pictures. No dose, limit or old answer key changed; card `c-sd-shock` now points to `b-sd-microrisk`, where that text moved.
New facts checked: no gabapentinoids, benzodiazepines or oral steroids for sciatica, epidural for acute severe sciatica, none for claudication from central stenosis, stomach protection with NSAIDs (NICE NG59 recommendations page, read 26 Dec 2026); straight-leg raise sensitive, crossed raise specific (PMC10943478); femoral stretch method (PMC13739689); scoliometer 5 to 7 degrees (PMC11319255, PMC13079664); Cobb error about 3 to 5 degrees (PMC13803013); no proteolytic enzyme in tuberculosis (PMC12594495).
UNCHECKED, plain teaching: slack, mobile root as the end point of discectomy; ribs hump method detail.

## Drawings wanted

- After `b-sd-disc`: lumbar roots from behind at L4/5. Labels: L4 leaving, L5 crossing the disc, usual prolapse beside the midline, far lateral prolapse.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| spinedis-tb-prevertebral-abscess-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC12507386.1/cureus-0017-00000091815-i02.jpg | Sagittal MRI: thoracic spinal tuberculosis with a prevertebral cold abscess (Figure 2) | MRI: Cureus 2025;17(9):e91815, CC BY 4.0, via PMC | a763d6e9d2571fa9a2b29eb8241436539902a6d5c6d4c2cf751c27f7f49bf92e |
| lumbar-disc-l45-cauda-equina | https://pmc-oa-opendata.s3.amazonaws.com/PMC7815462.1/gr1.jpg | Sagittal T2 MRI: large L4-L5 disc herniation causing cauda equina syndrome (Figure 1) | MRI: Int J Surg Case Rep 2021;79:119-22, CC BY 4.0, via PMC | af20f830e5c45ba4fb18830ec3083c036c32697ad0cbbebc605aa0bd85e27706 |
| spondylolisthesis-l5-s1-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13242273.1/cureus-0018-00000108446-i01.jpg | Sagittal MRI: spondylolisthesis of L5 on S1 (Figure 1) | MRI: Cureus 2026;18(5):e108446, CC BY 4.0, via PMC | d51369f71765f1437ca018f011dfb4bab6881e2becf3b8698ea191b59df6ea91 |
| scoliosis-cobb-angles-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC12269717.1/cureus-0017-00000086210-i01.jpg | X-rays: Cobb angles in thoracic and lumbar scoliosis (Figure 1) | Radiographs: Cureus 2025;17(6):e86210, CC BY 4.0, via PMC | 6218283ac6ae0ce81f2ad28b59847bad48c2a5b66fe0aa70cb1a9090fbdbfca0 |

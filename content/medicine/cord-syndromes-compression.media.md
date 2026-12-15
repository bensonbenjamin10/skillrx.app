# Media plan: cord-syndromes-compression (topic 1 of 2, ch. 442: cord syndromes and acute compression)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed
(reused), no video. This topic holds the chapter's one active lesson (`b-cdc-lesson`: a man with prostate cancer taken
from back pain to dexamethasone, MRI, surgery-or-radiotherapy and prognosis), closing `h-cdc-mescc`.

- `h-cdc-localise`: none placed. A labelled axial cord diagram of the tracts with the Brown-Sequard, central and anterior
  cord territories shaded would teach well; it would be an own Decode-style redraw (origin `own`), not a found picture.
  Candidate for the redraw pass.
- `h-cdc-acute`: none placed. A sagittal MRI of a spinal epidural abscess would teach; Europe PMC was unreachable
  (503/500 and time-outs) for the whole search window, so no candidate could be found. Next pass.
- `h-cdc-mescc`: none placed; the active lesson carries this section. A sagittal T2 MRI of single-level metastatic
  epidural compression is wanted; not found for the same reason.
- `h-cdc-pott`: one picture.
  1. `b-cdc-pott-image`, after `b-cdc-pott`: sagittal T2 MRI of thoracic Pott's spine with an epidural collection
     indenting the cord at T6 to T7, and thoracolumbar disease. Teaches the cord compression and the skip lesions that
     make us image the whole spine. **Reused**: the same file is already in `tuberculosis.json` (`b-tb-pott-image`);
     its source title and credit are copied exactly, per the reused-picture rule. Alt text and caption are this note's
     own.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| pott-spine-t6-t7-t2-mri (reused; already imported for `tuberculosis`, import step should find it by hash) | https://pmc-oa-opendata.s3.amazonaws.com/PMC12282389.1/ofaf398f2.jpg | Sagittal T2 MRI: T6-T7 spondylodiscitis with abscess, and lumbar disease (Figure 2) | MRI: Open Forum Infect Dis 2025;12(7):ofaf398, CC BY 4.0, via PMC | e2e700a3c82a7446aa7bf4097a3590fc8f474738306d1515b7f987de53e57efb |

Licence read from the S3 `.json` (`license_code` "CC BY"). Size 777 x 389. No face, no brand; level labels and red
arrows are the authors'.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 442 (Diseases of the Spinal Cord); `source.pages` is the whole chapter, 3445 to 3455.
  No block-level pages, figure numbers or quotations. Guidelines cited by name.
- Scope: localisation and the cord syndromes, acute compression (epidural tumour, abscess, haematoma, disc), malignant
  epidural cord compression, Pott's spine. Myelitis, vascular, metabolic (SACD), infective and chronic myelopathies are
  in `cord-myelopathies`. Pott's spine is also in `tuberculosis` (pearl and picture); this note keeps the cord angle
  and the MRI comparison and does not contradict its "eats the disc; metastasis spares it" line.
- Tuning: 4 sections, 38 blocks, 8 questions (2, 2, 2, 2), 14 cards (5, 2, 4, 3), 1 picture, 1 lesson (4 steps,
  6 minutes). Warm-up: `q-cdc-bs`, `q-cdc-steroid`.

## Verify

1. Dexamethasone dose: NICE NG234 (2023) "16 mg as soon as possible", oral or IV, then 16 mg daily; the 10 mg IV then
   4 mg 6-hourly regimen called "equivalent" (it is 16 mg a day after the bolus). Check NG234 wording on
   tapering and on withholding steroids when lymphoma is suspected.
2. NICE NG234 MRI timing: "within 24 hours" for pain suggestive of spinal metastases with no neurology, "immediately"
   with neurological symptoms. Check exact wording (NG234 may say "within 1 week" for pain alone without neurology).
3. Epidemiology: about 5% of cancer patients; about 20% as first presentation; lung, breast, prostate each about 15 to
   20%; thoracic 60 to 70%; back pain first in over 90%.
4. Patchell 2005: 84% versus 57% ambulatory after treatment (figures not given in the note; only the direction).
5. SCORAD III (Hoskin, JAMA 2019): 8 Gy single versus 20 Gy in 5; ambulatory at 8 weeks 69.3% versus 72.7%;
   non-inferiority not formally shown at the pre-specified margin. The note says "close to"; reviewer to confirm the
   phrasing is fair.
6. Spinal epidural abscess: S. aureus about two thirds; full triad in a minority (often quoted 10 to 15%); antibiotic
   duration "usually 6 weeks or more".
7. Spinal TB treatment duration in India: Index-TB 2016 and NTEP (extended continuation phase for spinal/CNS TB,
   about 12 months). Confirm the current NTEP wording (some documents say 6 to 9 months may suffice for spinal TB
   without neurological deficit).
8. "Pott's spine is the most common form of skeletal TB in India": commonly quoted as about half of skeletal TB.
9. Cord segment versus vertebra offset ("about two levels in the lower thoracic spine") and cord end "L1 to L2".

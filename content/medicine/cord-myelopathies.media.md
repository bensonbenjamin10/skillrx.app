# Media plan: cord-myelopathies (topic 2 of 2, ch. 442: myelitis, vascular, metabolic and chronic myelopathies)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures (picture pass, 18 Dec 2026),
no video, no active lesson (the chapter's one lesson is in `cord-syndromes-compression`).

- `h-cdm-myelitis`: none placed (picture pass 18 Dec: not searched; the two vascular pictures took the slots). An LETM picture is already in `msclerosis-diagnosis` (`b-mscd-letm-image`); a short,
  eccentric MS cord lesion beside it would teach the length rule. Europe PMC was unreachable during the window.
  Candidate: sagittal and axial T2 of a short MS lesion versus an AQP4 LETM.
- `h-cdm-vascular`: 2 pictures (picture pass, 18 Dec 2026). `b-cdm-owl-image` after `b-cdm-asa`: axial T2 "owl's
  eyes" of an anterior spinal artery infarct (teaches the anterior-horn pattern and posterior-column sparing).
  `b-cdm-davf-image` after `b-cdm-davf`: sagittal T2, T1 and contrast MRI of a dural AV fistula (cord oedema plus
  dorsal flow voids).
- `h-cdm-metabolic`: none. The SACD MRI (inverted V) is already in `mega-causes-clinical` (`b-mcc-sacd-image`); this
  note refers to that note by title instead of repeating the picture.
- `h-cdm-chronic`: none placed. Wanted: sagittal T2 cervical spondylotic myelopathy with cord signal change, and a
  Chiari I with cervical syrinx. Next pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| owl-eyes-asa-infarct-axial | https://pmc-oa-opendata.s3.amazonaws.com/PMC10405022.1/cureus-0015-00000041549-i01.jpg | Axial T2 MRI of the cervical cord, owl's eyes sign in anterior spinal artery infarction (Figure 1) | MRI: Cureus 2023;15(7):e41549, CC BY 3.0, via PMC (licence agreement, LEGAL-PENDING) | 20af024b6cebd850f22ba6cb2f8a591d6ab1adaf7f228700920e5a4e3e5ed4cf |
| sdavf-mri-flow-voids | https://pmc-oa-opendata.s3.amazonaws.com/PMC4559784.1/kjr-16-1119-g002.jpg | Sagittal MRI of spinal dural arteriovenous fistula, cord oedema and perimedullary flow voids (Figure 2) | MRI: Korean J Radiol 2015;16(5):1119-31, CC BY-NC 3.0, via PMC (licence agreement, LEGAL-PENDING) | a78adc52a8e6b4de4312f03043dacfee29c72c110e685446dfeaa3993e5678fe |

Licences from the PMC S3 .json and XML: PMC10405022 CC BY 3.0, PMC4559784 CC BY-NC 3.0; both by the agreement route (LEGAL-PENDING). Sizes 750 x 536 and 792 x 475. LOOKED at both: no face, no brand name, no identifier. Neither used by another note (sha256 grep). Rejected: PMC3263543 CSM sagittal T2 (600 px).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 442; `source.pages` is the whole chapter, 3445 to 3455. No block-level pages,
  figure numbers or quotations.
- Cross-references by title: SACD detail goes to "Vitamin B12 and folate deficiency: causes, blood and nerves"
  (`mega-causes-clinical`) and "B12 and folate deficiency: tests, treatment and prevention" (`mega-diagnosis-treatment`).
  NMOSD and MS are named as causes only (chs 444 and 445 cover them).
- Tuning: 4 sections, 32 blocks, 8 questions (2, 2, 2, 2), 16 cards (4, 3, 5, 4), 0 pictures, no lesson. Warm-up:
  `q-cdm-letm`, `q-cdm-csm`.

## Verify

1. TMCWG 2002 criteria as listed (bilateral, sensory level, 4 h to 21 days, inflammation by CSF or gadolinium,
   compression excluded).
2. AAN 2011 transverse myelitis guideline: plasma exchange "possibly effective" (Level C) for TM not responding to
   steroids.
3. NMOSD drugs that worsen it: interferon beta, natalizumab, fingolimod (also alemtuzumab, dimethyl fumarate reported).
4. Spinal dural AVF: commonest spinal vascular malformation; men over 50; steroids can worsen it (case series).
5. Copper deficiency causes: zinc excess including some denture creams; bariatric surgery.
6. AO Spine and WFNS 2017 (Fehlings et al., Global Spine J): moderate and severe: surgery; mild: surgery or supervised
   structured rehabilitation; non-myelopathic compression with radiculopathy: counsel and follow, no prophylactic
   surgery; asymptomatic compression: no prophylactic surgery. Check the exact wording of the last two rows.
7. mJOA bands: mild 15 to 17, moderate 12 to 14, severe 0 to 11.
8. Neurolathyrism: toxin beta-ODAP (beta-N-oxalyl-L-alpha,beta-diaminopropionic acid); states named (MP, Bihar, Odisha);
   "now rare". The India block source "ICMR: Lathyrus sativus and neurolathyrism reviews" is a generic pointer and needs
   a named document (or removal).
9. Fluorosis states and the national programme name (NPPCF). "Indian Journal of Medical Research: fluorosis in India"
   is generic and needs a named article.
10. HTLV-1 endemic regions listed.

## Review (reviewer agent, 15 Dec 2026)

1. TMCWG 2002 criteria: confirmed as listed.
2. AAN 2011 (Scott et al.): plasma exchange possibly effective (Level C) after steroid failure; confirmed.
3. NMOSD-worsening drugs (interferon beta, natalizumab, fingolimod): confirmed; unchanged.
4. Spinal dural AVF facts: standard; steroid worsening from case series; unchanged.
5. Copper deficiency causes: standard; unchanged.
6. Fixed (error): AO Spine/WFNS 2017 (Fehlings, Global Spine J 2017;7(3S):70S-83S, PMC5684840). Non-myelopathic
   compression with radiculopathy: "offering either surgical intervention or nonoperative treatment" with close serial
   follow-up (the note had "not prophylactic surgery"). Without radiculopathy: no prophylactic surgery; counsel and
   follow clinically. Moderate and severe: surgery; mild: surgery or supervised structured rehabilitation (confirmed).
7. mJOA bands confirmed (mild 15-17, moderate 12-14, severe 0-11).
8. Neurolathyrism: generic ICMR source replaced by Dwivedi MP, "Epidemiological aspects of lathyrism in India: a
   changing scenario", in The grasspea: threat and promise (Third World Medical Research Foundation, 1989).
9. Fluorosis: generic IJMR source replaced by Susheela AK, Current Science 1999;77(10):1250-6. NPPCF wording changed
   from "tests water and provides defluoridation" to surveys, diagnosis, treatment and rehabilitation (its stated scope).
10. HTLV-1 regions: standard; unchanged.
SACD block cross-checked against `mega-causes-clinical` and `mega-diagnosis-treatment`: consistent (titles match).

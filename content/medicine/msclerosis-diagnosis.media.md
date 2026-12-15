# Media plan: msclerosis-diagnosis (topic 1 of 2: recognising MS and making the diagnosis)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video. This topic holds the chapter's one active lesson (`b-mscd-lesson`: one woman with optic neuritis
taken through typical-or-not, region count, the missing piece and the diagnosis), in `h-mscd-diagnosis`.

- `h-mscd-what`: none. Pathology, risk factors and courses are words and a table; a plaque cartoon or a course graph
  would be decorative.
- `h-mscd-clinical`: none placed. An INO photo series or a fundus in optic neuritis would teach; none found in the
  time cap (a fundus with pale discs appears in the next section's picture). Candidate for a later pass.
- `h-mscd-diagnosis`: one picture.
  1. `b-mscd-tests-image`, after `b-mscd-csf`: CSF oligoclonal band gel (CSF versus paired serum), a delayed VEP P100
     and pale optic discs, from one patient. Teaches what "CSF-specific bands" and "delayed P100" look like.
  A typical MS brain MRI (sagittal FLAIR with Dawson's fingers, axial ovoid periventricular lesions) is the picture
  this section most wants. Searched in the cap and rejected: PMC12998394 Figs 1 and 2 (lesions not visible at the
  shown size), PMC13323187 Fig 1 (676 x 176, too small), PMC13844143 Fig 1 (leukodystrophy-like atypical pattern,
  would mislead), PMC13768851 (600 px). Next pass should find one.
- `h-mscd-mimics`: one picture.
  2. `b-mscd-letm-image`, after `b-mscd-nmo-table`: sagittal T2 thoracic cord with a lesion over about nine segments,
     arrows at both ends. Teaches "longitudinally extensive" against the short MS lesion. The patient's cause was
     paraneoplastic, not NMOSD, and the caption says so.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ms-ocb-vep-disc-pallor | https://pmc-oa-opendata.s3.amazonaws.com/PMC13844143.1/medi-105-e51805-g002.webp | CSF oligoclonal bands, delayed visual evoked potential and optic disc pallor in multiple sclerosis (Figure 2) | Investigations: Medicine (Baltimore) 2026;105(49):e51805, CC BY 4.0, via PMC | 5125e3968956a5b5a015104771787a61f915442b86ed3f58ae5ca6d9dab077d4 |
| letm-thoracic-t2 | https://pmc-oa-opendata.s3.amazonaws.com/PMC13688586.1/cureus-0018-00000116743-i02.webp | Sagittal T2 MRI showing longitudinally extensive thoracic myelitis (Figure 2) | MRI: Cureus 2026;18(9):e116743, CC BY 4.0, via PMC | fa9114119d9b403e23354211a323d83072db64b7ab5921bf0211010283c3145e |

Both licences read from the S3 `.json` (`license_code` "CC BY"). Sizes 1600 x 1496 and 1600 x 1493. Neither shows a
face or a brand; the gel's lane labels are handwritten letters, and the authors blanked the patient lines in green.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 444; `source.pages` is the whole chapter, 3462 to 3476. No block-level pages, figure
  numbers or quotations. Guidelines cited by name.
- Scope: pathogenesis, epidemiology, courses, clinical features, MRI, CSF, McDonald 2024, mimics. All treatment
  (relapse, DMTs, screening, pregnancy, symptoms) is in `msclerosis-treatment`. NMOSD and MOGAD appear only as mimics;
  ch. 445 covers them fully.
- Tuning: 4 sections, 41 blocks, 9 questions (2, 2, 2, 3), 19 cards (5, 5, 5, 4), 2 pictures, 1 lesson (4 steps,
  6 minutes). Warm-up: `q-mscd-dis`, `q-mscd-nmo`.

## Verify

1. McDonald 2024 (Montalban et al., Lancet Neurol 2025): the exact rule set. Written as: optic nerve a fifth region
   (MRI, OCT or VEP); DIS in 4 or more regions sufficient alone; DIS in 2 to 3 needs DIT, positive CSF (OCB or kFLC
   index) or the central vein sign; MS diagnosable in RIS on the same evidence; extra support over 50 or with
   vascular risk or migraine. Check the CVS threshold wording ("enough lesions"; the paper uses a count or "select
   six" rule) and whether paramagnetic rim lesions count as supporting evidence; check whether the RIS route needs
   DIT or CSF in all cases.
2. PPMS criteria: the list `b-mscd-ppms` follows 2017 (one year of progression plus 2 of 3). Check whether the 2024
   revision changed PPMS (it may fold it into the same five-region framework) and update if so.
3. EBV: Bjornevik et al., Science 2022, hazard ratio about 32 (written "about 32-fold").
4. OCB positivity "over 90% in Western series" and lower in Indian MS (Indian series report roughly half to
   three-quarters; no figure is given in the note). Confirm with an Indian series.
5. Lublin course shares: RRMS about 85% at onset; PPMS 10 to 15%. First-degree relative risk 2 to 4%.
6. NMOSD sex ratio about 9 to 1 (AQP4-positive); OCB under 30% in NMOSD.
7. India block sources: Pandit L et al., Mult Scler 2015 (review of NMO demographics); Ann Indian Acad Neurol 2015
   supplement on MS in India; "Indian Academy of Neurology: NMOSD and MS practice statements" is a generic pointer and
   needs a named document, or should be removed.
8. Lesson step 2: optic nerve enhancement with non-enhancing brain lesions treated as DIT; check this is accepted
   under 2024 (a symptomatic enhancing lesion counts since 2017).

### Reviewer check (15 Dec 2026, different agent)

- 1, 8 confirmed and fixed against Montalban et al., Lancet Neurol 2025 (ECTRIMS 2024 McDonald slide deck; Neurology
  2026 review "Application of the 2024 McDonald criteria"): 4+ regions sufficient in a typical presentation; 2 to 3
  regions need DIT, CSF (OCB or kFLC index) or CVS by "select six" (or over half when under 10 lesions); single-region
  route with CVS or a PRL plus DIT or CSF (not taught); RIS needs 2+ regions plus DIT, CSF or CVS (text now says so);
  over 50, vascular risk or headache: a cord lesion, CSF or CVS strongly advised (added). An enhancing optic nerve
  lesion fulfilling DIT is used in the Neurology review's worked example. Lesson step 3 reworded: DIT already met, so
  CSF and antibodies are for "no better explanation".
- 2 fixed: PPMS list rewritten to 2024 (12 months of progression + DIS, with 2+ cord lesions alone sufficing, + DIT,
  CSF or CVS); 2017 rule noted as the older one.
- 3, 5, 6 accepted (Bjornevik HR 32.4; Lublin; NMOSD female predominance up to 9:1, OCB 15 to 30%).
- 4, 7 fixed: Indian OCB claim reworded per Singhal and Advani, Ann Indian Acad Neurol 2015;18(Suppl 1):S2-S5 (low
  yield in older series attributed partly to technique; no figure given). Generic IAN source removed; Pandit L et al.,
  Mult Scler 2015;21(7):845-853 kept.
- Pseudo-relapse "lasts hours, not days" corrected: it lasts as long as the trigger.

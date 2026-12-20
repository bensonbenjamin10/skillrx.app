# Media plan: enceph-viral-hsv (topic 1 of 2, ch. 137: recognising encephalitis, HSV and other viruses)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture placed (picture pass, 18 Dec 2026),
no video. This topic holds the chapter's one active lesson (`b-env-lesson`: a teacher with HSV encephalitis taken
through acyclovir first, an early negative PCR, acyclovir nephrotoxicity and post-HSV anti-NMDA receptor
encephalitis), in `h-env-hsv`.

- `h-env-recognise`: none. Definitions and criteria are a table; a picture would be decorative.
- `h-env-tests`: `b-env-mri-image`, after `b-env-mri`: axial FLAIR MRI of HSV encephalitis with right medial temporal
  and insular high signal, the other side spared. Picture pass 18 Dec 2026; CC BY 4.0, 1600 x 799, no face or
  identifier. A JE thalamic MRI beside it is still wanted (the one found, PMC12465361, was 596 px); next pass.
- `h-env-hsv`: none; the active lesson carries this section.
- `h-env-others`: none. A rabies hydrophobia photo would identify a patient; a virus table teaches better.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| hsv-encephalitis-flair-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13672815.1/gr1.webp | FLAIR MRI in HSV encephalitis, right mesial temporal and insular high signal (Figure 1) | MRI: Radiol Case Rep 2026;21(12):6422-7, CC BY 4.0, via PMC | b6a6def580ae4eb268226249fe5df3fc2d262d7cc367221c8d9cfbb451b121cd |

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 137 (Encephalitis); `source.pages` is the whole chapter, 1094 to 1099. No
  block-level pages, figure numbers or quotations.
- Scope: definition and IEC 2013 criteria, history, CSF, PCR, MRI, EEG, empirical cover, HSV (acyclovir, supportive
  care, post-HSV autoimmunity), other viruses (VZV, CMV, HHV-6, enteroviruses, arboviruses, rabies, Nipah). Autoimmune
  encephalitis in full, AES, JE and scrub typhus are in `enceph-autoimmune-aes`; JE and the CSF patterns are cross-
  referred to `arbo-chik-zika-je` and `mening-viral-csf` by title.
- Tuning: 4 sections, 32 blocks, 7 questions (1, 2, 2, 2), 14 cards (3, 3, 4, 4), 0 pictures, 1 lesson (4 steps,
  6 minutes). Warm-up: `q-env-acyclovir`, `q-env-pcr`.

## Verify

1. IEC 2013 (Venkatesan et al.) wording of major and minor criteria, as in the table.
2. HSV PCR sensitivity and specificity (about 96% and 99% in older series); early negatives within 72 hours; repeat at
   3 to 7 days (IDSA 2008).
3. When acyclovir can stop: ABN/BIA 2012 allows stopping if an alternative diagnosis is made, or HSV PCR negative on CSF
   taken 72 hours or more after onset with unaltered consciousness, normal MRI and CSF under 5 cells. The note gives a
   shortened version; reviewer to check it is not misleading.
4. ABN/BIA 2012 on repeat LP at the end of treatment (14 days; 21 if immunocompromised; continue if PCR positive):
   confirm the "selected patients" wording.
5. HSV-1 about 90% of adult HSE; untreated mortality about 70%; treated about 10 to 20%.
6. Post-HSV autoimmune encephalitis about 27% (Armangue et al., Lancet Neurol 2018), usually within 2 to 3 months.
7. Steroids in HSE: DexEnceph trial status (results may now be published); wording says "not routine".
8. Rabies: India about a third of global deaths (WHO); paralytic form about a third of cases; ID schedule "Updated Thai
   Red Cross, days 0, 3, 7" (NCDC 2019); rabies monoclonal antibody approved in India.
9. Nipah outbreak years in Kerala (2018, 2019, 2021, 2023, 2024; 2025 cases also reported) and West Bengal (2001,
   2007).
10. HHV-6 post-transplant limbic encephalitis with hyponatraemia (SIADH) association.

## Review (reviewer agent, 15 Dec 2026)

1. IEC 2013 table: confirmed against Venkatesan et al., Clin Infect Dis 2013 (major plus 2 minor possible, 3 or more probable).
2. PCR: kept "about 95% or more" (IDSA 2008 cites 98% sensitivity, 94% specificity); early negatives and repeat at 3 to 7 days confirmed.
3. Stopping rule: corrected to the full ABN/BIA 2012 wording (PCR negative more than 72 h after onset, unaltered consciousness, normal MRI, CSF under 5 cells).
4. End-of-treatment LP: ABN/BIA recommends a repeat LP at 14 to 21 days for proven HSE, weekly PCR if still positive; "selected patients" removed.
5. Mortality figures: standard (IDSA, Harrison); unchanged.
6. Armangue 2018 confirmed: 27%; age 4 or under choreoathetosis and reduced consciousness, older mostly psychiatric. Text corrected; question child changed from 7 to 3 years.
7. DexEnceph published (Lancet Neurol, Jan 2026): dexamethasone safe, no benefit on 26-week verbal memory. Block updated.
8. Rabies paralytic form corrected to about a fifth (WHO). NGRP 2019 ID Updated TRC and monoclonal antibody: confirmed.
9. Nipah years replaced by "since 2018"; West Bengal 2001 and 2007 named.
10. HHV-6 post-transplant limbic encephalitis with SIADH: confirmed.

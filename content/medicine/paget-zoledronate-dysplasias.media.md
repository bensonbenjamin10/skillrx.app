# Media plan: Paget's disease of bone, fibrous dysplasia and the dense-bone disorders (topic 1 of 1, Harrison's 21e ch. 412, pages 3209-3216)

Wave 3 light note. 2 pictures (both films that teach a sign), no video, no active lesson.

- `h-pg-paget`: `b-pg-skull-image`, lateral skull X-ray with the cotton wool appearance.
- `h-pg-rx`: `b-pg-tibia-image`, tibia X-ray with the blade-of-grass front and a lytic lesion (teaches the trap:
  new pain or a new lytic area in pagetic bone needs imaging for tumour).
- `h-pg-fd`: none found in this pass. A ground-glass femur or a shepherd's crook deformity would teach; search again in
  the media pass (Europe PMC returned 503 for this search).
- `h-pg-dense`: none. A rugger-jersey or sandwich spine film would teach; not searched in this pass.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| paget-skull-cotton-wool | https://pmc-oa-opendata.s3.amazonaws.com/PMC13213082.1/luag100f2.jpg | Lateral skull radiograph in Paget's disease, cotton wool appearance (Figure 2) | Radiograph: JCEM Case Rep 2026;4(7):luag100, CC BY 4.0, via PMC | c342584d4fefcc5fa3ea5cfd44677568cd04817bc8da7ddf69f0091f8ca77287 |
| paget-tibia-blade-of-grass | https://pmc-oa-opendata.s3.amazonaws.com/PMC13521002.1/gr6.webp | Paget's disease of the tibia with blade-of-grass sign and a lytic lesion (Figure 6) | Radiograph: Radiol Case Rep 2026;21(11):5450-5, CC BY 4.0, via PMC | 5edd52cfa60e14511962e48b1cb6df2eeaad44a65c5951d22a1e621f061af2b6 |

Both licences read from the PMC S3 .json: license_code "CC BY". Sizes 792 x 792 and 1592 x 1579. No faces, no brand
names (the tibia film carries a side marker "R TK" and "PORTABLE"; no patient identifier).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 412. Original writing.
- Tuning: 4 sections, 23 blocks, 4 questions (1, 1, 1, 1), 10 cards (4, 2, 1, 3), 2 pictures, 0 lessons. Warm-up:
  `q-pg-alp`, `q-pg-zol`.
- No alias repeats the chapter title "Paget's Disease and Other Dysplasias of Bone".
- Osteogenesis imperfecta is taught in the ch. 413 note and referred to by its exact title in the summary:
  "Marfan syndrome, Ehlers-Danlos and osteogenesis imperfecta: heritable connective tissue disorders".

## Verify

1. Paget's: about 1 in 7 (15%) have an affected relative; SQSTM1 in familial cases; rare in India and Asia.
2. Osteosarcoma risk under 1%.
3. Zoledronic acid 5 mg IV over at least 15 minutes; eGFR cut-off 35 mL/min; acute-phase reaction.
4. Risedronate 30 mg daily for 2 months; alendronate 40 mg daily for 6 months.
5. PRISM trial (and PRISM-EZ): intensive treatment to normalise ALP did not improve clinical outcomes; 2019
   guideline advises against treating asymptomatic disease to normalise ALP.
6. Fibrous dysplasia malignant change under 1%; radiotherapy raises risk; lesions become less active after puberty.
7. Infantile osteopetrosis gene TCIRG1 (commonest); adult dominant CLCN7; carbonic anhydrase II triad; pyknodysostosis
   cathepsin K features.
8. Zoledronic acid on NLEM 2022 (check the exact listing, e.g. under anticancer or bone section).
9. Indian centres reporting HSCT for infantile osteopetrosis (no specific citation given; keep general).

## Review (reviewer agent, 17 Dec 2026)

Pictures: both re-downloaded; sha256 and sizes match; S3 .json license_code "CC BY" for both. Looked at both: skull
film shows the enlarged, patchy cotton-wool vault (no face); tibia film shows the green-arrow tapered front and the
red-arrow lytic lesion (article: lung carcinoma metastasis, PMC13521002), captions and alt text accurate.
Confirmed: items 1-7 (Ralston JBMR 2019; Singer JCEM 2014; PRISM/PRISM-EZ; risedronate 30 mg x 2 months,
alendronate 40 mg x 6 months; zoledronate contraindicated below CrCl 35).
Fixed:
- Item 5 / `b-pg-pearl`: Endocrine Society 2014 recommends a bisphosphonate for active disease at risk of future
  complications (guidelinecentral summary); only the 2019 guideline advises against treating asymptomatic disease to
  normalise ALP. Pearl now says so.
- Item 8: NLEM 2022 lists zoledronic acid only as 4 mg injection, section 7.4 (palliative care), tertiary level
  (NHSRC copy of NLEM 2022). India block reworded.
- Item 9 kept general (no named centre).

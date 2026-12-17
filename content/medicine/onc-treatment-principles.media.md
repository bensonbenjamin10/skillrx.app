# Media plan: principles of cancer treatment (Harrison's 21e ch. 73, topic 1 of 1)

One line per level-1 section: the media it carries, or none and why. 1 picture placed, no video, no active lesson
(irAE handling is taught by the grade pearl, the trap and two questions; a lesson would repeat them).

- `h-onctx-intent`: none. RECIST is arithmetic, taught by the table and a worked question.
- `h-onctx-chemo`: 1 photo, `b-onctx-hfs-image`: capecitabine hand-foot syndrome in an Indian patient, with
  hyperpigmentation rather than redness. It teaches the sign as it looks in darker skin, which most textbook
  pictures (pale skin, red palms) do not.
- `h-onctx-targeted`: none. An irAE photo (vitiligo, rash) would usually show a face; the table carries the content.
- `h-onctx-rt`: none. A dose-distribution picture would be decorative at this depth.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| capecitabine-hand-foot-syndrome | https://pmc-oa-opendata.s3.amazonaws.com/PMC11341071.1/cureus-0016-00000065151-i01.jpg | Capecitabine hand-foot syndrome with hyperpigmented palms and soles (Figure 1) | Photo: Cureus 2024;16(7):e65151, CC BY 4.0, via PMC | 2fb3676b02d66a7f8546fbbe011291bf96c082b7722397a7fdc72e4f0cef8ac8 |

Licence checked in the S3 record (`PMC11341071.1.json`): `license_code` "CC BY". Size 750 x 622. Looked at: no
face, no brand name. Source caption: palms and soles with discoloration, grade 1 hand-foot syndrome; the patient,
56, had rectosigmoid cancer on oxaliplatin and capecitabine. Europe PMC returned 503 on 17 Dec 2026, so found
through OpenAlex as the brief allows. sha256 not used by any other note.

## Drafting notes (builder, 17 Dec 2026)

- Wave 3 light note for a 27-page chapter. 4 sections, 24 blocks, 5 questions (1, 2, 2, 0), 12 cards (3, 3, 4, 2).
  Warm-up: `q-onctx-recist`, `q-onctx-colitis`.
- Cross-refers: Oncologic emergencies: febrile neutropenia, hyperviscosity and metabolic crises; Lung cancer: driver
  genes, targeted therapy, immunotherapy and small cell; Cancer survivorship: late effects, cardio-oncology and second
  cancers (built in the same batch).
- The source's own caption calls the picture grade 1; our caption does not grade it.

## Verify

1. RECIST 1.1 definitions as tabled (5 targets, 2 per organ; 10 mm; nodes 15 mm short axis; CR nodes under 10 mm;
   PR 30%; PD 20% and 5 mm from nadir or new lesion).
2. iRECIST: repeat imaging 4 to 8 weeks after iUPD. Pseudoprogression "under 10%" in most series.
3. Nadir 7 to 14 days.
4. ASCO 2020 four-drug antiemetic regimen for high emetic risk (cisplatin), and olanzapine continuation days 2 to 4.
5. DPYD testing: EMA 2020 recommendation; availability in India.
6. ASCO 2021 / ESMO 2022 irAE management: grade 2 prednisolone 0.5 to 1 mg/kg; grade 3 to 4 methylprednisolone
   1 to 2 mg/kg; taper 4 to 6 weeks; infliximab or vedolizumab if no response in about 48 to 72 hours.
7. Grade 3 colitis: 7 or more stools a day above baseline (CTCAE).
8. Hypophysitis mainly with anti-CTLA-4; endocrine irAEs: ICI may continue once replaced.
9. Single 8 Gy fraction equivalent pain relief for bone metastases (retreatment more often).
10. Low-dose nivolumab trial: Patil VM et al., J Clin Oncol 2023;41(13):2350-61, overall survival benefit.
11. PM-JAY oncology packages; NLEM 2022 includes many cytotoxics; biosimilars named.
12. Radiotherapy machine shortfall in India (stated without a number).

## Review (reviewer agent, 17 Dec 2026)

Picture: downloaded the S3 file; sha256 2fb3676b...8ac8 and 750 x 622 match the block; `license_code` "CC BY" in
`PMC11341071.1.json`; looked at it: two palms above two soles, darkly pigmented, dry, fissured and peeling, IV line
taped at one wrist, purple sheet; no face, no brand name. The article confirms a 56-year-old man with rectosigmoid
cancer on oxaliplatin and capecitabine, so the caption ("in a man") and alt text are accurate. Credit format correct.
Confirmed: RECIST 1.1 (Eisenhauer 2009) as tabled; iRECIST (Seymour 2017) confirm at 4 to 8 weeks; pseudoprogression
under 10%; nadir 7 to 14 days; ASCO 2020 four-drug HEC regimen; EMA 2020 DPYD testing; ASCO 2021 irAE doses
(grade 2 prednisone 0.5 to 1 mg/kg; grade 3 to 4 methylprednisolone 1 to 2 mg/kg; taper 4 to 6 weeks; infliximab
or vedolizumab after 48 to 72 h); CTCAE v6.0 (released early 2026) keeps diarrhoea grade 3 as an increase of 7 or
more stools a day over baseline; hypophysitis mainly anti-CTLA-4; single 8 Gy fraction. Low-dose nivolumab trial is
Patil VM et al. J Clin Oncol 2023;41(2):222-32 (median OS 10.1 vs 6.7 months); the Verify list's "41(13):2350-61" was
wrong, but the note itself cites only "J Clin Oncol 2023".
Fixed: irAE grade 3 now "hold" and grade 4 "usually stop for good" (ASCO 2021: grade 3 hold, grade 4 permanently
discontinue, endocrine excepted), in the pearl, summary and card.
Still open: PM-JAY package and NLEM wording kept general; radiotherapy machine shortfall stated without a number.

# Media plan: thyroid nodules, ultrasound risk, FNA and Bethesda (ch. 385, topic 1 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, and the chapter's one active lesson (`b-tn-lesson`: a 2 cm nodule from TSH to the cytology report:
first test, scoring TI-RADS points, the FNA size threshold, the action for Bethesda IV).

- `h-tn-first`: none. Risk clues and the TSH-first rule are text and a table; a neck photo would show a face.
- `h-tn-us`: one picture.
  1. `b-tn-us-image`, after `b-tn-usfeat`: two papillary cancers on greyscale ultrasound (solid, hypoechoic, punctate
     echogenic foci, taller than wide, irregular margin), both TI-RADS 5 (kind scan). Teaches what the suspicious
     features look like before the points tables.
- `h-tn-fna`: none. Bethesda is a table of categories and risks; a cytology smear belongs to the cancer topic's histology.
- `h-tn-benign`: none. The active lesson practises the whole work-up; no picture adds to the follow-up rules.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| thyroca-tirads5-papillary-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13634164.1/cureus-0018-00000115751-i04.webp | High-risk thyroid nodules on ultrasound, ACR TI-RADS 5, papillary carcinoma (Figure 4) | Ultrasound: Cureus 2026;18(9):e115751, CC BY 4.0, via PMC | f12e705e1b8e98e36c195d6ae855a5041b958161249641ff1c0da37cd6ed57fd |

1600 × 1206 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Anonymised scans; no face, no brand.
Not used by any other note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 385; `source.pages` 2946 to 2954. No block-level pages, figures or quotations.
- Scope: nodules, ultrasound risk, FNA, Bethesda, benign nodules and goitre. Cancer types and treatment sit in
  `thyroca-cancer`. Cross-refers to `thyrotox-causes-diagnosis` (hot nodule) and `hypothy-diagnosis-treatment` (dosing).
- Tuning: 4 sections, 40 blocks, 10 questions (2, 3, 3, 2), 17 cards, 1 lesson (4 steps, 5 minutes).

## Verify

1. Prevalence: palpable nodules about 5% of women and 1% of men; ultrasound up to about half of adults; malignancy 7 to 15% (ATA 2015).
2. Focal FDG-PET thyroid uptake: 1 to 2% of scans; malignancy about one third.
3. ACR TI-RADS points and thresholds (Tessler 2017): TR3 FNA 2.5/follow 1.5; TR4 1.5/1.0; TR5 1.0/0.5; peripheral rim
   calcification 2 points; punctate foci 3; very hypoechoic 3; extrathyroidal extension 3.
4. ATA 2015 patterns and risks: high 70 to 90%, intermediate 10 to 20%, low 5 to 10%, very low under 3%, benign under 1%;
   FNA cut-offs 1, 1, 1.5, 2 cm.
5. Bethesda 2023 average ROM: I 13%, II 4%, III 22%, IV 30%, V 74%, VI 97%; FLUS dropped; AUS nuclear vs other;
   oncocytic follicular neoplasm.
6. Molecular tests (Afirma GSC, ThyroSeq v3): negative result lowers risk to a few per cent (NPV about 95 to 97%).
7. ATA 2015 benign follow-up intervals; growth definition 20% in two dimensions with minimum 2 mm, or over 50% volume.
8. RFA requires two benign cytology results (European and Korean consensus; check wording).
9. India block: Thiruvananthapuram registry: thyroid cancer among the leading cancers in women (NCRP 2020).

## Reviewer verification (15 Dec 2026)

- 1, 4, 7: confirmed against ATA 2015 (Haugen, Thyroid 2016): prevalence, 7 to 15% malignancy, pattern risks and FNA cut-offs, benign follow-up intervals and growth definition.
- 2: focal FDG uptake 1 to 2%, about one third malignant (ATA 2015): confirmed.
- 3: ACR TI-RADS points, levels and FNA/follow thresholds (Tessler, JACR 2017): confirmed; worked scores in the lesson and questions re-added correctly.
- 5: Bethesda 2023 (Ali, Thyroid 2023) ROMs 13/4/22/30/74/97%, FLUS dropped, AUS-nuclear vs other, oncocytic subtype: confirmed.
- 6: molecular rule-out tests: kept qualitative ("a few per cent"); no specific NPV stated in the note.
- 8: thermal ablation: consensus wording is usually two benign FNAs (one may suffice for very low-risk ultrasound). Softened to "usually after benign cytology on two separate FNAs".
- 9: NCRP 2020: Thiruvananthapuram has India's highest thyroid cancer rate in women; kept.

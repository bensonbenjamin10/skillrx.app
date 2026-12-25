# Media plan: cancer in pregnancy (chapter 66, topic 1)

- `h-ca-find`: picture `b-ca-lymph-image`: chest CT of a lymphoma mass. Shows what "mild breathlessness" can hide.
- `h-ca-treat`: none. Treatment by trimester is a table.
- `h-ca-solid`: algorithm `b-ca-alg` for an ovarian mass.
- `h-ca-blood`: none. A table by disease.
- `h-ca-birth`: none. Counselling is text.

## Coverage map (from knowledge of the chapter, not checked against print)
- Diagnosis and imaging dose: `h-ca-find`.
- Surgery, chemotherapy, radiotherapy: `h-ca-treat`.
- Breast, cervix, ovary: `h-ca-solid`.
- Lymphoma, leukaemia, thyroid, melanoma: `h-ca-blood`.
- Birth, child outcome, fertility, later pregnancy: `h-ca-birth`.
- Left out: molar pregnancy (its own note); detail on renal and bowel cancer.

## Verify
Checked by the builder, 25 Dec 2026.

Confirmed:
- Dose table, 50 mGy, chemotherapy after 12 weeks and stopped by 34 (paclitaxel to 35 to 36), growth scans, tests from 32 weeks, placenta histology, steroid choice, imatinib and dasatinib, shielding, cell-free DNA (SMFM Consult 76, PMC13344446).
- First-trimester malformations 14 to 20% (PMC13144061); small babies 21% (PMC12802251); surgery at 14 to 20 weeks (PMC13775547).
- Picture: downloaded, viewed, CC BY in the archive record, no names.

UNCHECKED (from memory):
- Times for restarting chemotherapy after birth.
- Washout before pregnancy: tamoxifen, trastuzumab; the POSITIVE trial details.
- Gas pressure and entry point at laparoscopy.
- MTP Act wording and PM-JAY cover: from memory.

Reviewer pass, 25 Dec 2026 (different agent). These lines replace the builder lines above where they differ. A PMCID is the paper whose text was read.
- Confirmed: no shielding (SMFM 76, PMC13344446; FIGO 2025, PMC12447680); chemotherapy stopped by 34 weeks (SMFM), 34 to 35 (FIGO); weekly paclitaxel to 35 to 36; gas pressure 10 to 13 mmHg (FIGO), 10 to 15 (SMFM).
- Corrected: restarting chemotherapy, within 1 week of a vaginal birth, 1 to 2 weeks after a caesarean (SMFM), up to 3 to 4 weeks (FIGO).
- Corrected: PET-CT is not withheld when indicated; checkpoint inhibitors possible on limited data, until 32 weeks (SMFM). First-trimester malformation 14 to 22% (21.7% in SMFM's largest cohort). Radical trachelectomy not advised in pregnancy (FIGO, SMFM).
- Confirmed: trastuzumab gap 7 months (PMC12177258, PMC12812656). Tamoxifen 3 months in POSITIVE (PMC13510966). Removed: "some labels say 9 months", no open source found (one review says the label is 2 months, PMC13805380).
- Confirmed: MTP Act limits: one doctor to 20 weeks, two from 20 to 24 for listed groups, Medical Board after that for fetal abnormality (PMC8575235, PMC12735379). The gazette itself was not opened.
- Confirmed: PM-JAY pays for surgery, chemotherapy and radiotherapy, with pre-authorisation (PMC13384242, PMC10316647).
- Picture: sha256 match, CC BY 4.0 in the article XML, caption fits the case report.
- UNCHECKED: that egg freezing is outside PM-JAY; entry at Palmer point; progesterone up to 10 to 12 weeks.

Fact check 25 Dec 2026: confirmed trastuzumab 7 months and tamoxifen 3 months (PMC12177258, PMC13006546), gas pressure 10 to 15 mmHg (SMFM, PMC13344446) with 12 mmHg supported by BSGE, open or Palmer point entry placed by the height of the uterus (BSGE guideline, discovery.ucl.ac.uk/10110882). Restart of chemotherapy: within 1 week of a vaginal birth, 1 to 2 weeks after a caesarean (SMFM, PMC13344446), up to 3 to 4 weeks after a caesarean (FIGO, PMC12447680).

## Pictures to import
| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pregneo-mediastinal-lymphoma-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC12978961.1/JOG-52-0-g001.jpg | Mediastinal B-cell lymphoma in pregnancy, chest CT at 16 and 21 weeks (Figure 1) | CT: J Obstet Gynaecol Res 2026;52(3):e70232, CC BY 4.0, via PMC | 182d9435c5ad30b72f913230f73a467a1157b9d7cb8aaebe1c4b621c16a2f976 |

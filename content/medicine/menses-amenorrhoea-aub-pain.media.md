# Media plan: amenorrhoea, abnormal uterine bleeding and pelvic pain (ch. 393, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, 1 active lesson (the chapter's only one).

- `h-mn-amen`: none. Causes are a table by level; MRKH and androgen insensitivity are told apart by words and a
  question, and genital photographs would not suit the note.
- `h-mn-workup`: active lesson `b-mn-lesson` (6 minutes): secondary amenorrhoea after a postpartum haemorrhage,
  pregnancy first, Sheehan versus Asherman sort, hysteroscopy, genital TB. The algorithm `b-mn-algo` carries the
  general path. No picture: a hysteroscopy still of adhesions was not found with a clear licence in the time cap.
- `h-mn-aub`: none. PALM-COEIN is a table; a fibroid scan would be decorative here.
- `h-mn-pain`: one picture.
  1. `b-mn-endometrioma-image`, after `b-mn-endo`: transabdominal ultrasound of a right ovarian endometrioma with
     uniform low-level echoes and a dependent layer (kind scan). Teaches the "ground-glass" cyst that ESHRE 2022
     accepts as diagnostic. 693 px long side (just above the 640 px floor).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| endometrioma-ground-glass-us | https://pmc-oa-opendata.s3.amazonaws.com/PMC9114154.1/gr1.jpg | Right ovarian endometrioma with a fluid-fluid layer on transabdominal ultrasound (Figure 1) | Ultrasound: Radiol Case Rep 2022;17(7):2501-5, CC BY 4.0, via PMC | f090711f3f4b0ef2822f1d899fe553809f22ede34fb2ad46276815df1277a33e |

693 × 470 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". Source caption: "Transabdominal view
of the right pelvis demonstrates target endometrioma in the right adnexa with evidence of a fluid-fluid layer (white
arrow)." The same patient had a left tubo-ovarian abscess; only the right endometrioma panel is used.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 393; `source.pages` 3033 to 3038 (whole chapter). One topic. No block-level
  pages, figures or quotations. PCOS is taught in `femrepro-ovarian-axis-pcos` (ch. 392) and only named here.
- Tuning: 4 sections, 32 blocks, 7 questions (2, 1, 2, 2), 14 cards (4, 3, 4, 3), 1 picture, 1 lesson.

## Verify

1. Amenorrhoea definitions: primary by 15 (13 without breasts); secondary 3 months regular / 6 months irregular.
2. POI: FSH above 25 IU/L; ESHRE 2024 update on one versus two FSH values (text says only "raised FSH"); HRT until
   the average age of natural menopause.
3. FHA 2017 guideline: transdermal oestradiol with cyclical progestogen preferred over the pill; DXA after 6 months.
4. FIGO 2018 normal limits: 24 to 38 days, up to 8 days.
5. Endometrial sampling age 45 (ACOG); India block claims FOGSI GCPR 2016 advises 40: confirm.
6. Index-TB 2016: endometrial NAAT, culture, histology; advice against PCR alone and laparoscopic diagnosis.
7. ESHRE 2022: laparoscopy not required; imaging diagnostic; CA-125 not diagnostic; empirical treatment allowed.
8. Endometriosis prevalence "about 1 in 10".
9. Prolactin q: risperidone and switch to aripiprazole (Endocrine Society hyperprolactinaemia 2011 suggests switching
   or adding aripiprazole if safe).

## Review (reviewer agent, 17 Dec 2026)

Fixed: (1) POI per ESHRE/ASRM 2024: 4 months of disordered cycles plus one FSH above 25 IU/L (repeat only if in
doubt); work-up 21-hydroxylase antibodies and TSH (routine TPO antibodies not advised); algorithm and key point
updated. (2) Genital TB: the ICMR Standard Treatment Workflow (2022) treats any positive smear, culture, Xpert/NAAT or
granuloma histology as definite FGTB, says no menstrual blood for NAAT, and counts laparoscopic findings with suspicion
as "probable FGTB" needing treatment. So the claim "advise against treating on a laparoscopic look" was wrong and is
removed; the text now warns against an in-house PCR alone (Grace et al., IJMR 2017: high false positivity). Block,
card and sources updated. (3) CAIS: gonads "usually" removed after puberty, "small" cancer risk. (4) Dysmenorrhoea
question reference changed to ACOG Committee Opinion 760 (2018). (5) Endometrioma alt and caption now describe the
visible fluid-fluid level. Picture: sha256 matches, licence "CC BY".

Verify list, checked:
1. Kept. 2. Done (ESHRE 2024, PMC11631070). 3. Kept (ES 2017 FHA). 4. Kept (FIGO 2018).
5. Confirmed: FOGSI GCPR on AUB: endometrial assessment over 40, or under 40 at risk (Grade A).
6. Replaced as above. 7. Kept (ESHRE 2022). 8. Kept. 9. Kept (ES 2011 hyperprolactinaemia: switch with psychiatrist).

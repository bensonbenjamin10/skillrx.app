# Media plan: Wilson disease (ch. 415, topic 1 of 1)

One line per level-1 section: the media it has, or none and why. One picture, no video, one active lesson
(`b-wd-lesson`: slit lamp first, score the Leipzig points, choose a first chelator, screen the sister). It is the only
active lesson in chapter 415. The chapter is two pages, so the note is kept short (30 blocks, 6 questions).

- `h-wd-what`: none. Copper handling is two sentences.
- `h-wd-present`: one picture, `b-wd-kf-image` after `b-wd-kf`: a Kayser-Fleischer ring before and after treatment.
  Teaches what the ring looks like at the limbus and that it fades with treatment.
- `h-wd-dx`: the active lesson. A brain MRI with the 'face of the giant panda' would teach; not searched within the
  time cap.
- `h-wd-treat`: none. A drug table.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| wilson-kf-ring-before-after | https://pmc-oa-opendata.s3.amazonaws.com/PMC7222518.1/12886_2020_1463_Fig1_HTML.jpg | Kayser-Fleischer ring before and after treatment (Figure 1) | Photo: BMC Ophthalmol 2020;20:190, CC BY 4.0, via PMC | 0d17beb9073ee614b8f15280fdccbd9a108993761baaf9e30bcd676c35e5f6e8 |

Licence: PMC7222518 `license_code` "CC BY" (S3 .json, read 17 Dec 2026). 597 x 819 px (long side 819). Looked at: two
eye close-ups with lashes only, no identifiable face, no brand. The source patient also had keratoconus; the caption
does not mention it because nothing of it is visible. Rejected: PMC10073984 Fig 2 (524 px, too small).

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e ch. 415; `source.pages` 3235 to 3236. No block-level pages, figure numbers or quotations.
- Tuning: 4 sections, 30 blocks, 6 questions (1, 1, 2, 2), 15 cards (3, 4, 4, 4), 1 picture, 1 lesson.
- Cross-reference (no text link): the liver failure and cirrhosis notes; the haemochromatosis note
  (haemochrom-hfe-iron-overload) names aceruloplasminaemia only in its algorithm, consistent with this note.

## Verify

1. Prevalence 1 in 30,000; carriers 1 in 90.
2. KF rings: about 95% neurological, about 40 to 50% hepatic (AASLD 2022 wording).
3. Urine copper thresholds: above 100 micrograms/24 h typical, above 40 suspicious (AASLD 2022).
4. Hepatic copper above 250 micrograms/g dry weight (AASLD 2022 kept 250; some sources use 200).
5. Leipzig scoring as tabled (simplified; liver copper minus 1 below 50; rhodanine granules item left out).
6. Wilsonian ALF: ALP:bilirubin below 4 and AST:ALT above 2.2 (Korman 2008); New Wilson Index 11 or more (Dhawan 2005).
7. Maintenance urine copper targets: chelator 200 to 500 micrograms/day; zinc below about 75.
8. Penicillamine neurological worsening frequency (not stated as a number on purpose).
9. EASL-ERN 2025 Wilson guideline: check whether it has been published and whether to cite it.
10. India block: Nagral A et al, J Clin Exp Hepatol 2019 (INASL/ISPGHAN/MDSI); Taly AB et al, Medicine 2007 (282
    patients, NIMHANS); "more bone and joint involvement" in Indian series.

## Review (reviewer agent, 17 Dec 2026)

Checked against AASLD 2022 (Schilsky), EASL-ERN 2025 (J Hepatol 2025, doi 10.1016/j.jhep.2024.11.007) and Nagral 2019
(INASL/ISPGHAN/MDSI). Fixed:
- Leipzig 3 is "possible, more tests needed" (original score and Nagral Table 3), not "probable": `r-lz-total`,
  `c-wd-leipzig`.
- Source list: EASL 2012 replaced by EASL-ERN 2025 (Verify 9: published March 2025). `b-wd-tests` now names its
  addition, relative exchangeable copper (no cut-off given; not verified).
- India block: the Indian guideline uses a modified Leipzig score (drops liver copper, adds family history), keeps
  penicillamine as the main first chelator, zinc for maintenance, presymptomatic siblings and as an option in
  neurological disease.
Confirmed: Verify 1 to 7 (AASLD 2022 wording), 10 (Taly 2007 Medicine 86:112-21 agrees with movement note). Lesson
score 7 and q-wd-leipzig score 3 re-added: correct. Consistent with cirrhosis (ALP low, haemolysis) and movement notes.
Still uncertain: "more bone and joint involvement" in Indian series (Nagral says osseomuscular presentation is about 2%);
wording kept general.
Picture: re-downloaded, sha256 matches, 597 x 819 (long side 819), CC BY. Looked at it: A dense golden-brown peripheral
ring hiding the iris; B fainter ring with iris texture visible, 5 years on penicillamine and zinc per the source.
Lashes only, no face. Alt and caption accurate.

# Media plan: menopause, hormone therapy and non-hormonal options (ch. 395, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). No picture,
no video, no active lesson (the chapter has one topic; choosing a regimen is a table and three questions).

- `h-mp-transition`: none. Symptoms and staging are words; a STRAW+10 staging chart would need a Decode-style
  redraw (a candidate for later, not needed for the questions).
- `h-mp-mht`: none. Regimens are a table; WHI results are numbers better told than drawn. A schematic of the
  timing window could be redrawn later.
- `h-mp-nonhormonal`: picture `b-mp-kndy-img` after `b-mp-fezo` (picture pass, 18 Dec 2026): schematic of the KNDy
  neuron pathway (oestrogen withdrawal, neurokinin B, median preoptic nucleus, hot flash) and where fezolinetant and
  elinzanetant act (J Clin Med 2026, CC BY 4.0). Drug names are generic, no brand.
- `h-mp-bone`: none. A DXA printout teaches little beyond the T-score stated in the text.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| kndy-pathway-nk3-antagonists | https://pmc-oa-opendata.s3.amazonaws.com/PMC13764591.1/jcm-15-08674-g001.webp | KNDy neuron pathway in vasomotor symptoms and neurokinin receptor antagonists (Figure 1) | Diagram: J Clin Med 2026;15(21):8674, CC BY 4.0, via PMC | 1eb9da02787e30bb60b64069de5b78c9280bbf71c0cf4e6b6d58be036d37f77c |

Licence read from the PMC S3 .json (license_code "CC BY", 4.0 in the article). Size 1004 x 650. No face, no brand name.

## Drafting notes (builder, 17 Dec 2026)

- Source: Harrison's 21e, chapter 395; `source.pages` 3043 to 3049 (whole chapter). One topic. No block-level
  pages, figures or quotations. Osteoporosis drugs are named only; their detail sits with the bone chapters.
  POI is taught in `menses-amenorrhoea-aub-pain` and only defined here.
- Tuning: 4 sections, 30 blocks, 7 questions (1, 2, 3, 1), 15 cards (4, 5, 4, 2), no picture.

## Verify

1. Indian Menopause Society pan-India survey mean age about 46 (Ahuja, J Midlife Health 2016); IMS clinical
   practice guidelines 2019-2020 citation.
2. Vasomotor symptoms "often last 7 years or more" (SWAN median about 7.4 years).
3. NAMS 2022: under 60 or within 10 years; no arbitrary stop at 65; "10 to 20 years" wording for older starters.
4. WHI combined arm mean age 63; oestrogen-alone arm no increase in breast cancer (a reduction in long-term
   follow-up).
5. Fezolinetant: FDA approval May 2023, 45 mg daily; FDA hepatotoxicity boxed warning (Dec 2024) with liver tests
   at baseline, monthly for 3 months, then at 6 and 9 months. Elinzanetant approval status (FDA, late 2025) stated
   only as "works the same way". Neither is assumed to be marketed in India.
6. 2023 non-hormone statement list (CBT, hypnosis, SSRIs/SNRIs, gabapentin, oxybutynin, fezolinetant, weight loss;
   not paced respiration or supplements).
7. Postmenopausal bleeding endometrial thickness cut-off 4 mm; continuous combined bleeding beyond 6 months.
8. Tibolone and stroke risk in older women (LIFT trial).

## Review (reviewer agent, 17 Dec 2026)

Fixed: (1) POI FSH: ESHRE 2024 needs one raised FSH (above 25 IU/L); NICE NG23 still asks for two, 4 to 6 weeks
apart; text now says both (consistent with `menses-`). (2) Fezolinetant: FDA boxed warning 16 Dec 2024; liver tests
before starting, monthly for 3 months, then at months 6 and 9 (fda.gov safety communication); block and card updated.
(3) Elinzanetant: FDA approval 24 Oct 2025 (dual NK1/NK3 antagonist; AJMC) now stated.

Verify list, checked: 1. Kept (Ahuja, J Midlife Health 2016; IMS 2019-2020). 2. Kept (SWAN about 7.4 years).
3. Kept (NAMS 2022). 4. Kept. 5. Done as above. 6. Kept. 7. Kept; matches `gynca-` (4 mm). 8. Kept (LIFT).
Consistency: DXA at 65 and bisphosphonate first line agree with `osteo-diagnosis` and `osteo-treatment`.

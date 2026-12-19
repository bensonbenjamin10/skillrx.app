# Media plan: thrombosis and thrombophilia (ch. 117, topic 1 of 1)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
placed, no video, one active lesson (the chapter's only lesson).

- `h-thr-mech`: none. Arterial vs venous clot is a table (`b-thr-art-ven`); a gross photo of a white and a red clot
  was not found with a clear open licence in the time cap.
- `h-thr-inherited`: one picture.
  1. `b-thr-skin-image`, after `b-thr-skin-pearl`: warfarin skin necrosis on the back, a black infarcted patch with
     a red rim (kind photo). Teaches what the protein C story looks like at the bedside. No face, no brand.
- `h-thr-acquired`: none. Testing rules are tables and a trap; nothing to see.
- `h-thr-unusual`: one picture and the lesson.
  2. `b-thr-cvt-image`, after `b-thr-cvt`: non-contrast CT with a hyperdense left transverse sinus in a postpartum
     woman (kind scan). Teaches the subtle plain-CT sign and why venography is needed. The CT venogram figure from
     the same paper (filling defect) is a possible second panel later.
  - Active lesson `b-thr-lesson`, "A swollen belly at 29": work-up of Budd-Chiari (sort the tests, read a JAK2 result
    with a normal count, choose duration). The order of tests and the JAK2 trap are learned by doing.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| warfarin-skin-necrosis-back | https://pmc-oa-opendata.s3.amazonaws.com/PMC9664942.1/cureus-0014-00000030354-i01.jpg | Warfarin-induced skin necrosis on the back (Figure 1) | Photo: Cureus 2022;14(10):e30354, CC BY 4.0, via PMC | 03ead7f0ccceec64f05e3eb1355d2995986e237dcd16010223ebf486834e9555 |
| cvt-transverse-sinus-hyperdense-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13441270.1/jetem-11-3-v15f1.jpg | Non-contrast head CT with a hyperdense thrombosed left transverse sinus (Figure 1) | Scan: J Educ Teach Emerg Med 2026;11(3):V15-V17, CC BY 4.0, via PMC | e95a3911d9dea3b6dff206c750c64cf6d3996cc04f62fdb4e073474b134f5970 |

750 × 339 px and 730 × 770 px. Licence checked in each PMC open-data JSON: `license_code` "CC BY". Source captions:
"Warfarin-induced skin necrosis" (text: lesions on the back); CT figure unlabelled in the XML, described in the text
as "hyperdensity occlusion of the left transverse sinus (blue arrow)", 20-year-old woman seven days postpartum.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 117; `source.pages` 919 to 923 (whole chapter, 5 pages, so one topic). No
  block-level pages, figures or quotations. Scope: mechanisms, inherited and acquired thrombophilia, when to test,
  unusual-site thrombosis. Not taught here: VTE diagnosis and treatment (`vte-diagnosis`, `vte-treatment`), APS in
  depth (`aps-antiphospholipid-syndrome`), HIT (`platelet-ttp-hit-vwd`), drugs (`antithrombotic-*`).
- Tuning: 4 sections, 38 blocks, 7 questions (1, 2, 2, 2), 18 cards (5, 5, 4, 4), 2 pictures, 1 lesson.

## Verify

1. Relative VTE risks: FVL heterozygote about 3 to 5 times; prothrombin G20210A about 2 to 3 times; antithrombin
   highest. Prevalence of FVL about 5% in Europeans; "uncommon in India" (Indian studies roughly 1 to 3%).
2. Indian series finding protein C, S and antithrombin deficiency more often than FVL: source given as reviews in
   Indian J Hematol Blood Transfus; reviewer to name one specific review or soften.
3. MTHFR: ASH Choosing Wisely and ACMG 2013 advise against testing; carrier frequency "a third or more".
4. ASH 2023 thrombophilia testing guideline (Middeldorp et al., Blood Adv 2023): check its recommendations for
   minor-provoked VTE, family history before oestrogen or pregnancy, and unusual sites, and align `b-thr-when`.
5. Timing: test functional assays at least 2 weeks off warfarin (BSH 2022).
6. MPN share in Budd-Chiari and non-cirrhotic PVT ("a large share": literature about 30 to 50% and 15 to 30%).
7. India: Budd-Chiari ostial and IVC lesions more common than in the West (APASL 2021); puerperal CVT in India.
8. CVT guidelines: ESO 2017 and AHA 2024 scientific statement, anticoagulate despite haemorrhagic infarct.
9. Homocysteine-lowering trials (HOPE-2, VITRO, NORVIT) did not prevent events.

### Reviewer (15 Dec 2026)

- Confirmed: ASH 2023 thrombophilia testing (Middeldorp et al., Blood Adv 2023, PMID 37195076): suggests not testing
  after surgery-provoked VTE, testing after non-surgical or minor transient factors and hormone- or pregnancy-associated
  VTE, and testing relatives of high-risk carriers before oestrogen or pregnancy. `b-thr-when` row 4 re-worded to match
  (no family-history condition; "may favour indefinite anticoagulation, conditional").
- Confirmed from knowledge: MTHFR advice (ACMG 2013, ASH Choosing Wisely), functional assays off warfarin, CVT
  anticoagulation despite haemorrhage (ESO 2017), homocysteine-lowering trials negative.
- Still uncertain: item 2 Indian source is a journal, not a named review; MPN share figures kept vague on purpose.

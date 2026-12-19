# Media plan: nhl-subtypes-treatment (topic 2 of 2, Harrison's 21e ch. 108)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures
(picture pass), no video, no active lesson (the chapter's lesson is in `nhl-diagnosis-staging`).

- `h-nht-dlbcl`: none. Regimens are a table.
- `h-nht-relapse`: none. CAR-T and bispecifics are a table; a schematic would need redrawing.
- `h-nht-fl`: 1 picture (picture pass, 18 Dec 2026): `b-nht-fl-img` after `b-nht-fl`, low-power H&E of a node with
  closely packed neoplastic follicles.
- `h-nht-mcl`: none placed. An endoscopy of gastric MALT or lymphomatous polyposis would teach; picture pass (18 Dec)
  found only small multi-panel endoscopy figures in the cap.
- `h-nht-burkitt`: 1 picture (picture pass, 18 Dec 2026): `b-nht-burkitt-img` after `b-nht-burkitt`, H&E starry-sky
  pattern with tingible-body macrophages (arrowheads).

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| fl-node-packed-follicles | https://pmc-oa-opendata.s3.amazonaws.com/PMC13312254.1/cureus-0018-00000109914-i02.jpg | Lymph node H&E: closely packed neoplastic follicles in follicular lymphoma (Figure 2) | Histology: Cureus 2026;18(5):e109914, CC BY 4.0, via PMC | c5323d5b7dcfbb99911b23af0ee064337d16efa8e64f812fbcf6ac35bf1cc03a |
| burkitt-starry-sky-he | https://pmc-oa-opendata.s3.amazonaws.com/PMC13534003.1/CNR2-9-e70669-g003.webp | Lymph node H&E: starry-sky pattern with tingible-body macrophages in Burkitt lymphoma (Figure 2) | Histology: Cancer Rep (Hoboken) 2026;9(9):e70669, CC BY 4.0, via PMC | e88e834357983c46ad1cd3eb61e7e0b64cb8b87c52d26cddda51992bf85de8a5 |

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 108; `source.pages` 841 to 851 (whole chapter, shared with nhl-diagnosis-staging).
- Scope: DLBCL first line and relapse (CAR-T, bispecifics), follicular, mantle cell, marginal zone/MALT, Burkitt.
- Tuning: 5 sections, 34 blocks, 7 questions (1, 1, 1, 2, 2), 19 cards. Warm-up: `q-nht-fl`, `q-nht-mcl`.

## Verify

1. R-CHOP cure "about 60 to 70%"; rituximab benefit "about 10 to 15 percentage points".
2. POLARIX: PFS benefit in IPI 2 to 5; "overall survival modestly better at later follow-up" (check the 2025
   update before keeping this).
3. FLYER: 4 R-CHOP + 2 R in age 18 to 60, IPI 0, non-bulky; 4-cycle approach when interim PET negative.
4. ZUMA-7 (axi-cel OS benefit) and TRANSFORM (liso-cel) in relapse within 12 months.
5. Steroid pre-phase "about 7 days"; G6PD before rasburicase.
6. FL: WHO 2022 grading change (FL3B renamed follicular large B-cell lymphoma); transformation "2 to 3% a year";
   ISRT 24 Gy "about half cured"; GELF criteria as listed; maintenance gives PFS, no OS.
7. MCL: TRIANGLE (ibrutinib added to induction and maintenance), SHINE, ECHO; brexu-cel at relapse.
8. Gastric MALT: regression "about three-quarters" after eradication; t(11;18) predicts no response; 24 Gy.
9. Burkitt: cure "70 to 90%" in younger patients; DA-EPOCH-R for lower-risk adults.
10. India blocks: NexCAR19 CDSCO approval (October 2023) and its developers; first Indian rituximab biosimilar 2007;
    PM-JAY coverage of R-CHOP; H. pylori 'Indian enigma' wording; ISG 2022 consensus regimen (14 days).

## Review (15 Dec 2026, reviewer agent)

Confirmed: POLARIX 5-year update (Morschhauser, JCO 2025): PFS HR 0.77 (64.9% vs 59.1%), OS HR 0.85 not significant (82.3% vs 79.5%). ZUMA-7 OS benefit and TRANSFORM; FLYER; WHO 2022 FL grading (FL3B → follicular large B-cell lymphoma); GELF criteria; MCL TRIANGLE, SHINE, ECHO; MALT regression ~75%, t(11;18); Burkitt regimens and cure rates; NexCAR19 CDSCO approval Oct 2023 (IIT Bombay, Tata Memorial, ImmunoACT); Indian rituximab biosimilar 2007.
Fixed: POLARIX "OS modestly better" was wrong (not significant): now states PFS gain without OS difference. TRIANGLE wording now says ibrutinib is added to induction and maintenance and the trial questions the need for transplant. NexCAR19 non-proprietary name corrected to talicabtagene autoleucel (was "actalycabtagene"). ISG H. pylori consensus is the Bhubaneswar Consensus 2021 (Singh et al., Indian J Gastroenterol 2021;40:420-44), not 2022; regimen wording loosened to "14-day regimen of a PPI with antibiotics". CAR-T India source now the phase 1/2 study (Lancet Haematol 2025).
Still uncertain: exact antibiotic combination the Bhubaneswar consensus prefers first-line (full text not reachable).

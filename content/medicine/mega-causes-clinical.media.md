# Media plan: vitamin B12 and folate deficiency, causes, blood and nerves (topic 1 of 2, Harrison's 21e ch. 99)

One line per level-1 section: the media it carries, or none and why. 2 pictures placed, no video, no active lesson
(the chapter's one lesson is in `mega-diagnosis-treatment`, where a case runs from samples to the 8-week review).

- `h-mcc-biology`: none. The two enzyme reactions and the absorption chain are a numbered list and a table; a pathway
  diagram would repeat them. A Decode-style redraw of the methyl-folate trap could be added later.
- `h-mcc-causes`: none. Causes are tables; a photo of a vegetarian thali or a gastrectomy would be decorative.
- `h-mcc-blood`: one picture. `b-mcc-smear-image` after `b-mcc-smear`: Wright-Giemsa film at oil immersion with
  six- and seven-lobed neutrophils, oval macrocytes and teardrop cells (micrograph). Teaches the hypersegmented
  neutrophil, the most specific film sign.
- `h-mcc-clinical`: one picture. `b-mcc-sacd-image` after `b-mcc-sacd-table`: sagittal and axial T2 MRI of the cord in
  SACD, dorsal-column hyperintensity and the inverted V sign (scan). Teaches where the lesion sits. A knuckle
  hyperpigmentation or glossitis photo was wanted; the Europe PMC search failed (HTTP 500 and timeouts) within the
  time cap, so none placed. An axial-only Cureus image (PMC13597162, 1600 px) was looked at and passed over: the
  inverted V is small in the frame.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| mega-hypersegmented-smear | https://pmc-oa-opendata.s3.amazonaws.com/PMC13477234.1/cureus-0018-00000112800-i02.jpg | Peripheral blood smear in megaloblastic anaemia with hypersegmented neutrophils (Figure 2) | Smear: Cureus 2026;18(7):e112800, CC BY 4.0, via PMC | 02fc503451b671eee9a0a5a5e2c87ff6d49b6b0927bca910c232ad9dc3599fac |
| mega-sacd-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC13323509.1/fpsyt-17-1811233-g002.jpg | Spinal MRI in subacute combined degeneration with the inverted V sign (Figure 2) | Scan: Front Psychiatry 2026;17:1811233, CC BY 4.0, via PMC | 8a8b59c8189df654a8a36f1a9332083bf8e1d8e3edce0a9f3c362f9a44c14efe |

Licences read from the PMC open-data JSON (`license_code` "CC BY" for both). Smear 750 x 325 px JPEG; MRI 710 x 389 px
JPEG. No faces, no brand names. Neither sha256 is used by another note (grepped 15 Dec). Source articles: "Severe
Macrocytic Anemia Uncovering Pernicious Anemia and Early-Stage Gastric Adenocarcinoma: A Case Report" (Cureus) and
"Subacute combined degeneration misdiagnosed as a primary affective disorder" (Front Psychiatry).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 99 Megaloblastic Anemias, pages 766 to 775 (whole chapter, 10 pages). Original writing;
  guidelines named only. Split into two topics: this one (biochemistry, absorption, causes, blood, clinical and
  neurological picture) and `mega-diagnosis-treatment` (tests, cause-finding, treatment, response, prevention).
- Consistent with `haemolysis-approach-inherited` (`b-hai-mimic-trap`: B12 deficiency copies haemolysis markers with
  low reticulocytes) and the metformin B12 advice in `dm-type2-treatment` and `dmc-nerve-foot-heart`.
- Tuning: 4 sections, 44 blocks, 11 questions (2, 3, 3, 3), 18 cards (5, 5, 4, 4), 2 pictures.

## Verify

1. Body stores: B12 2 to 5 mg, deficiency after "often 3 to 5" years; folate stores "about 10 to 20 mg", lasting
   about 4 months.
2. Holotranscobalamin "about a fifth to a third" of total B12; passive absorption "about 1%".
3. Anti-IF antibodies positive in "about half"; anti-parietal cell "most".
4. Hypersegmentation definition: more than 5% five-lobed, or any six-lobed.
5. CNNS 2016 to 2018: B12 deficiency "about a third of adolescents" (recalled as about 31%).
6. Citations: Refsum H et al., Am J Clin Nutr 2001;74:233-41; Yajnik CS et al., Diabetologia 2008;51:29-38;
   Goraya JS, Kaur S, J Pediatr Neurosci 2016;11:298-304 (title shortened; check exact title).
7. Infantile tremor syndrome age "6 to 12 months" and its link to B12 deficiency in Indian series.
8. Copper deficiency myelopathy mimicking SACD (after bariatric surgery, zinc excess).
9. MCV "above about 115 fL" nearly always megaloblastic or MDS; alcohol rarely past 110.
10. BSG 2019 cited in `q-mcc-pa` references (gastric precancerous conditions, MAPS II era): check the citation.

## Review (reviewer agent, 15 Dec 2026)

- FIXED `b-mcc-pathways`: removed the claim that the MMA pathway explains myelin damage; the mechanism is unsettled
  and methionine synthase failure (SAM depletion; nitrous oxide model) is the leading explanation.
- 6 FIXED: Goraya JS, Kaur S, J Pediatr Neurosci 2016 full title "Infantile tremor syndrome: a review and critical
  appraisal of its etiology" (page range dropped to fit the 120-character source limit). Refsum 2001 and Yajnik 2008
  citations confirmed.
- 10 FIXED: `q-mcc-pa` reference renamed to Banks M et al., BSG guidelines on patients at risk of gastric
  adenocarcinoma, Gut 2019;68:1545-75 (it is not MAPS II, which is ESGE).
- 4, 5 (CNNS 31% of adolescents), 8, 9 confirmed. 1, 2, 3, 7 standard textbook ranges; no change.

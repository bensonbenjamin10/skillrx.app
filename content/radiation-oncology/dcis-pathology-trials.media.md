# Media plan: dcis-pathology-trials (topic 1 of 2, chapter 61 Breast Cancer: Stage Tis, Perez & Brady 8e)

Topics: T1 = dcis-pathology-trials, T2 = dcis-omission-boost. Cross-referred notes: brest-bct-evidence, brest-wbi-hypofractionation, brest-nodal-partial, brest-toxicity-followup (by exact title).

## Coverage map (chapter 61 sub-headings, builder, 21 Dec 2026; licensed 8e text read once from Drive)

| Chapter sub-heading | Where it is taught, or why left out |
|---|---|
| Introduction (Tis: LCIS, Paget, DCIS) | T1 `b-dcis-tis` (AJCC 8th removed LCIS from Tis: the 8e grouping predates this; recorded below) |
| Lobular carcinoma in situ (pathology, multicentricity, E-cadherin, risk, B-17 LCIS subset, MRI screening, management, tamoxifen) | T1 `b-dcis-lcis`, `b-dcis-lcis-trap`, `b-dcis-tis-table`, `q-dcis-lcis`; pleomorphic/florid LCIS added from NCCN (not in the chapter) |
| Paget disease (pathology, theories, presentation, differential, workup, BCS, EORTC 10873, multi-institution series) | T1 `b-dcis-paget`, `b-dcis-paget-rx`, `q-dcis-paget`; history (1856/1874) and the heregulin mechanism left out: not decision-relevant |
| DCIS: clinical presentation and epidemiology | T1 `b-dcis-epi`; India in `b-dcis-india` |
| Imaging (calcification morphology, extent underestimation, MRI, galactography) | T1 `b-dcis-imaging`, `q-dcis-calc`. Figure 61.1 (calcification types): not reproduced; picture wanted (see below) |
| Pathology and biology (subtypes, 1997 consensus, duct anatomy, Ohtake, Faverly, molecular progression, LOH, ER/HER2/p53, stroma, microinvasion) | T1 `b-dcis-path`, `b-dcis-growth`, `b-dcis-grade-table`, `b-dcis-micro`, `q-dcis-faverly`, `q-dcis-upstage`. LOH percentages and stromal biology left out: research detail, no decision |
| Natural history (autopsy series, untreated DCIS, contralateral risk, BRCA) | T1 `b-dcis-natural`, `b-dcis-goal` |
| Treatment options: prognostic factors and their interpretation (grade, necrosis, margins, SSO-ASTRO-ASCO 2016, MD Anderson margin series, size estimation) | T1 `b-dcis-margin`, `b-dcis-margin-trap`, `q-dcis-margin`; size/extent in `b-dcis-imaging` |
| Mastectomy for DCIS (outcomes, PMRT debate, Ontario series) | T1 `b-dcis-mast`, `b-dcis-pmrt`, `q-dcis-pmrt` |
| Active surveillance (COMET, LORIS, LORETTA, LORD) | T1 `b-dcis-surv` (COMET 2-year result added: newer than the 8e) |
| Breast conservation: B-17, EORTC 10853, UK/ANZ, SweDCIS, EBCTCG, age | T1 `h-dcis-trials` (table, `b-dcis-b17`, `b-dcis-eortc`, `b-dcis-ebctcg`, `b-dcis-why-no-os`) |
| Breast conservation: excision-alone selection (VNPI, RTOG 9804, Dana-Farber, E5194), B-39 DCIS subset, BIG 3-07 boost | T2 `h-dcis-omit`, `h-dcis-rt` |
| Follow-up and management of recurrence | T2 `b-dcis-fu`, `b-dcis-recur` |
| Tamoxifen and aromatase inhibitors (B-24, UK/ANZ, B-35, B-43, prevention trials) | T2 `h-dcis-endo` (IBIS-II DCIS, TAM-01 added); prevention trials (P-1, IBIS-I) only as "endocrine risk reduction" in `b-dcis-lcis` |
| A decision tree for DCIS (BCS candidacy, re-excision, axilla, dose, boost, no PMRT/nodes, patient choice) | T1 `b-dcis-axilla`, `q-dcis-sln`; T2 `b-dcis-alg`, `b-dcis-dose`, lesson `b-dcis-lesson` |

## Media, per level-1 section

1 picture placed (reviewer, 21 Dec 2026): `b-dcis-calc-img` in `h-dcis-bio`, after `b-dcis-imaging`. Builder had found none (PMC13711491 under 640 px). Also looked at and rejected: PMC12293493 Fig 3 (FLB calcifications + MRI non-mass enhancement; calcifications not visible at 755 px) and PMC12248651 Fig 5 (pleomorphic segmental calcifications, pathology not stated in caption).

- `h-dcis-tis`: none; the comparison table carries it.
- `h-dcis-bio`: `b-dcis-calc-img` (linear ductal calcifications, grade 2 DCIS, magnified mammogram). Still wanted later: a CC BY mammogram pair, fine linear branching (high grade) vs punctate clustered (low grade) calcifications, and an H&E of comedo DCIS with an intact myoepithelial layer.
- `h-dcis-surg`: none; decisions only.
- `h-dcis-trials`: none; the trials table carries it. A drawn forest-style chart of the four trials could be made later.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| dcis-linear-ductal-calcifications | https://pmc-oa-opendata.s3.amazonaws.com/PMC11151354.1/SAJR-28-2852-g001.jpg | Linear ductal calcifications in grade 2 DCIS on mammography (Figure 1) | Mammogram: SA J Radiol 2024;28(1):2852, CC BY 4.0, via PMC | fd3c942403d1cbec8696ef1df9ea041b64d451a9893c6270dcd8d4078b1dfd00 |

Licence checked from PMC11151354.1.json: license_code "CC BY" (article licence CC BY 4.0, AOSIS). 670 x 756 px (long side 756). Looked at: magnified mammogram, beaded linear calcifications with short branches; no faces, no text or brand. Caption in the article: 63-year-old asymptomatic woman, DCIS grade II, linear ductal calcifications.

## Verify

1. AJCC 8th: LCIS removed from Tis; Tis (Paget) definition; T1mi at 1 mm or less. **8e differs**: the chapter still treats LCIS as stage Tis.
2. LCIS B-17 subset: 14.4% ipsilateral, 7.8% contralateral at 12 years (chapter, Fisher 2004).
3. Pleomorphic/florid LCIS excision to negative margins (NCCN; not in the chapter). Check current NCCN wording.
4. Paget: EORTC 10873 5-year local recurrence 5.2% (chapter); excision alone 25% to 40% (chapter).
5. "About a fifth of screen-detected cancers are DCIS" (general screening literature, not in the chapter). Check.
6. ER positive in about three quarters of DCIS (chapter says 70%; other series 75% to 80%); HER2 in high grade. HER2 overall percentage deliberately not given (chapter says about 50%, which looks high against other series).
7. Faverly: multicentricity under 2%; gaps under 5 mm in 63%; 1 cm margin clears 90% (chapter).
8. Untreated low-grade DCIS: about a third or more invasive over 20 to 30 years (Sanders 2005; chapter "over 36%").
9. Contralateral risk about 0.5% a year (chapter says 0.5% to 1% a year; kept at the lower, commonly quoted figure). Check.
10. DCIS on core upstaged in about a quarter (Brennan, Radiology 2011, about 26%). Not in the chapter.
11. Breast cancer mortality about 3% at 20 years (Narod, JAMA Oncol 2015); chapter says 1% to 2% at 10 years.
12. SSO-ASTRO-ASCO 2016: 2 mm; microinvasion managed under the DCIS margin rule; does not apply to excision alone. Check the microinvasion clause.
13. MD Anderson margin series (chapter): with RT 10-year LRR 4.8% vs 3.3%; without RT 5.4% vs 30.9% (wide vs narrow). Text gives approximate figures; check which arm is which.
14. Ontario mastectomy series chest wall recurrence 2.3% (chapter); attributed in q-dcis-pmrt reference to Rashtian 2017. Check author/year.
15. COMET: 2-year ipsilateral invasive cancer 4.2% monitoring vs 5.9% guideline care (Hwang, JAMA 2025). Newer than the 8e.
16. B-17: 818 randomised; 15-year IBTR about 35% vs 19.8%; invasive 19.6% vs 10.7%; invasive IBTR mortality HR about 1.75 (Wapnir 2011).
17. EORTC 10853: 15-year 31% vs 18%, HR 0.52; invasive 16% vs 10% (Donker 2013).
18. UK/ANZ: 1,701 overall, 1,030 in the RT comparison; 19.4% vs 7.1% at 12.7 years; HR about 0.32 (Cuzick 2011).
19. SweDCIS: 1,046, 20-year absolute reduction 12%, relative 37.5% (chapter, Wärnberg 2014); larger effect in older women (Holmberg 2008). Check the age finding.
20. EBCTCG 2010: 3,729 women; 28.1% vs 12.9%; low-risk subgroup about 30% to 12% at 10 years. Check the subgroup figure.
21. India: DCIS a few per cent of breast cancers in Indian hospital series; ICMR 2016 and TMC recommendations as stated. Find a named Indian series to cite.

## Drafting notes (builder, 21 Dec 2026)

- Source: licensed Perez 8e ch. 61, read once from Drive; temp copy deleted. Own words, own tables; no sentence, table or caption copied. The trials table is a new layout (columns: era, design point, long-term events, invasive part), not the book's Table 61.1.

## Reviewer checks (independent reviewer, 21 Dec 2026)

Chapter 61 re-read once from Drive (temp copy deleted). Coverage map checked against every sub-heading: complete; nothing a resident needs was missing. Originality: 6-word overlap scan of every block, question and card against the chapter found only trial names, eligibility strings ("low or intermediate grade, 2.5 cm") and standard terms; one EBCTCG subgroup list reordered and one question phrase reworded. No copied sentences, tables or captions.

- 2, 4, 7, 11, 13 confirmed against the chapter.
- 14 **fixed**: the Ontario mastectomy cohort is Klein J et al., SpringerPlus 2015;4:335 (PMID 26185737), not Rashtian 2017; q-dcis-pmrt reference corrected. The <2% / 3.3% high-grade skin-sparing series is Chan 2011 (IJROBP).
- 15 confirmed: COMET 957 analysed, 2-year ipsilateral invasive 4.2% vs 5.9% (Hwang, JAMA 2025;333:972, PMID 39665585).
- 16 **fixed**: Wapnir 2011 (PMC3107729): B-17 15-year invasive IBTR 19.4% (lumpectomy only) vs 8.9% (with RT), not 20% vs 11%; trials table corrected. Total IBTR 35.0% vs 19.8%. 818 enrolled, 813 analysed. HR 1.75 is for death from any cause after invasive IBTR (breast-cancer death HR 7.06): b-dcis-b17, q-dcis-invasive and c-dcis-invasive reworded.
- 17, 18, 19, 20 consistent with the chapter and publications.
- Mastectomy local control: chapter gives 96% to 100%; b-dcis-mast changed from "98% or more". Contralateral risk: chapter 0.5% to 1% a year; b-dcis-natural changed to the range.

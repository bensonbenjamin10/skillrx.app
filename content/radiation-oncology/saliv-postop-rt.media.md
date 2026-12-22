# Media plan: saliv-postop-rt (topic 2 of 3, Perez & Brady 8e chapter 49, Salivary Glands)

Coverage map: see saliv-histology-staging.media.md (one map for the chapter).

## Media per section

1 picture placed.
- `h-sv2-surgery`: none.
- `h-sv2-port`: none; the indications table carries it.
- `h-sv2-neck`: none; score table carries it.
- `h-sv2-pni`: 1 picture, b-sv2-pns-image, after b-sv2-path-table: parotid adenoid cystic carcinoma with V3 spread through the foramen ovale into Meckel's cave and the cavernous sinus (preoperative T1 post-gadolinium axial, sagittal, coronal; postoperative axial T1 and coronal T2). 767 x 764 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". No face, no brand.
- `h-sv2-dose`: none placed. Wanted later: a CC BY axial IMRT dose distribution for a postoperative parotid bed with cochlea outlined.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| parotid-acc-v3-meckel-mri | https://pmc-oa-opendata.s3.amazonaws.com/PMC12991981.1/fonc-16-1741177-g001.jpg | Parotid adenoid cystic carcinoma with V3 spread to Meckel's cave on MRI (Figure 1) | Case report: Front Oncol 2026;16:1741177, CC BY 4.0, via PMC | d57e114c88f13f10f2ca4651eb2df11c0e8029bd72a8657162367dd427a532bb |

## Verify

1. Armstrong 1990 matched pair (MSKCC): stage III-IV locoregional control 17% to 51%; N+ 40% to 69% (chapter).
2. Dutch study relative risk of local recurrence ~9.7 surgery alone vs combined (chapter); written as "about ten times".
3. Chen (UCSF) ADCC with PNI 10-year local control 30% vs 80%; carcinoma ex PA 75% vs 49%; skull-base 50 Gy series 15% to 5% (chapter wording was ambiguous about which arm got the skull base; check Chen's paper).
4. Amini 2016 NCDB (JAMA Otolaryngol Head Neck Surg): >2,000 patients, chemoRT worse OS on multivariable analysis.
5. RTOG 1008: eligibility per NRG page (intermediate/high-grade adeno or MEC, SDC, high-grade acinic or ADCC; T3-4 or N1-3 or T1-2N0 with margin <=1 mm); weekly cisplatin 40 mg/m²; closed to accrual 22 Apr 2021 per NRG page; no published result found 22 Dec 2026 (a 2026 Cancer Medicine paper still called it ongoing). Reviewer: search again for a 2025-2026 presentation.
6. GORTEC 2016-02 = SANTAL (NCT02998385), includes sinonasal minor gland cancers.
7. ASCO 2021: elective neck dissection for T3-T4 or high-grade cN0; PORT indications include intermediate grade and LVI. Confirm wording in the full guideline.
8. Terhaard 2005 score points and thresholds (parotid >=4; SMG score 3 ~33%); Lloyd 2010 minor gland score and risks (<10%, 17%, 41%, 70%).
9. Nerve path anatomy in b-sv2-path-table (standard anatomy; cross-check with Ko 2014 guide).
10. Doses: NCCN elective 44-50 Gy; 60 Gy bed; 66 Gy positive margin/ENE; 70 Gy gross. Mallik >56 Gy SMG.
11. QUANTEC cochlea mean <=45 Gy (<=35 Gy conservative).
12. NCDB IMRT vs 3D 5-year OS 84.7% vs 80.7% (P = .06) (chapter).
13. Scar failure ~1% (chapter).

## Reviewer check (22 Dec 2026)

Major fixes:
- Chen skull-base series (item 3): verified on the PubMed abstract (Chen AM et al. Clin Otolaryngol 2009;34:539-45, 140 patients with PNI). Postoperative radiation (any field) cut actuarial skull-base recurrence 15% to 5% (P = .03); crude skull-base failure was 6% with the skull base confirmed in field vs 10% without. The note had attributed the 15% to 5% to "including the skull base to 50 Gy"; rewritten in b-sv2-pni-evidence.
- RTOG 1008 (item 5): ClinicalTrials.gov API (NCT01220583, checked 22 Dec 2026): active, not recruiting; primary completion September 2026 (actual); completion 2031 (estimated); no results posted. Eligibility listed there includes high-grade ADCC defined as >30% solid. A Cancer Medicine 2026 paper (PMC13140899) still calls it ongoing, weekly cisplatin 40 mg/m². No publication or meeting presentation found. b-sv2-chemo updated.
- Originality: b-sv2-gain, b-sv2-noport, b-sv2-pni-rules (focal PNI sentence), b-sv2-ctv and b-sv2-india (beam angulation sentence) were close paraphrases of the 8e text; rewritten. "Lower bend" of VII corrected to the second genu (chapter: distal genu); q-sv2-focal option B and c-sv2-focal aligned.
- ASCO 2021 elective neck (item 7): now worded as elective neck dissection for cN0 T3-T4 or high grade, elective neck irradiation if the neck is not dissected. From the guideline's known recommendations; the full text was not re-read this pass (web budget ran out). Next reviewer with access: confirm the ENI clause.
- Mallik 2010 is a Tata Memorial Centre audit (J Oral Maxillofac Surg 2010;68:2104-10): added to the India block.
Confirmed against chapter: items 1, 2, 4, 8, 10, 12, 13. Item 11 QUANTEC cochlea mean <=45 Gy (<=35 Gy conservative): standard.

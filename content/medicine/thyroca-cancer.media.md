# Media plan: thyroid cancer, differentiated, medullary and anaplastic (ch. 385, topic 2 of 2)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 1 picture
placed, no video, no active lesson (the chapter's one lesson is in `thyroca-nodules`).

- `h-tc-types`: one picture.
  1. `b-tc-histo`, after `b-tc-risk`: H&E of papillary carcinoma with a follicular pattern, low and high power, showing
     the enlarged, pale, overlapping nuclei (kind micrograph). Teaches that papillary cancer is diagnosed by its nuclei.
- `h-tc-dtc`: none. Surgery, radioiodine and TSH targets are rules and tables; a whole-body scan was not found under an
  open licence in the time cap.
- `h-tc-mtc`: none. An amyloid (Congo red) slide of MTC would teach; none found under CC BY in the time cap (Europe PMC
  search unreliable on 15 Dec). Worth a later search.
- `h-tc-adv`: none. Drug choices are a table; anaplastic cancer photos would show a face and neck.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| thyroca-papillary-follicular-pattern-he | https://pmc-oa-opendata.s3.amazonaws.com/PMC13543130.1/cureus-0018-00000113986-i06.webp | Papillary thyroid carcinoma, follicular pattern with papillary nuclear features on H&E (Figure 6) | Micrograph: Cureus 2026;18(8):e113986, CC BY 4.0, via PMC | a7dd8d447ccfedcd522304c7e26721af67e84796b5ea60dcd8eaae2d6d3996bc |

1600 × 959 px. Licence checked in the PMC open-data JSON: `license_code` "CC BY". No face or brand. The source notes its
reproduced images are of limited resolution; the nuclear crowding and pallor are visible at full size.
Not used by any other note (sha256 grep, 15 Dec 2026).

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 385; `source.pages` 2946 to 2954. No block-level pages, figures or quotations.
- Cross-refers to `hypothy-diagnosis-treatment` (Hashimoto and lymphoma), `dm-type2-treatment` and
  `obesity-evaluation-management` (GLP-1 drugs and MTC/MEN2).
- Tuning: 4 sections, 40 blocks, 9 questions (2, 3, 2, 2), 18 cards, no lesson.

## Verify

1. ATA 2025 DTC guideline (Ringel et al, Thyroid 2025): confirm citation; lobectomy acceptable for low-risk 1 to 4 cm;
   RAI not routine for low risk, selective for intermediate, recommended for high risk; response categories and TSH
   goals (excellent 0.5 to 2; indeterminate/biochemical 0.1 to 0.5; structural under 0.1). ATA 2025 may have revised the
   risk table and terminology; check the exact wording and recurrence percentages (low 5% or less).
2. Shares of types (papillary 80 to 85%, follicular 5 to 10%, oncocytic 3 to 5%, medullary 2 to 4%, anaplastic about 1%).
3. Korea: about fifteen-fold rise with flat mortality (Ahn 2014 NEJM 371:1765-7).
4. AJCC 8th: age 55; under 55 stage I or II (M1).
5. Thyroglobulin antibodies in about 25%; Tg thresholds (suppressed under 0.2, stimulated under 1 ng/mL).
6. Wait after iodinated contrast before RAI: about one to two months; avoid pregnancy 6 months after RAI.
7. MTC: about 25% hereditary; germline RET in about 1 in 6 (6 to 7% in some series) of apparently sporadic cases;
   MEN2A phaeochromocytoma up to half, hyperparathyroidism about 20%; M918T in about 95% of MEN2B.
8. ATA 2015 MTC: prophylactic thyroidectomy in year 1 (M918T), at or before 5 (C634, A883F); phaeochromocytoma
   screening from 11 (high) and 16 (moderate).
9. Anaplastic: median survival about 5 to 6 months; BRAF V600E about 40%; dabrafenib plus trametinib (ATA 2021).
10. Drug table: SELECT (lenvatinib), DECISION (sorafenib), COSMIC-311 (cabozantinib after VEGFR), vandetanib (ZETA),
    selpercatinib (LIBRETTO-531) for MTC.
11. India block: NCRP 2020 thyroid cancer highest in Kerala.

## Reviewer verification (15 Dec 2026)

- 1: ATA 2025 confirmed: Ringel MD, Sosa JA et al, Thyroid 2025;35(8):841-985 (PMC13090833; executive summary doi 10.1177/10507256251390877). Fixed: risk table rewritten to the four 2025 tiers (low under 10%, low-intermediate 10 to 15%, intermediate-high 16 to 30%, high over 30%; high now includes poorly differentiated/high-grade cancer and extranodal extension; microscopic ETE carries less weight; limited vascular invasion under 4 vessels is low-intermediate). Other tier examples are illustrative. Fixed: lobectomy under 2 cm, 2 to 4 cm "may be appropriate". Fixed: RAI individualised for the two intermediate tiers; rhTSH preferred. Fixed: numeric TSH targets (0.5 to 2, 0.1 to 0.5, under 0.1) dropped in ATA 2025; now within normal range (excellent, indeterminate) or below normal (incomplete). Tg thresholds (suppressed under 0.2, stimulated under 1) unchanged.
- 6: ATA 2025: contrast iodine cleared within 4 to 6 weeks in most; changed from "one to two months". Pregnancy 6 months after RAI within ATA's 6 to 12 months; kept.
- 7: germline RET in apparently sporadic MTC: series report about 1 to 10% (ATA 2015 1 to 7%); "a sixth" changed to "roughly 5 to 10%".
- 8: ATA 2015 MTC timing (M918T year 1; C634/A883F at or before 5; pheo screening from 11 and 16): confirmed.
- 10: pralsetinib removed from the drug table (US MTC indication withdrawn June 2023); selpercatinib (LIBRETTO-531) kept.
- 2, 3, 4, 5, 9, 11: confirmed (Ahn NEJM 2014 fifteen-fold; AJCC 8th age 55; anaplastic median survival about 5 months, BRAF V600E 20 to 50%).
- Still uncertain: exact feature-to-tier assignment in the ATA 2025 four-tier figure (not read in full).


<!-- Reviewer notes recovered from a stray file at repo root -->

## Reviewer verification (15 Dec 2026)

- 1: ATA 2025 confirmed: Ringel MD, Sosa JA et al, Thyroid 2025;35(8):841-985 (PMC13090833; executive summary Thyroid 2025, doi 10.1177/10507256251390877). Fixed: risk table rewritten to the four 2025 tiers (low under 10%, low-intermediate 10 to 15%, intermediate-high 16 to 30%, high over 30%; high now includes poorly differentiated/high-grade cancer and extranodal extension; microscopic ETE less weight; limited vascular invasion under 4 vessels low-intermediate). Tier examples other than those are illustrative, not quoted. Fixed: lobectomy under 2 cm, 2 to 4 cm "may be appropriate". Fixed: RAI individualised for the two intermediate tiers; rhTSH preferred. Fixed: numeric TSH targets (0.5 to 2, 0.1 to 0.5, under 0.1) removed in ATA 2025; now within normal range (excellent, indeterminate) or below normal (incomplete). Tg thresholds (under 0.2 suppressed, under 1 stimulated) unchanged in 2025.
- 6: ATA 2025: iodine from contrast is cleared within 4 to 6 weeks in most; text changed from "one to two months" to 4 to 6 weeks. Pregnancy 6 months after RAI: within ATA's 6 to 12 months; kept.
- 7: germline RET in apparently sporadic MTC: series report about 1 to 10% (ATA 2015 1 to 7%); "a sixth" changed to "roughly 5 to 10%".
- 8: ATA 2015 MTC timing (M918T year 1; C634/A883F at or before 5; pheo screening from 11 and 16): confirmed.
- 10: pralsetinib removed from the drug table (US MTC indication withdrawn 2023); selpercatinib (LIBRETTO-531) kept.
- 2, 3, 4, 5, 9, 11: confirmed (Ahn NEJM 2014 fifteen-fold; AJCC 8th age 55; anaplastic median survival about 5 months, BRAF V600E 20 to 50%).
- Still uncertain: exact feature-to-tier assignment in the ATA 2025 four-tier figure (not read in full).

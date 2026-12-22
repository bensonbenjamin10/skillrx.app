# Media plan: vulva-rt-chemoradiation (topic 2 of 2, chapter 81 Carcinoma of the Vulva, Perez & Brady 8e)

1 picture placed by the reviewer (22 Dec 2026). Still wanted later:

- `h-vr-primary`: none. Indications are a list.
- `h-vr-nodes`: none. The GOG 37 block and algorithm carry it.
- `h-vr-crt`: none placed. Wanted: CC BY clinical photo of a locally advanced vulvar tumour before and after chemoradiation (no face).
- `h-vr-plan`: placed `b-vr-groin-ctv-img` (inguinal CTV compartment on six CT levels, BMC Cancer 2024). Still wanted: an IMRT isodose plan with virtual bolus over the vulva.
- `h-vr-tox`: wanted: CC BY photo of grade 2-3 vulvar/perineal moist desquamation (no face).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| vulva-inguinal-ctv-compartment | https://pmc-oa-opendata.s3.amazonaws.com/PMC11465914.1/12885_2024_13015_Fig3_HTML.jpg | Inguinal node positions and a compartment-shaped inguinal CTV on six axial CT levels (Figure 3) | Scan: BMC Cancer 2024;24:1254, CC BY 4.0, via PMC | 0360f7d160bf053343cabdf68e271de62c709cef05c2a57f6ded8c9a5e598b23 |

Licence checked from PMC11465914.1.json: license_code "CC BY". 787 x 835 px. Looked at: six labelled axial CT slices, shaded CTV, green node circles; no faces, no vendor name. Considered and not used: PMC13255043 Fig 1 (VMAT vs proton dose wash, CC BY) because the planning-system panels teach proton comparison rather than vulvar IMRT.

## Coverage map (chapter 81 sub-headings; licensed 8e text read 21-22 Dec 2026)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Pelvic lymph nodes | `b-vr-gog37`, `b-vr-pelvic-dissect-trap`, `b-vr-volumes` |
| Adjuvant radiation therapy (primary: margins, LVSI, DOI; Faul; GROINSS-V local recurrence) | `h-vr-primary` all blocks |
| Adjuvant RT to nodes (GOG 37, Kunos update, SEER under 12 nodes, ECE, vulvar sparing / Dusenbery, unilateral incl. Jackson 2006 series, doses incl. Viswanathan 56 Gy, NCDB chemo) | `b-vr-gog37`, `b-vr-adj-evidence`, `b-vr-adj-alg`, `b-vr-ece`, `b-vr-unilateral` (Jackson added by reviewer), `b-vr-chemo-adj`, `b-vr-vulva-in-field`, `b-vr-dose` (Viswanathan added by reviewer) |
| Preoperative RT with concurrent chemotherapy (GOG 101, 205, 279) | `b-vr-crt-trials`, `b-vr-crt-practice` |
| Definitive RT (RT alone series; brachytherapy: Nancy, TMC HDR) | `b-vr-rt-alone`, `b-vr-brachy`, `b-vr-india` |
| Definitive chemoradiation (doses, bolus, vulva-only for low nodal risk, Mak cisplatin vs 5-FU, NCDB Natesan) | `b-vr-crt-practice`, `b-vr-chemo-choice`, `b-vr-dose`; the book's Table 81.4 (study list) left out: historical series, summarised as trials table |
| Simulation and target delineation | `b-vr-sim`, `b-vr-volumes`, `b-vr-groin-ctv`, `b-vr-ring-trap` |
| Historical 2D/3D and transition to IMRT (wide AP/narrow PA, electron patches, partial transmission block, Beriwal) | `b-vr-technique`; Beriwal numbers left out (superseded by GOG 279) |
| Borders (2D: mid-SI joint, L3/L4 if iliac nodes; scars) | `b-vr-volumes` (common iliac if pelvic nodes; scars by common practice); 2D bony borders left out: superseded by CT contouring |
| Chemotherapy (single agent, multiagent, bleomycin regimens) | `b-vr-recur` (paclitaxel 14%, platinum doublets); bleomycin-era regimens left out: obsolete |
| Biologic agents (KEYNOTE-158, CheckMate 358, erlotinib, cetuximab, bevacizumab by analogy) | `b-vr-recur` (pembrolizumab, bevacizumab); CheckMate 358 (5 patients), erlotinib and cetuximab case reports left out: too small to teach |
| Treatment sequelae (surgical, acute RT skin, candida, haematological, late, femoral head/artery, sexual health, dilators, HRT) | `b-vr-ctcae`, `b-vr-acute`, `b-vr-late`; surgical complications in vulva-staging-groin `b-vu-groin-why`, `b-vu-surg-shift` |
| Follow-up, recurrence | `b-vr-followup`, `b-vr-recur` (not a book sub-heading; added from NCCN) |

## Verify

1. GOG 37 (Homesley 1986): 114 randomised; groin recurrence about 24% vs 5%; 2-year OS 54% vs 68%; RT 45-50 Gy with midline vulvar block. Kunos 2009: benefit with 2+ nodes or clinically positive nodes; over 20% node ratio (book agrees).
2. Faul 1997: 62 women, 58% vs 16% (book agrees).
3. AGO-CaRE-1 (Mahner 2015): about 1,618 women, 447 node-positive; association of adjuvant RT with better PFS (HR about 0.67). Check HR.
4. Gill 2015 NCDB: HR 0.62 for adjuvant chemoradiation vs RT (book agrees).
5. Parthasarathy 2006 SEER: benefit of RT when fewer than 12 nodes removed (book says "less than 12 nodes"; author name from memory: check).
6. GOG 101: Moore 1998 (primary), Montana 2000 (nodes); 47.6 Gy split course, cisplatin 50 mg/m² + 5-FU 1,000 mg/m²/day x 4. "About half no visible tumour at surgery" (book gives 48% cCR; pCR 34% in the book vs about 31% in Moore 1998 surgery cohort: kept qualitative).
7. GOG 205: 58 women, 57.6 Gy/1.8 Gy, weekly cisplatin 40 mg/m²; cCR 64%; pCR about 50% overall (book agrees).
8. GOG 279: presented SGO 2023 (Horowitz, Gynecol Oncol 2023;176:S4 abstract); 64 Gy IMRT, cisplatin 40 + gemcitabine 50 mg/m² weekly; pCR 73.1%, cCR 71.2%. Check whether a full paper has since been published.
9. Rao 2017 NCDB (definitive CRT over 55 Gy comparable to neoadjuvant + surgery): author from memory; book reports the NCDB study without naming it in text.
10. Mak 2011 (Boston): cisplatin vs 5-FU, similar outcomes, skin vs non-skin toxicity (book agrees).
11. Dose table: NCCN ranges for margins (54-60, to 64 Gy) and ECE (54-64 Gy) are from memory of NCCN; the book gives over 56 Gy for microscopic primary disease, up to 60 Gy for ECE, 65-70 Gy for gross residual. Check current NCCN Vulvar Cancer principles of RT.
12. Gaffney 2016 NRG consensus: vulvar CTV includes whole vulva with about 1 cm around GTV, not cropped from skin; vaginal margin about 3 cm; inguinal inferior border 2 cm below saphenofemoral junction / lesser trochanter. Check each.
13. Kim 2012 IJROBP inguinal compartment borders (book Figure 81.6 lists the same anatomical borders; our table is our own wording and adds superior/inferior borders).
14. RTOG 0529 femoral head limits (V44 5%, V40 35%, V30 50%) as in anal-imrt-response; QUANTEC bowel bag V45 under 195 cm³.
15. TMC HDR interstitial series: 3.4-4 Gy BID, 4-5 fractions boost, 5-year local control 77% (book). Original publication not identified: author/year left out.
16. KEYNOTE-158 vulvar cohort ORR 10.9% (book agrees); NCCN listing of pembrolizumab for PD-L1-positive or TMB-high: check current version.
17. EORTC paclitaxel 14% response (Witteveen 2009; book agrees).
18. Follow-up intervals (NCCN): 3-6 months for 2 years, 6-12 months to 5 years, then yearly.
19. CTCAE v5 radiation dermatitis grade wording paraphrased.

## Reviewer checks (independent reviewer, 22 Dec 2026; chapter re-read from the licensed 8e text)

- 3. AGO-CaRE-1 confirmed (Mahner, JNCI 2015, PMC4356703): 1,618 documented, 447 node-positive; adjuvant RT PFS HR 0.67 (95% CI 0.51-0.88), OS HR 0.79 NS; adjusted PFS 0.58, OS 0.63. Table updated.
- 5. Parthasarathy A, Cheung MK, Osann K et al. Gynecol Oncol 2006 confirmed from the chapter's reference list.
- 8. GOG 279 now published: Horowitz NS et al. J Clin Oncol 2024 (JCO.23.02235): 52 evaluable, pCR 73%, 12-month PFS 74%, 2-year OS 70%. The 8e text cites only the 2023 abstract; block says so. cCR (71%) left out: not confirmed in the full paper summary.
- 9. FIXED: the NCDB study of definitive CRT over 55 Gy matching preoperative CRT + surgery is Natesan D et al. Int J Gynecol Cancer 2017 (chapter ref 103), not Rao 2017. Block and question reference corrected.
- 10. FIXED: Mak 2011 is Gynecol Oncol 2011;120:101 (not IJROBP).
- 11. FIXED dose table. NCCN (2019 version seen; site-based table): elective 45-50 Gy, positive nodes R0 50-55 Gy, ECE 54-64 Gy, gross 60-70 Gy; no separate margin dose. ESGO 2023 (PMC10359596): elective 45-50.4 Gy; macrometastasis/ECE with no residual 54-56 Gy EQD2; positive margin boost 60-66 Gy; unresected nodes 64-66 Gy; pelvic nodes 57-60 Gy; definitive primary 64-70 Gy, involved nodes 60-66 Gy. Close margin: at least about 56 Gy (Viswanathan 2013, chapter). The earlier "54-60 Gy, to 64 Gy" margin figure was not found in either guideline and was removed.
- 12. FIXED Gaffney 2016 (PMC5189987): whole vulva in CTV; extension beyond vulva plus 1 cm; skin included where grossly involved; muscle rim if invaded; vagina gross + 3 cm (whole vagina if unclear or LVSI); PTV 0.7-1 cm. "Cropped from bone" removed (not stated). Groin borders are in the appendix (not read); the inferior "2 cm below the saphenofemoral junction" was not verifiable and was replaced by "about the lesser trochanter" (GOG 279 protocol: bottom of lesser trochanter).
- 13. FIXED Kim 2012 is Pract Radiat Oncol 2012;2:274 (not IJROBP); lateral border is the medial edge of iliopsoas (abstract). Medial margin wording now 2-3 cm (Kim: at least 22 mm medial).
- 16. NCCN pembrolizumab: second line for PD-L1-positive (CPS 1 or more) or MSI-H/dMMR; TMB-high tissue-agnostic. Wording adjusted.
- 18. Follow-up intervals confirmed (NCCN).
- Removed unverified claim that GROINSS-V II allowed ipsilateral-only RT; replaced with the chapter's Jackson 2006 series.
- Originality: no sentence, table or caption is copied or closely paraphrased from the chapter; tables are our own structure.

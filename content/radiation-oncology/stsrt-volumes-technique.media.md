# Media plan: stsrt-volumes-technique (topic 3 of 3, Perez & Brady 8e chapter 89, Soft Tissue Sarcoma (Excluding Retroperitoneum))

## Coverage map (chapter 89 headings -> where taught)

See the full map in stsrt-staging-surgery-margins.media.md. This topic teaches:

| Chapter heading | Where it is taught |
| --- | --- |
| Target volumes: preoperative (history, GTV, CTV, subcutaneous, skin crop, oedema, no nodes, PTV) | T3 b-st3-hist, b-st3-preop (own table; reviewer added the myxofibrosarcoma 4 cm row, ESTRO 2026) |
| Target volumes: postoperative (pseudo-GTV, CTV1, CTV2, subcutaneous, SIB) | T3 b-st3-postop |
| RTOG 0630 and VORTEX | T3 b-st3-0630, b-st3-vortex |
| RT planning: positioning, immobilisation, tattoos, CT, wires, fertility | T3 b-st3-sim, b-st3-fert |
| Treatment planning and delivery: OARs, constraints, bolus, 3D vs IMRT, IGRT, adaptive | T3 b-st3-oar (own table), b-st3-bolus, b-st3-imrt |
| Toxicities: acute and chronic | T3 b-st3-acute (CTCAE v5 added), b-st3-late, b-st3-fu (NCCN follow-up added), b-st3-trap; wound mitigation in T2 b-st2-wound |
| Other modalities: brachytherapy | T3 b-st3-brachy-role, b-st3-brachy-tech (ABS 2017; chapter defers to it) |
| Other modalities: particle beams | T3 b-st3-particles |
| Other modalities: SBRT (oligometastases, primary) | T3 b-st3-sbrt, b-st3-pearl |
| Other roles: re-irradiation; unresectable disease | T3 b-st3-reirr, b-st3-unres |
| Chemotherapy (neoadjuvant, concurrent, adjuvant) | T3 b-st3-chemo (EORTC 62931 and ISG-STS 1001 named) |
| ILP, ILI, regional hyperthermia | T3 b-st3-ilp |
| Conclusion and future directions | Summaries in each topic; trials in T2 |
| IORT (mentioned in the chapter as a boost option) | T3 b-st3-iort (added detail) |

Sections and media:
- `h-st3-vol`: b-st3-img-ctv, preoperative GTV and PTV for a proximal thigh STS (PMC8702420 Fig 2).
- `h-st3-plan`: b-st3-img-dose, VMAT isodose wash for the same case (PMC8702420 Fig 1).
- `h-st3-tox`: none. Wanted later: CC BY photo of limb fibrosis or lymphoedema after RT (no face).
- `h-st3-brachy`: none placed. Wanted later: CC BY photo or film of afterloading catheters in a limb tumour bed.
- `h-st3-beyond`: none. Cross-refers to SBRT notes.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| sts-thigh-gtv-ptv | https://pmc-oa-opendata.s3.amazonaws.com/PMC8702420.1/590_2021_2990_Fig2_HTML.jpg | Target delineation for a thigh soft tissue sarcoma: GTV and PTV on planning CT (Figure 2) | Plan: Eur J Orthop Surg Traumatol 2021;31(8):1583-96, CC BY 4.0, via PMC | 40c09699a22748d0f587c0447d432474296389f47c88e2406108d924febe6e0c |
| sts-thigh-vmat-dose | https://pmc-oa-opendata.s3.amazonaws.com/PMC8702420.1/590_2021_2990_Fig1_HTML.jpg | VMAT isodose distribution for a thigh soft tissue sarcoma (Figure 1) | Plan: Eur J Orthop Surg Traumatol 2021;31(8):1583-96, CC BY 4.0, via PMC | ffde28fadea1e4417403dd88b878bb2568499bb59f2f93eff081a899b359768f |

Licence: PMC8702420.1.json license_code "CC BY" (checked 22 Dec 2026). Sizes 708x740 and 708x809 (long side over 640). No brand names (planning-system "Trial_1" label only), no faces.

## Verify

1. RTOG 0630 (Wang, JCO 2015;33:2231-8; PMC4486342 read 22 Dec 2026): 79 eligible (cohort B), 5 local failures all in-field (3 with positive margins), late grade 2+ 10.5% vs 37% in SR2 preop arm, wound complications 36.6%, CTV 3/1.5 cm (int/high grade, 8 cm or more) or 2/1 cm, PTV 5 mm. **8e misprint flagged in the note**: the chapter says "2-year local control was 11%".
2. VORTEX: 216 patients; arms 50 Gy to CTV1 (5 cm long, 2 cm radial) + 16 Gy boost vs 66 Gy to CTV2 (2 cm); TESS -5.0 vs -4.9; 2-year LRFS 94% vs 91% (Targeted Oncology report of CTOS 2016). Full peer-reviewed paper not found; the chapter also calls it abstract only.
3. Bone constraints (Dickie, IJROBP 2009;75:1119-24): V40 < 64%, mean < 37 Gy, Dmax < 59 Gy; joint and 50%-at-50 Gy goals and skin strip 50% at 20 Gy from the chapter (ASTRO, RTOG 0630). Check citation pages.
4. RTOG 0630 setup analysis: about 1.5 cm PTV without daily IGRT (chapter).
5. IMRT late rates (edema 5.3-11.1%, fibrosis 5.3-9.3%, stiffness 3.5-5.6%) and 3D rates from the chapter.
6. NCCN follow-up schedule for stage II-III: from knowledge; confirm intervals in current version.
7. ABS 2017 (Naghavi, Brachytherapy 2017): catheter spacing 1 cm, margins, loading from day 5-6, LDR 45-50 Gy monotherapy, boost 15-25 Gy. HDR monotherapy and boost doses deliberately not given as numbers; confirm against the consensus before adding.
8. IORT 10 to 20 Gy electrons: common practice; not from the chapter.
9. Kepka, IJROBP 2005;63:852-9: dose 63 Gy or more better LC; complications above 68 Gy (chapter agrees).
10. EORTC 62931 (Woll, Lancet Oncol 2012;13:1045-54) negative; ISG-STS 1001 (Gronchi, Lancet Oncol 2017;18:812-22) tailored no better. Check pages.
11. EORTC 62961 (Issels, Lancet Oncol 2010) DFS benefit; OS benefit in later report (JAMA Oncol 2018).
12. Proton centres in India: Apollo Proton Cancer Centre, Chennai; TMC proton facility at ACTREC, Navi Mumbai (confirm it is treating patients).
13. CTCAE v5 dermatitis grades: from the CTCAE v5.0 table.
14. Originality: volume, OAR and brachytherapy tables are our own layouts; image captions are our own and describe what is visible.

## Review (independent reviewer, 22 Dec 2026)

Chapter 89 read once from Drive; coverage map complete. Pictures re-downloaded from S3: licence CC BY (PMC8702420.1.json), sha256 values match, 708x740 and 708x809, looked at: an axial and two reformatted planning CT views with yellow GTV and red PTV at the right hip and proximal thigh, and a colour-wash VMAT plan of the same case. Captions match; no faces or brand names (planning label "Trial_1" only).
- RTOG 0630 confirmed from the full text (PMC4486342): 79 eligible in cohort B, 5 local failures all in field, 3 of them with positive margins; late grade 2+ 10.5% vs 37% in SR2; wound complications 36.6%, all lower limb; CTV 3/1.5 cm or 2/1 cm; PTV 5 mm. The 8e prose does print "2-year local control was 11%": the misprint note in b-st3-0630 stands.
- VORTEX: the arm-by-arm LRFS figures (94% vs 91%) could not be re-checked and were not tied to a named arm; replaced with "few and similar in both arms". Design (216 patients; 5 cm/2 cm to 50 Gy then boost vs 2 cm to 66 Gy) matches the chapter.
- ABS 2017: catheter spacing widened to 1 to 1.5 cm and LDR monotherapy restated as about 45 Gy (42-45 Gy in the MSKCC trial, as in the chapter). The 15-25 Gy LDR boost and 5-6 day loading are standard ABS teaching but were not re-read against the consensus this session (web search budget ran out); HDR numbers stay out.
- NCCN follow-up: stage II-III intervals as written; stage I chest imaging every 6-12 months added. From knowledge of the NCCN STS follow-up page; not re-read online this session.
- Tata Memorial proton facility (ACTREC, Navi Mumbai) and Apollo Chennai: kept as named. Both treat patients as far as the reviewer knows; the TMC start date was not re-checked online.
- Added: SU2C-SARC032 (pembrolizumab with preoperative RT, Lancet 2024; not yet routine per ESTRO 2026) in b-st3-chemo; chemotherapy size threshold corrected to "over about 8 to 10 cm" (chapter).
- Rewritten for originality (close paraphrase of chapter sentences): b-st3-hist, b-st3-imrt (IMRT vs 3D comparison and the distal-limb 3D sentence), b-st3-acute (moist desquamation sentence), b-st3-late (list of late effects).

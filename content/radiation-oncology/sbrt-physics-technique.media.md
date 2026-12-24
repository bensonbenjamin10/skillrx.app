# Media plan: sbrt-physics-technique (topic 1 of 2, chapter 17 Stereotactic Irradiation of Tumors Outside the CNS and Oligometastases, Perez & Brady 8e)

## Coverage map (whole chapter; the 8e contents file gives no sub-headings for ch 17, so these are the chapter's own headings)

| Chapter heading | Where it is taught |
| --- | --- |
| Opening (history: Stockholm, Japan, US spine; commercial systems; definition up to 5 fractions) | sbrt-physics-technique, h-sp-def (b-sp-def, b-sp-history) |
| Biologic and oncologic rationale (LQ at high dose, Guerrero-Li / Curtis, USC, endothelial apoptosis, Moding/Kirsch, immune: Lee, Filatenkov, Sharabi) | sbrt-radiobiology-sites, h-sr-lq and h-sr-vasc |
| Oligometastatic disease (Hellman-Weichselbaum, SABR-COMET, Iyengar, Gomez, ORIOLE, STOMP, abscopal/ipilimumab) | Not repeated: cross-referred. Already in oligo-sabr-metastases (definitions, SABR-COMET, Iyengar, Gomez, ORIOLE, STOMP, abscopal). Welsh 2019 ipilimumab trial and immune link in sbrt-radiobiology-sites b-sr-io-clinical |
| Guidelines, physics overview and safety (ASTRO-ACR components, TG-101, immobilisation, dampening/gating/tracking, PTV 3-5 mm, IGRT, beam arrangements, ASTRO safety white paper) | sbrt-physics-technique, all four sections |
| Liver: HCC rationale, Princess Margaret phase I, treatment-naive phase II (Durand-Labrunie, Kimura), SBRT vs RFA meta-analyses, propensity comparisons with resection, bridge to transplant, MR-guided delivery, fiducials and margins, critical-volume liver constraint, follow-up imaging, case study | sbrt-radiobiology-sites h-sr-liver (comparisons, bridge, untreated series); margins/fiducials/MR in sbrt-physics-technique h-sp-motion, h-sp-igrt; critical volume in b-sp-oar; Princess Margaret, RILD and imaging response left to hepbil-hcc-sbrt-protons (cross-referred). Case study: left out (patient-specific; our own lung case teaches plan checking instead) |
| Lung: inoperable stage I, SPACE, CHISEL, central tumours RTOG 0236/0813, ASTRO guideline, operable (Zheng, Henschke 2024, RTOG 0618, pooled STARS/ROSEL), I-SABR, lung metastases, case study | Mostly in lungrt-early-sbrt (cross-referred). Added: Zheng 2014 and Henschke 2024 in sbrt-radiobiology-sites b-sr-lung; case-study technique points (compression, ITV, non-coplanar beams, hot centre) in sbrt-physics-technique b-sp-hetero and b-sp-case |
| Spine: early boosts, MD Anderson phase I/II (CT on rails, failure patterns), schedules, cord constraints, ISRC/SPINO, vertebral fracture risk factors, UTSW 20/14 Gy + vertebroplasty | Trials, cord limits, ISRC, SPINO and fracture in mscc-spine-sbrt-noms (cross-referred). Added: fracture risk factors and the UTSW protocol in b-sr-spine; CT on rails in b-sp-igrt-options; MD Anderson failure patterns (adjacent bone, epidural space) added to b-sr-spine by the reviewer (not taught in mscc-spine-sbrt-noms) |
| Prostate: SHARP (Madsen), high-risk consortium, HYPO-RT-PC, PACE-B, UTSW dose escalation and rectal predictors, spacers, salvage reirradiation (ESTRO-ACROP) | HYPO-RT-PC, PACE-B, spacers in prostlr-ebrt-sbrt (cross-referred). Added: UTSW ceiling, high-risk consortium, salvage consensus in sbrt-radiobiology-sites h-sr-panpro. Madsen/SHARP first series left out (historical, superseded by PACE-B) |
| Pancreas: LAP07/ECOG background, early single fraction (Koong), A021501, MASTERPLAN/PanCRS, Kharofa and Zhu failure patterns, dismutase mimetics (GRECO-2), SMART | Background, Koong/Stanford, SMART in pancrt-lapc-sbrt-palliation; A021501 in pancrt-adjuvant-neoadjuvant (both cross-referred). Added: failure at vessels, dismutase mimetics in b-sr-panc-vessel, b-sr-panc-trials. MASTERPLAN/PanCRS: left out (ongoing, no result) |
| Renal: IROCK consensus, IROCK 2018 pooled single vs multifraction, IROCK 2022 5-year, RADVAX RCC and NIVES | IROCK 2022 in renal-rcc-sabr (cross-referred). Added: IROCK 2018 and SBRT with checkpoint inhibitors in b-sr-kidney, b-sr-kidney-io |
| Conclusions | Summaries of both topics |

## Media per section

- `h-sp-def`: none; the programme checklist table carries it.
- `h-sp-motion`: none placed. Wanted later: a CC BY 4D CT figure showing phases, MIP and ITV, and our own drawn diagram of the five motion strategies.
- `h-sp-igrt`: none; table. Wanted later: a CBCT lung match screenshot (CC BY).
- `h-sp-dose`: 1 picture, b-sp-img-plans (3DCRT vs IMRT vs dynamic conformal arc plans for central lung SBRT). Wanted later: a diagram of R50% and D2cm drawn by us.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| lung-sbrt-3dcrt-imrt-dcat | https://pmc-oa-opendata.s3.amazonaws.com/PMC11655335.1/fonc-14-1431082-g002.jpg | Three SBRT plans for a central lung tumour: 3D conformal, IMRT and dynamic conformal arcs (Figure 2) | Plans: Front Oncol 2024;14:1431082, CC BY 4.0, via PMC | ee21f6d5b5b307defc49a6f2c73753bf36d838e1d1e6c58433eab18eb18120e0 |

Licence checked in PMC11655335.1.json: license_code "CC BY". 708 x 440 px. No faces or brand names.

## Drafting notes (builder, 22 Dec 2026)

Source: Perez & Brady 8e ch 17 (licensed text, read once, not saved). Own words, own tables and own case. The chapter is short (about 20k tokens), so two topics. Many chapter sites are already taught in site notes; both topics cross-refer by exact title instead of repeating.

## Verify

1. ACR-ASTRO definition 1 to 5 fractions (Potters 2010; chapter says "five or fewer"); later ACR-ASTRO revisions may differ.
2. TG-101 CT slice 1-3 mm and dose grid 2 mm or finer: from memory of TG-101.
3. Winston-Lutz tolerance about 1 mm (MPPG 9.a / TG-142 SRS-SBRT values): from memory.
4. Programme rows (physicist role at the machine) are our synthesis; check ACR-ASTRO wording on physicist presence.
5. AAPM TG-76 5 mm threshold: confident.
6. FFF dose rates about 1,400 to 2,400 MU/min (6 and 10 MV FFF): typical vendor values.
7. RTOG 0236/0813/0915 plan metrics: CI under 1.2 (1.2-1.5 minor), spill over 105% under 15% of PTV, R50% from about 5.9 (1.8 cc) to about 2.9 (163 cc), D2cm from about 50% upward: from memory of the protocol table; numbers kept approximate in text. Case step "roughly 4 to 4.5 for 32 cc" from the same table.
8. Paddick gradient index about 3 for a good plan: SRS teaching value.
9. ICRU 91 near-maximum as an absolute small volume for small targets: check the exact quantity (D35 mm³ / D0.035 cc).
10. Toulouse 2006-2007 incident, 145 patients, detector too large for micro-MLC fields: IRSN reports (irsn.fr synthese rapport Toulouse 2007; IRSN mini-faisceaux 2008) found by search; details from memory.
11. 1 degree at 10 cm = 1.745 mm: calculated.
12. Liver PTV 5 mm axial, 5-10 mm craniocaudal and lung PTV 3-5 mm: from the chapter.
13. Telecobalt unsuitable for SBRT (penumbra): physics teaching, not a guideline quote.
14. AERB Safety Code AERB/RF-MED/SC-1 (Rev. 1) title: check current revision.

## Reviewer pass (22 Dec 2026, a different agent from the builder)

Chapter read once from Drive (ch017) and the copy deleted. Coverage map checked against the chapter's headings: complete; one gap filled (MD Anderson spine failure patterns, b-sr-spine). No copied or closely paraphrased sentences, tables or captions found. Picture downloaded from the S3 URL: sha256 matches, 708 x 440, three plans as captioned, no faces or brands.

Verify items confirmed or corrected:
- 7. RTOG 0915 protocol Table 1 (heterogeneous tissue; protocol PDF on the Varian medical affairs file cache): CI under 1.2 (minor under 1.5); R50% under 5.9 at 1.8 cc, 5.5 at 3.8, 5.1 at 7.4, 4.7 at 13.2, 4.5 at 22, 4.3 at 34, 4.0 at 50, 3.5 at 70, 3.3 at 95, 3.1 at 126, 2.9 at 163 cc (minor bands about 1 higher); D2cm under 50% up to 13.2 cc, then 54, 58, 62, 66, 70, 73, 77%; 105% spill outside PTV at most 15% of PTV volume; interpolate linearly. Metrics table now gives these anchor values; case step and q-sp-r50 corrected to "about 4.3" for 32 to 34 cc (was "4 to 4.5") and the case now flags D2cm 58% as just over the ~57% per-protocol value at 32 cc. RTOG 0813 attribution removed from the table caption (not checked).
- 9. ICRU 91: near-minimum D98% and near-maximum D2% for PTV of 2 cm³ or more; for PTV under 2 cm³, D(V-35 mm³) and D35mm³ (Prentou et al., J Appl Clin Med Phys 2023, PMC10243338, summarising ICRU 91). b-sp-icru91 rewritten with these values.
- 10. Toulouse (IRSN synthesis report, 18 Dec 2007): Brainlab Novalis intracranial radiosurgery unit, micro-MLC fields under 36 x 36 mm, commissioned April 2006 with a 0.65 cm³ Farmer chamber where at most 0.03 cm³ was required; output under-read up to about x3 for the smallest fields; found April 2007; 145 of 172 patients overexposed. Trap block and card made specific (was "a detector too large", no mention that it was intracranial).
- Cross-reference title to tol-dvh-ntcp corrected ("reading a DVH", not "reading a dose-volume histogram").

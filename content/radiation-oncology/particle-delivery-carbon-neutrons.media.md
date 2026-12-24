# Media plan: particle-delivery-carbon-neutrons (topic 2 of 3, Perez & Brady 8e chapter 20, Particle Therapy: Protons, Heavy Ions, and Neutrons)

Coverage map: see particle-physics-rbe.media.md (one map for the chapter).

## Media per section

1 picture placed.
- `h-pd-machines`: none placed. Wanted later: a drawn schematic of cyclotron, energy selection system, beam line and gantry (diagram queue).
- `h-pd-delivery`: none placed. Wanted later: a CC BY figure contrasting a double-scattered and a scanned dose distribution (proximal spill).
- `h-pd-planning`: none; text only.
- `h-pd-ions`: b-pd-carbon-image (proton vs carbon depth dose, lateral profile and LET).
- `h-pd-neutrons`: none; the future table carries it. Wanted later: drawn BNCT reaction diagram.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| proton-carbon-idd-let | https://pmc-oa-opendata.s3.amazonaws.com/PMC13717058.1/ACM2-27-e70876-g002.webp | Proton and carbon ion depth dose, lateral profile and LET compared (Figure 1) | Graphs: J Appl Clin Med Phys 2026;27(11):e70876, CC BY 4.0, via PMC | 0b2ff6e0e90de8b67262548be6a34744a05ce135e5b0060846af153ccbc4b29a |

Note: 840 x 254 px (long side meets 640; it is a wide three-panel strip, small on phones). Original file is WebP.

## Verify

1. Accelerator facts (chapter): ESS minimum 70-100 MeV; synchrotron example 0.8 Gy/min for 25 x 25 cm; cyclotron cool-down about 30 min; superconducting synchrocyclotron 2.2 m. Gantry about 10 m, 100-200 t.
2. Single-room systems "about a third" of full-centre cost (chapter: 30-40%).
3. Carbon energies: chapter 400-480 MeV/u; HIT gantry installed 2009, 13 m, 600 t (chapter).
4. Carbon fragmentation tail "a few per cent" (chapter: 2-5%).
5. Japanese carbon schedules (general knowledge, not chapter): 64 Gy(RBE)/16 head and neck non-SCC (57.6 Gy(RBE)/16 also used), about 70.4 Gy(RBE)/16 sacral chordoma, 51.6 Gy(RBE)/12 prostate, 55.2 Gy(RBE)/12 with gemcitabine pancreas (Shinoto 2016); German LEM skull base 60-66 Gy(RBE) in 20-22 fractions. Japanese insurance coverage list.
6. Mattke (Strahlenther Onkol 2023): skull base chordoma carbon 111 vs protons 36, 5-year LC 65% vs 61%, p = 0.87; randomised Heidelberg trials NCT01182753 (chondrosarcoma) and NCT01182779 (chordoma) not reported.
7. ETOILE (France, carbon vs photons/protons for radioresistant sarcomas and ACC) and CIPHER (pancreas) status: ongoing as written; check whether ETOILE has reported.
8. Carbon centres: 14 at end of 2023 (chapter figure legend); countries listed loosely.
9. Helium: HIT first scanned helium 2021 (chapter); no vendor (chapter).
10. Fast neutrons: 41 centres, >35,000 patients, RBE ~3, salivary up to 8 (chapter); IMNT first patient October 2022 (chapter).
11. BNCT: reaction energies (chapter); particle range 5-9 µm (general knowledge; chapter says "a few microns"); boron 20-35 µg/g, T/N > 2.5-3 (chapter); Japan approval 2020 (Sumitomo NeuCure with borofalan, Steboronine) for unresectable locally advanced or recurrent head and neck cancer: newer than the chapter, verify date and wording.
12. FAST-01: the 8e text says eight patients; the published report (Mascia, JAMA Oncol 2023) is recalled as 10 patients, 12 extremity metastases, 8 Gy single fraction. Note uses 10; confirm.
13. FLASH threshold: chapter 40-100 Gy/s; note "above about 40 Gy/s".
14. PTCOG thoracic consensus citation (Chang, IJROBP 2017) used for interplay mitigation and Monte Carlo advice.

## Reviewer check (22 Dec 2026)

- Verify 5 (Japanese carbon schedules): head and neck non-squamous at NIRS is mostly 57.6 Gy(RBE)/16 (91% of 240 patients), 64 Gy(RBE)/16 for the rest (PMC4894867); sacral chordoma median 70.4 Gy(RBE)/16 (NIRS phase I-II/II, IJROBP 2010;77(5)); pancreas 55.2 Gy(RBE)/12 with gemcitabine 1,000 mg/m² (Shinoto, IJROBP 2016;95(1)); prostate 51.6 Gy(RBE)/12 kept (the PMC4894867 review prints 51.2, taken as a typo: 12 x 4.3 = 51.6). b-pd-carbon-sched corrected ("about 64" -> "57.6 or 64"; "about 70" -> "70.4"; NIRS dose system, now MKM-based).
- Verify 6 (Mattke): confirmed, Strahlenther Onkol 2023 (epub 2022), 111 carbon vs 36 protons, 5-year LC 65% vs 61%, no significant difference (PubMed 36149438).
- Verify 11 (Japan BNCT): confirmed. Steboronine (borofalan 10B) approved 25 March 2020 for "unresectable locally advanced or locally recurrent head and neck cancer"; NeuCure device approved 11 March 2020 (Stella Pharma press release). Block now says March 2020.
- Verify 12 (FAST-01): confirmed 10 patients treated, 12 extremity sites, 8 Gy, pain improved at 8/12 (Mascia, JAMA Oncol 2023;9(1):62-69). The 8e "eight" is the 3-month evaluable count. b-pd-flash now matches flash-sfrt-grid-lattice: single arm (feasibility, not sparing); FAST-02 reported (Radiother Oncol 2026, rib and scapula, no grade 2+ related toxicity); cross-reference to that note added.
- Fixed a double comma in b-pd-carbon-evidence.
- Picture proton-carbon-idd-let: downloaded, sha256 matches, 840 x 254; alt and long description match the three panels (FWHM 7.31 vs 1.98 mm; carbon LET peak about 300 keV/µm).

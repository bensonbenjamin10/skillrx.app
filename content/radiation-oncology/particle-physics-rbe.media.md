# Media plan: particle-physics-rbe (topic 1 of 3, Perez & Brady 8e chapter 20, Particle Therapy: Protons, Heavy Ions, and Neutrons)

## Coverage map (chapter 20 sub-headings, licensed 8e text read 22 Dec 2026; one map for the chapter)

| Chapter sub-heading | Where it is taught |
|---|---|
| Opening: nomenclature (particle, charged particle, heavy ion therapy) | particle-physics-rbe b-pp-beams-table (beams by type). The naming recommendation itself left out: no clinical decision depends on it |
| Rationale: therapeutic ratio | `h-pp-why`: b-pp-ratio |
| The impact of dose distribution (dose-volume principles, sub-volume boosting) | b-pp-ratio, b-pp-lowdose; dose-volume and NTCP cross-referred to "Normal tissue tolerance: Emami to QUANTEC, HyTEC and PENTEC, reading a DVH and NTCP models" |
| The problem with photons and the promise of charged particles: integral dose, IMRT redistribution, late low-dose effects | b-pp-redistribute, b-pp-move-pearl, b-pp-lowdose |
| Stopping power, Bethe-Bloch, Bragg peak, fragmentation tail | `h-pp-bragg`: b-pp-bragg, b-pp-sobp, image b-pp-sobp-image, b-pp-edge-trap |
| LET, DSBs, LET-RBE modelling, RBE 1.1, carbon models (LEM, MKM), Japanese prostate RBE, IPI trial | `h-pp-rbe`: b-pp-let, b-pp-rbe, b-pp-rbe-table, b-pp-carbon-rbe; Kang 2023 effective-RBE study left out (single study, detail beyond resident need) |
| LET display and LET-guided optimisation (prostate example) | b-pp-letopt |
| Nuclear interactions, secondary neutrons, second cancers (Hall, Chung, Xiang, carbon prostate) | b-pp-neutrons; carbon-vs-photon second-cancer study left out (single retrospective study) |
| Photon vs particle biology (DNA damage, signalling, genetics) | b-pp-let (DNA damage); signalling reviews left out (research only, no clinical use yet) |
| Technology: beam production (cyclotron, isochronous vs synchrocyclotron, superconducting, ESS, synchrotron, dose rate, activation, shielding) | particle-delivery-carbon-neutrons `h-pd-machines`: b-pd-source, b-pd-accel-table. Vendor-specific sizes and weights reduced to "about 2 m" |
| Beam transport, gantries, multi-room vs single-room, upright | b-pd-gantry |
| Beam delivery: scattering, SOBP, modulator wheel, ridge filter, single vs double scattering, apertures, compensators | `h-pd-delivery`: b-pd-ds, b-pd-compare-table; SOBP physics in b-pp-sobp |
| Pencil-beam scanning, spot size, interplay, repainting, motion mitigation, advantages of each mode | b-pd-pbs, b-pd-compare-table, b-pd-interplay, b-pd-aperture-pearl |
| Treatment planning: HU to stopping power, distal/proximal margins, PTV per beam | particle-physics-rbe `h-pp-range`: b-pp-range-src, b-pp-margin-table, b-pp-ptv |
| SFO, MFO, robust optimisation, DVH bands | b-pp-ptv, b-pp-robust-trap; b-pd-sfo |
| Plan comparisons vs IMRT/VMAT; pencil-beam algorithms vs Monte Carlo | b-pd-what-plans-show, b-pd-mc |
| Technical summary of heavy ion therapy: carbon (synchrotron energies, gantries, scanning, penumbra, fragmentation, biology, OER, clinical comparisons) | `h-pd-ions`: b-pd-carbon-phys, image b-pd-carbon-image, b-pd-carbon-sched, b-pd-carbon-evidence, b-pd-gy-trap; OER in b-pp-oer |
| Other ions (helium, oxygen, neon, multi-ion) | b-pd-helium |
| Fast neutron therapy (physics, RBE, history, toxicity, mixed beam, UW, IMNT, salivary) | `h-pd-neutrons`: b-pd-fnt; mixed-beam (2/5 neutrons) detail left out (historical); salivary evidence cross-referred to saliv-particles-recurrence |
| Boron neutron capture therapy (reaction, sources, BPA, BSH, uptake criteria, PET, third-generation agents) | b-pd-bnct; third-generation agent research left out (preclinical) |
| Applications: introduction and integral dose | b-pp-redistribute; particle-evidence-india `h-pe-select` |
| Skull base sarcomas (Figure 20.3, Holtzman, reviews, proton-carbon trials, other bone sarcoma sites) | `h-pe-hncns`: b-pe-skullbase. Figure plan numbers left out (single case). Sacrum, spine, chest wall, retroperitoneum series left out (named only via ASTRO table) |
| Paranasal sinus tumours (Figure 20.4, Dagan, Russo, skin PNI, McDonald) | b-pe-sinonasal; aperture vs spot lesson in b-pd-aperture-pearl |
| Oropharyngeal cancers (Figure 20.5, Gunn, Blanchard, Youssef, Bahig, Langendijk NTCP, PTCOG, other H&N sites) | b-pe-oroph, b-pe-oroph-pearl, b-pe-dutch |
| Craniopharyngioma (Figure 20.6, Indelicato, Beddok replanning, Merchant, Gross, IQ study, brainstem toxicity, lymphopenia, EPTN constraints) | b-pe-paeds; replanning lesson in b-pp-robust-trap; brainstem in b-pp-brainstem-trap; lymphopenia in b-pe-adultcns |
| Craniospinal axis irradiation (Figure 20.7, Eaton, Barney, Vázquez, leptomeningeal trial) | b-pe-paeds, b-pe-adultcns. Barney and Vázquez organ-dose numbers left out (single series) |
| Lymphomas (Figure 20.8, Pinnix, ILROG, PTCOG, Patel review, second cancers) | b-pe-lymphoma |
| Lung cancers (RTOG 0617 heart, Wang MHD, Loma Linda, randomised trial, RTOG 1308, PTCOG) | b-pe-lung, b-pe-trials-table |
| Mesothelioma line (mis-edited in the 8e text, which runs into oesophagus) | left out: the sentence is garbled in the book; no reliable teaching point |
| Eye malignancies | b-pe-adultcns (cross-reference to uveal melanoma note); ASTRO table |
| Pancreatic cancers (Figure 20.10, Hong MGH, Nichols UF, reviews) | b-pe-oeso (pancreas sentence); carbon pancreas in b-pd-carbon-evidence |
| Oesophageal cancers (Zhou meta-analysis, phase IIB, NRG GI006) | b-pe-oeso, b-pe-trials-table |
| Breast cancer (Figure 20.12, MacDonald, Bradley, Jimenez, other indications, PTCOG, Holt, RADCOMP) | b-pe-breast |
| Prostate cancer (ProtecT, rectal dose, Loma Linda, PTCOG, Table 20.1, QoL comparison, second cancers, PARTIQoL, COMPPARE) | b-pe-prostate, b-pe-trials-table. Table 20.1 (12 heterogeneous series) left out: message carried in text |
| Comparative effectiveness (trial barriers, facility numbers, children) | b-pe-evidence, b-pe-cost |
| Comparative cost-effectiveness | b-pe-cost |
| Challenges (technology, evidence, cost, critical mass) | b-pd-arc (technical), b-pe-evidence, b-pe-cost |
| Emerging technologies: FLASH, proton arc therapy | b-pd-flash, b-pd-arc |
| Conclusions | b-pp-redistribute |

Newer than the 8e text and added: MD Anderson-led phase III IMPT vs IMRT oropharynx trial (Lancet, 2025); PARTIQoL results (ASTRO 2024); NRG BN001 proton cohort result (2025); RTOG 1308 accrual completion (Sept 2023, results pending); ASTRO model policy groups; Dutch model-based selection thresholds; Japan's 2020 approval of accelerator BNCT for head and neck cancer; TMC ACTREC proton centre (August 2023); Yock 2016 medulloblastoma; Yang 2022 leptomeningeal trial named; NCI workshop brainstem goals.

## Media per section

1 picture placed.
- `h-pp-why`: none; the beams table carries it. Wanted later: a drawn integral-dose comparison (photon vs proton craniospinal dose wash).
- `h-pp-bragg`: b-pp-sobp-image (SOBP built from pristine peaks vs x-ray curve).
- `h-pp-rbe`: none placed. Wanted later: a CC BY LET map overlaid on a posterior fossa proton plan.
- `h-pp-range`: none placed. Wanted later: a CC BY robustness DVH band figure.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| proton-sobp-buildup | https://pmc-oa-opendata.s3.amazonaws.com/PMC12985106.1/cancers-18-00885-g001.jpg | Pristine Bragg peaks summed into a spread-out Bragg peak, compared with an x-ray depth-dose curve (Figure 1) | Diagram: Cancers (Basel) 2026;18(5):885, CC BY 4.0, via PMC | 29cd8bc61eab076e1c960379196438007ce668972bb0712d10687b2713fa1980 |

Note: the figure's legend says "kVp X-Ray"; the curve shape (surface maximum, slow fall) is what matters, and the caption calls it an x-ray beam. A reviewer may prefer a megavoltage comparison if one is found.

## Verify

1. 230 MeV proton range about 30 cm (about 32 cm in water by NIST PSTAR); speed about 60% of c (chapter).
2. LET ranges: protons 2-10, helium 4-40, carbon >100 keV/µm (chapter); "highest LET just beyond the peak" (chapter).
3. RBE 1.1 and models 1.3 to over 2 in the peak (chapter: 1.3-2.2 depending on model); biological range extension 1-2 mm (Paganetti/TG-256 general knowledge).
4. AAPM TG-256 (2019) wording: keep 1.1, consider variable RBE at the distal edge near critical organs.
5. NCI workshop (Haas-Kogan, IJROBP 2018): 671 children, symptomatic brainstem toxicity 2.38%; one centre 12.7% to 0%; centre goals D50% < 52.4 Gy(RBE), 0.1 cm³ max < 56.6-58 Gy(RBE) (as tabulated in PMC9238130 from the workshop paper). "Three or more beams" is general advice; confirm wording against the paper.
6. IPI trial (Eichkorn, Radiother Oncol 2022): carbon worse; LEM I α/β 2 Gy overestimates RBE (chapter and reference title).
7. OER at very high LET: chapter says LET above 200-300 keV/µm reduces OER; the note says "100 to 200 and above". Check against Hall & Giaccia.
8. Range margins: MGH 3.5% + 1 mm; others 3.5% + 3 mm (Paganetti 2012 table). Robust scenario example ±3.5% and 3 mm (chapter).
9. Second cancers: Chung 2013 (Harvard cyclotron vs SEER, roughly half), Xiang 2020 NCDB (chapter: 3-fold overall, 5-fold prostate). No numbers given in the note.
10. Proton integral dose "half or less" of photons (chapter: ≤50%).
11. Dates: Apollo first patient 2 Jan 2019 (ITN Online); ACTREC first patients 15 Aug 2023, three IBA gantries (ACTREC news).
12. 8e text predates ICRU-language change from "CGE" to "Gy(RBE)" in some figures (book still uses CGE in places); note uses Gy(RBE) throughout per ICRU 78/93.

## Reviewer check (22 Dec 2026, a different agent; chapter 20 read once from Drive)

- Coverage map checked against the chapter's sub-headings: complete; no gaps found. 7-word overlap scan of all three notes against the chapter text: no copied sentences (only reference titles such as "Prescribing, recording and reporting proton beam therapy"; one phrase in b-pd-arc reworded).
- Verify 7 (OER): fixed. Hall & Giaccia: OER starts to fall above about 60 keV/µm and approaches 1 at about 200 keV/µm; the 8e chapter says LET above 200-300 keV/µm reduces OER. b-pp-oer now gives both, named.
- Verify 5 (NCI workshop numbers), 8 (margins), 3-4 (RBE, TG-256): consistent with the sources cited; not re-fetched.
- Picture proton-sobp-buildup: downloaded, sha256 matches, 748 x 466; alt and caption match what is drawn.

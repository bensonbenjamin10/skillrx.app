# Media plan: brachyphys-sources-dosimetry (topic 1 of 3, chapter 21 Physics and Radiobiology of Brachytherapy, Perez & Brady 8e)

## Coverage map (chapter 21 sub-headings -> topic and section)

Chapter read once from the licensed Drive copy (ch021, PDF pages 1528-1653) on 22 Dec 2026; copy deleted after reading.

| Chapter sub-heading | Where it is taught |
|---|---|
| Basic terminology (interstitial, intracavitary, transluminal, surface; afterloading; ICRU 38 dose rates; ULDR) | brachyphys-sources-dosimetry `h-bps-terms` |
| Properties of brachytherapy sources and radionuclides (Table 21.1) | brachyphys-sources-dosimetry `h-bps-sources` (own table; values aligned with ph-bt-sources) |
| Photon spectrum and dosimetric characteristics (inverse square, four factors, energy and medium dependence, HVL) | brachyphys-sources-dosimetry `h-bps-falloff` |
| Intracavitary sources for LDR gynaecological brachytherapy: radium-226, caesium-137 | `h-bps-sources` (b-bps-radium) |
| Experimental intracavitary radionuclides (Cf-252, Yb-169, Am-241) | Cf-252 in brachyphys-radiobiology-protection `b-brb-rbe`; Yb-169 in `b-bps-medium`; Am-241 left out: never commercial |
| Sources for LDR temporary interstitial (radium and caesium needles, Ir-192 ribbons and wires, low-energy temporary seeds) | `b-bps-radium`, `b-bps-hdr-why`; eye plaque seeds left out here (taught in eyert-uveal-melanoma) |
| Sources for permanent interstitial; mathematics of radioactive decay (Table 21.2) | decay arithmetic cross-referred to ph-bt-sources; mean life used in brachyphys-implant-systems `b-bis-perm` |
| ULDR low-energy permanent sources (I-125, Pd-103, Cs-131; source registry) | `b-bps-lowenergy`, `b-bps-tg43` (registry) |
| Sources for HDR (specific activity, Table 21.3; Co-60 vs Ir-192) | `b-bps-hdr-why`, India block `b-bps-india-co` |
| Electronic brachytherapy sources | `b-bps-ebt` |
| Source strength specification: quantities and units, air kerma strength, activity, kerma and CPE, exposure-rate constant | `b-bps-strength` (CPE and exposure-rate constant left out: physics-exam depth, in ph-bt-sources) |
| Integrated reference air kerma (TRAK) | `b-bps-trak`; physical meaning in brachyphys-implant-systems `b-bis-trak` |
| Classic dose calculation: isotropic point source, anisotropy factor, Sievert integral | `b-bps-tg43`, `b-bps-isl-trap` (point vs line source error); Sievert integral maths left out: superseded by TG-43 |
| Source-specific characterisation; experimental dosimetry (TLD, diodes, film); Monte Carlo | one sentence in `b-bps-tg43` (TLD and Monte Carlo inputs). The experimental-dosimetry subsection was read at its start and end only (detector details); left out as physicist-level |
| AAPM TG-43 formalism (2D, 1D), Tables 21.4-21.6 | `b-bps-tg43`, `b-bps-tg43-table`, `b-bps-era` |
| Advanced model-based dose calculation; available MBDCAs; commissioning (TG-186, WGDCAB 372) | `b-bps-tg43-limits`, `b-bps-mbdca`, `b-bps-mbdca-trap` |
| Interstitial and intracavitary systems; dose specification | brachyphys-implant-systems (all sections) |
| Radiobiology of brachytherapy | brachyphys-radiobiology-protection |
| Conclusions (QA, licensing referred elsewhere) | radiation protection added from guidelines in brachyphys-radiobiology-protection `h-brb-protect`; QA in ph-hdr-safety |

## Media per section

No pictures placed. The chapter is physics and calculation; no CC BY figure was searched within this run.

- `h-bps-terms`: none. Wanted later: own diagram of interstitial, intracavitary, intraluminal and surface geometries.
- `h-bps-sources`: none. Wanted later: own schematic of an HDR stepping source and an I-125 seed (or reuse the Co-60 isodose picture already imported for ph-bt-sources, same title and credit).
- `h-bps-falloff`: none. Wanted later: own plot of relative dose versus distance for Ir-192 and I-125 against 1/r².
- `h-bps-tg43`: none. Wanted later: own polar-coordinate sketch of r, θ, and the line source for TG-43.

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e, chapter 21, read in full except the middle of "Experimental Dosimetry Approaches". Own words, own tables; no table copied (our source table mixes Khan HVLs and nuclear-data half-lives, not Table 21.1).
- Cross-refers to ph-bt-sources, ph-tg43 (named via ph-bt-sources), ph-hdr-safety, iort-technique-tolerance, and the two sibling notes. Values (Co-60 5.27 y, Ir-192 73.8 d, HVLs) kept equal to ph-bt-sources.
- Book vs newer source: the book's Table 21.1 lead HVLs (for example Ir-192 6 mm, Cs-137 6.5 mm in the prose) differ from Khan's narrow-beam values (2.5 mm, 5.5 mm) used across our physics notes; we use Khan for consistency and note it here.

## Verify

1. ICRU 38 bands: LDR 0.4-2 Gy/h, MDR 2-12, HDR over 12 Gy/h (0.2 Gy/min); ULDR about 0.01-0.3 Gy/h (chapter).
2. Cs-137 tubes off the US market after 2014 (chapter, NNSA source-removal effort).
3. HDR source dimensions "under 1 mm across, a few mm long"; Co-60 HVL about four times Ir-192 (11 vs 2.5 mm).
4. I-125 introduced by Lawrence (1960s), clinical work by Hilaris at MSKCC; Pd-103 from 1987; Cs-131 commercial 2006 (chapter).
5. I-125 dose-rate constant revised downward "by nearly 50%" between 1975 and 1999 (chapter wording).
6. Inverse square: within 5% from 1 to 5 cm for sources above about 200 keV; point vs line source error at least 10% under one active length, under 5% beyond 1.5 active lengths (chapter).
7. I-125 seed in fat gives about half the dose at 1 cm compared with water (chapter).
8. Λ values: HDR Ir-192 about 1.11 (1.100 to 1.117 by model); I-125 about 0.94-0.97; Pd-103 Model 200 about 0.686 (TG-43U1).
9. g(r) at 5 cm: I-125 about 0.36; Pd-103 about 0.09 (TG-43U1S2 values in chapter Table 21.5); Ir-192 near 1.
10. 160 Gy pre-TG-43 = 145 Gy TG-43 for I-125; ABS keeps Pd-103 at 125 Gy (was 115 Gy before 2000).
11. TG-43 errors: breast skin/rib 4-8%; shielded vaginal applicators 8-25% lower bladder/rectal dose; prostate D90 about 9% (Carrier); calcifications up to 35%; breast seeds 4-50% (chapter).
12. TG-186 (Beaulieu 2012): dose to medium in medium; WGDCAB Report 372 (2023) commissioning test cases.
13. India block: Co-60 and Ir-192 HDR cervix plans equivalent at prescription level; no Indian trial number given.

## Reviewer check (independent reviewer, 22 Dec 2026)

Chapter 21 re-read once from the licensed Drive copy (copy deleted after reading); coverage map checked against the chapter sub-headings: complete for resident level (initial permanent-implant dose rates of Table 21.2 added in brachyphys-radiobiology-protection `b-brb-teff`).

- Confirmed against the chapter: ICRU 38 bands and ULDR (1); Cs-137 off the US market after 2014 (2); HDR source no larger than 1 mm by 4 mm (3); Lawrence/Hilaris, Pd-103 1987, Cs-131 2006 (4); inverse square and line-source errors (6); I-125 in fat about half (7); Λ and g(r) values from Tables 21.4-21.5 (8, 9: Pd-103 g(5 cm) 0.09, I-125 0.36); 160 → 145 Gy and Pd-103 125 Gy (10); TG-43 heterogeneity figures (11); TG-186 and WGDCAB Report 372 (12).
- Changed: item 5, the chapter's "nearly 50%" downward revision of the I-125 dose-rate constant is not borne out by its own Table 21.4 (1.035 → 0.88 → 0.965); the number was removed and the sentence now says the constant and standard were revised several times.
- Changed: item 11, the chapter says TG-43 "underestimated" D90 by 9% (Carrier); the Carrier work is usually read as TG-43 overestimating dose in prostate tissue. The direction is now left out ("differed by about 9%").
- Changed: TG-43 history now names the 2007 supplement (AAPM) and the 2017 supplement (joint AAPM and GEC-ESTRO), not "supplements written jointly with ESTRO".
- Originality: the opening sentence and the 0.5-to-5 cm inverse-square sentence were close paraphrases of the chapter; both rewritten.
- Cross-note consistency: half-lives, HVLs, 370 GBq HDR Ir-192 (40,000 U × 1.11 ≈ 440 Gy/h at 1 cm) and 37 GBq PDR agree with ph-bt-sources and ph-hdr-safety.

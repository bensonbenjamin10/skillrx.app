# Media plan: immob-setup-margins-igrt (topic 2 of 3, chapter 7, Perez & Brady 8e)

Coverage map: see immob-devices-by-site.media.md (whole chapter). This topic teaches what the chapter defers to "elsewhere in this textbook": error statistics, margin recipes, IGRT modalities and correction protocols, from the named guidelines and papers.

## Media per section

- `h-sm-err`: none. Wanted later: our own drawing of a dose distribution shifted (systematic) versus blurred (random) relative to a CTV.
- `h-sm-recipe`: active lesson b-sm-lesson (Σ and σ from a shift log, van Herk margin, NAL). No picture.
- `h-sm-igrt`: none placed. Wanted later: a CC BY kV CBCT prostate match with gold markers.
- `h-sm-protocol`: none; the algorithm carries it.

## Drafting notes (builder, 22 Dec 2026)

Overlap: imrt-volumes-reporting (ch 10, another builder, in progress) teaches the ICRU volumes, Σ/σ, van Herk/Stroom/McKenzie and a prostate margin lesson. Here the ICRU table is a cross-reference (b-sm-volumes) and the lesson is different (raw shifts to Σ and σ, then NAL). The recipes table and b-sm-vanherk remain because the task asked for the margin recipes; a consistency pass may trim one side.

## Reviewer pass (22 Dec 2026, a different agent from the builder)

- van Herk agreement with imrt-volumes-reporting (b-iv-sigma, b-iv-vanherk, b-iv-lesson, q-iv-vanherk): both notes give 2.5 Σ + 0.7 σ with the same promise (90% of patients, minimum CTV dose at least 95%), the same Σ and σ definitions, quadrature addition, Stroom 2 Σ + 0.7 σ and McKenzie 1.3 Σ ± 0.5 σ. No contradiction. That note's lesson arithmetic also checks (√14.25 = 3.8, √8.5 = 2.9, 11.5 mm; √5 = 2.2, √3.25 = 1.8, about 7 mm); it was not edited.
- Duplication trimmed here only: b-sm-calc cut to a one-line recap pointing to the ICRU note; b-sm-vanherk now teaches only where the two terms come from, with the formula comparison referred to the ICRU note; Stroom and McKenzie rows removed from b-sm-recipes; card c-sm-stroom removed; summary points p-sm-1 and p-sm-4 shortened; the duplicate alias "PTV margin recipe" (also on imrt-volumes-reporting) replaced by "Offline set-up correction". What stays is what the ICRU note lacks: raw shifts to Σ and σ, the derivation of the terms, breathing as random error, offline protocols (SAL, NAL, eNAL), IGRT modalities and QA.

## Verify

1. van Herk 2000 (IJROBP 47:1121): 2.5 Σ + 0.7 σ; 90% of patients, minimum CTV dose 95%; exact form 1.64(√(σ² + σp²) − σp), σp about 3.2 mm in the paper's lung-tissue example. **Reviewer 22 Dec: unchecked** (no web search). The builder's phrase "lung-tissue example" is doubtful: the reviewer recalls σp 3.2 mm as the soft-tissue value, with a wider penumbra in lung; the note gives no σp number, so nothing in the note depends on it.
2. Stroom 1999 (IJROBP 43:905): 2 Σ + 0.7 σ, 99% of CTV at 95% on average. **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source).
3. McKenzie 2002 PRV: 1.3 Σ ± 0.5 σ. **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source). **Web check 22 Dec:** checked. McKenzie, van Herk, Mijnheer, Radiother Oncol 2002;62:299-307 (abstract): 1.3Σ for systematic error; random blurring moves isodoses about 0.5σ, adding or subtracting depending on the tolerance dose; 1.3Σ + 0.5σ for serial or small parallel organs when the dose pattern is not known. The note agrees; no change.
4. Sine-wave SD about 0.35 × peak-to-peak (A/(2√2)): calculated. **Reviewer 22 Dec: recalculated: RMS of a sine of amplitude A/2 is (A/2)/√2 = 0.354 A. Correct.**
5. NAL (de Boer and Heijmen 2001, IJROBP 50:1350): N = 3 typical; residual Σ about σ/√N. eNAL 2007 (IJROBP 67:1586). SAL: Bel 1993 (Radiother Oncol 28:153?), check citation. **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source).
6. TG-142 daily imaging-treatment coordinate coincidence 2 mm (non-SRS) and 1 mm (SRS/SBRT). **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source).
7. TG-180 "about 5%" threshold for accounting imaging dose: from memory of Ding et al. Med Phys 2018. **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source). **Web check 22 Dec:** checked. Ding GX et al., Med Phys 2018;45(5):e84-e99 (abstract): imaging dose should be considered in planning when it exceeds 5% of the therapeutic target dose; kV procedures usually fall below this. The note agrees; no change.
8. de Crevoisier 2005 (IJROBP 62:965) on rectal distension at planning: cited as a reference only. **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source).
9. RCR/SCoR/IPEM "On target 2" (2021): wording that departments derive and audit site-specific margins from own data. **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source).
10. IAEA Human Health Reports No. 16 (2019) title and staged-implementation content. **Reviewer 22 Dec: unchecked** (web search unavailable in the review; not checked against the primary source).
11. India block: "well over 60 patients a day" per linac is illustrative, not a sourced figure. **Reviewer 22 Dec: still unsourced, illustrative only**; worded as an example, left as is.
12. Lesson arithmetic: means 2, −1, 3, −1; M 0.75; Σ 2.06 (sample SD); patient SDs 0.82, 0.82, 0.82, 1.83; σ 1.15; margin 5.15 + 0.81 ≈ 6 mm; NAL residual 1.15/√3 = 0.66 mm; 2.5 × 0.66 + 0.81 ≈ 2.5 mm: calculated. **Reviewer 22 Dec: recalculated, all correct** (patient SDs are sample SDs: √(2/3) = 0.82, √(10/3) = 1.83; Σ = √(12.75/3) = 2.06; σ = √(5.33/4) = 1.15; margin 5.15 + 0.81 = 5.96 ≈ 6 mm; NAL residual 0.67 mm, 1.67 + 0.81 = 2.48 ≈ 2.5 mm; the "drops the minus signs" distractor gives M = 1.875 ≈ 1.9). One fix: the plain average of the patient SDs is 1.07 mm, not 1.05 mm; corrected in st-sm-smallsigma.

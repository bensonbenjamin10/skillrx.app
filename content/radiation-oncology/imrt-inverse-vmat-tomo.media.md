# Media plan: imrt-inverse-vmat-tomo (topic 2 of 3, chapter 10 Conformal and Intensity-Modulated Radiation Therapy Physics, Perez & Brady 8e, PDF pages 940-1013)

The chapter-wide coverage map is in imrt-volumes-reporting.media.md.

## Media per section

- `h-ip-sim`: none placed. Wanted later: a CC BY figure of one lung tumour on lung and mediastinal windows (search "lung window GTV delineation" next run).
- `h-ip-inverse`: none. Wanted later: a drawn flow of objectives, beamlets, fluence map, leaf sequencing and final dose.
- `h-ip-delivery`: none placed. Wanted later: a CC BY axial comparison of 3DCRT, IMRT, VMAT and tomotherapy dose distributions for one head and neck case (searches found only niche lattice and scalp studies).
- `h-ip-clinical`: none; the evidence table carries it.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e ch 10 (read once); VMAT, tomotherapy, delivery modes, dose algorithms and trial evidence added from the named primary sources because the 8e chapter covers them briefly.

## Verify

1. Hall and Wuu (IJROBP 2003): second cancer estimate about 1% to 1.75% at 10 years.
2. Tomotherapy: 64-leaf binary MLC, jaw widths 1.0/2.5/5.0 cm, pitch under about 0.5 (thread effect), MVCT about 3.5 MV (TG-148).
3. VMAT delivery 1 to 3 minutes per arc; fewer MU than fixed-field IMRT (Otto 2008).
4. 4π: 14 to 22 beams (chapter, Dong).
5. Dose grid 2 to 3 mm IMRT, 1 to 2 mm SRS: common practice, not a single guideline number.
6. PARSPORT 38% vs 74%; RTOG 0617 secondary grade ≥3 pneumonitis 3.5% vs 7.9% (Chun 2017); Pignol 2008 moist desquamation; Zelefsky 2002 rectal toxicity; RTOG 0529 (Kachnic 2013); PARCER and Gupta 2012 as stated in the cervix and head and neck notes.
7. Lung window width 1600, level −600 (commonly used values).
8. q-ip-calc reference: Knöös 2006 algorithm classes; RTOG 0915 heterogeneity requirement.
9. q-ip-offaxis: Roper 2015 single-isocentre rotation paper (reference wording to confirm).

## Review (independent reviewer, 22 Dec 2026)

Web search was not available in this pass (search budget used up); nothing below was checked on the web. Items are **unchecked** unless the licensed chapter confirms them.

1. Hall and Wuu 2003, 1% to 1.75% at 10 years: **unchecked** (not in the chapter; agrees with the reviewer's recall). **Web check 22 Dec:** checked; **corrected**. Hall EJ, Wuu CS, IJROBP 2003;56(1):83-88 (abstract): IMRT may almost double second malignancies, about 1% to 1.75% in 10-year survivors, compared with conventional radiotherapy, not with 3D-CRT. b-ip-static and c-ip-hall now say "conventional radiotherapy".
2. Tomotherapy (64-leaf binary MLC, jaws 1.0/2.5/5.0 cm, pitch under about 0.5 for the thread effect, MVCT about 3.5 MV, TG-148): **unchecked** (the chapter does not give these parameters). **Web check 22 Dec:** checked; **pitch softened**. 64-leaf binary MLC, 1, 2.5 and 5 cm jaw widths, 3.5 MV MVCT (treatment 6 MV): confirmed in a tomotherapy commissioning and QA paper (PMC2807140). Pitch: Kissick et al., Med Phys 2005;32:1414-1423 (abstract) finds ripple minima near 0.86/n; no "below 0.5" rule was found, so b-ip-tomo, p-ip-6, q-ip-tomo whyRight and c-ip-pitch now say a low pitch, ideally near 0.86/n (0.43, 0.287). TG-148 citation details still unchecked.
3. VMAT 1 to 3 min per arc, fewer MU (Otto 2008): unchecked.
4. 4π 14 to 22 beams: confirmed in the chapter (Dong, IJROBP 2013;85:1360).
5. Dose grid: the chapter gives 5 mm for about 2%/2 mm in 3D plans (Drzymala) and finer grids in steep gradients; the 2 to 3 mm and 1 to 2 mm values remain common practice, unchecked.
6. PARSPORT 38% vs 74%, RTOG 0617 secondary 3.5% vs 7.9%, Pignol, Zelefsky, RTOG 0529, PARCER, Gupta 2012: unchecked in this pass.
7. Lung window 1600/−600: unchecked (the chapter confirms lung window over soft tissue window for a nodule).
8. Knöös 2006, RTOG 0915 heterogeneity: unchecked.
9. Roper 2015 wording: unchecked. Arithmetic checked: 1° at 50 mm = 0.87 mm, at 60 mm = 1.05 mm (correct).
Also confirmed in the chapter: CT slice 2 to 5 mm, 1 mm for optic structures and markers; Compton and electron density, 10% density error minor; KBP (RapidPlan) and MCO as described; TG-263 and TG-132. No errors found in this topic; no changes made.

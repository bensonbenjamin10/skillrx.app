# Media plan: imrt-volumes-reporting (topic 1 of 3, chapter 10 Conformal and Intensity-Modulated Radiation Therapy Physics, Perez & Brady 8e, PDF pages 940-1013)

## Coverage map (whole chapter, every sub-heading)

| Chapter sub-heading | Where it is taught |
| --- | --- |
| Opening (3DCRT, IMRT, IGRT as an evolution; forward vs inverse) | imrt-inverse-vmat-tomo b-ip-forward, b-ip-inverse, b-ip-why-imrt |
| Historical development of conformal RT and 3D planning systems (Table 10.1 NCI contracts) | Left out: history (names of groups and contracts); the tools it produced (BEV, DRR, DVH, TCP/NTCP) are taught where used |
| Volume specification for conformal RT (ICRU 29, 50, 62; Table 10.2) | imrt-volumes-reporting `h-iv-volumes` (b-iv-why, b-iv-gtv-ctv, b-iv-ptv, b-iv-itv-prv, own table b-iv-icru-table) |
| Conformal RT planning process (Table 10.3) | imrt-inverse-vmat-tomo b-ip-chain (own list) |
| Patient treatment position, immobilisation and planning imaging (CT sim, slice thickness, PET-CT and MR sim) | imrt-inverse-vmat-tomo b-ip-ct, b-ip-fusion |
| Delineation of tumour/target volumes and OARs (consensus atlases, TG-263, CT window, 4D CT, motion management survey, TG-132, CTV atlases) | imrt-inverse-vmat-tomo b-ip-contour, b-ip-window-pearl; imrt-volumes-reporting b-iv-4dct |
| PTV margin (van Herk recipe, anisotropic margins, portal margins, coplanar fill-in, PTV-OAR overlap, NRG-BR001, PTV outside skin, margin reduction with IGRT) | imrt-volumes-reporting `h-iv-margins` (b-iv-errors, b-iv-sigma, b-iv-vanherk, b-iv-lesson, b-iv-aniso, b-iv-skin) and b-iv-crop-trap |
| Dose prescription (centre of PTV vs D95%) | imrt-volumes-reporting b-iv-presc-trap, table r-iv-m-d95 |
| Conformal planning; forward planning (BEV, DRR, non-coplanar collisions) | imrt-inverse-vmat-tomo b-ip-forward |
| Inverse planning (objective function, beamlets, leaf sequencing) | imrt-inverse-vmat-tomo b-ip-inverse, b-ip-objectives |
| Non-coplanar multibeam (4π) | imrt-inverse-vmat-tomo b-ip-4pi |
| Multilesion, single isocentre | imrt-inverse-vmat-tomo b-ip-4pi, q-ip-offaxis |
| Dose distribution calculation (coordinate system, grid spacing, CT number to electron density, superposition-convolution, Frank heterogeneity transition) | imrt-inverse-vmat-tomo b-ip-ct, b-ip-calc. Left out: patient coordinate axes convention (no clinical decision) |
| Plan evaluation and improvement (+7/−5%, MCO and Pareto, KBP, room's eye view, skin view) | imrt-volumes-reporting b-iv-refpoint, b-iv-review; imrt-inverse-vmat-tomo b-ip-mco |
| Plan implementation and treatment verification (R&V, imaging the patient not the beam, ODI, therapist new-start check) | imrt-psqa-adaptive b-qa-review, b-qa-rv, b-qa-verify |
| Dose reporting (ICRU reference point, ICRU 83 D98/D50/D2, Dmax for serial organs, ASTRO documentation, Das compliance survey) | imrt-volumes-reporting `h-iv-report` (b-iv-refpoint, b-iv-83, b-iv-levels, b-iv-presc-trap) |
| Dose-volume histograms (dDVH, cDVH, dose statistics, automated DVH evaluation) | imrt-volumes-reporting b-iv-dvh, b-iv-review |
| Biologic models: TCP, NTCP (Lyman, Kutcher-Burman, critical element and critical volume), EUD | imrt-volumes-reporting b-iv-tcp, b-iv-ntcp, b-iv-cross-pearl; detail in tol-dvh-ntcp. Left out: critical element/critical volume formulas (named only in Verify) |
| Precision medicine models (radiomics, radiogenomics) | Left out here: taught in the precis- notes (Perez ch. on precision RT) |
| AI in planning, delivery and verification (auto-contouring, AI commissioning and monitoring) | imrt-inverse-vmat-tomo b-ip-contour, b-ip-mco; imrt-psqa-adaptive b-qa-img; detail in ai-contouring-planning |
| Management of conformal RT data (IHE-RO, EMR-EHR hybrid charts) | imrt-psqa-adaptive b-qa-verify (hybrid records); vendor product names left out |
| QA for conformal RT (prescriptive vs process-based, TG-100, Noel/Acharya ART, Table 10.4 guiding principles) | imrt-psqa-adaptive b-qa-shift, b-qa-art-qa; TG-100 and peer review detail in qa-tg142-fmea-checks and qa-culture-incident-learning. Table 10.4 not reproduced (own short summary only) |
| QA for the treatment planning system (MPPG 5, bug-free, PSQA for online ART) | imrt-psqa-adaptive b-qa-tps, b-qa-art-qa |
| QA for patient positioning, immobilisation and imaging (TG-284, extended FOV, MR distortion, PET-CT alignment, fusion QA, CT-ED) | imrt-psqa-adaptive b-qa-img |
| QA for volume delineation (weakest link, TG-263, density overrides for contrast and prostheses, peer review, auto contour check) | imrt-inverse-vmat-tomo b-ip-contour, b-ip-ct, q-ip-density |
| QA for designing beams (collision, 4π) | imrt-inverse-vmat-tomo b-ip-forward, b-ip-4pi |
| QA for treatment plan review (RO-ILS one-third, QMP check, TG-275, MPPG 11.a, normalisation point, TG-114, IMRT extras, automated plan checks) | imrt-psqa-adaptive b-qa-review |
| QA through the planning conference | imrt-psqa-adaptive b-qa-review (cross-ref to peer review in qa-tg142-fmea-checks) |
| QA in plan implementation and verification (verification simulation, P&Ps for imaging and moves, R&V false security, in vivo, EPID, transmission detectors, log files) | imrt-psqa-adaptive b-qa-rv, b-qa-verify, b-qa-limits |
| Roles and responsibilities of a QMP (AAPM Report 113) | imrt-psqa-adaptive b-qa-verify (one sentence); Report 113 trial duties left out |
| Summary (RTOG dose escalation, who benefits) | imrt-inverse-vmat-tomo b-ip-why-imrt, b-ip-evidence |
| References | Left out |

Added beyond the chapter (task focus; the 8e chapter says little on these): ICRU 83 RVR, HI and reporting levels, conformity and gradient indices, Stroom and McKenzie recipes, Σ/σ calculation (topic 1); VMAT, helical tomotherapy, step-and-shoot vs sliding window, DAO, dose algorithms in lung, IMRT trial evidence (topic 2); gamma index, TG-218, TG-119, IROC phantoms, Nelms, adaptive RT types, workflow and evidence (topic 3).

## Media per section

- `h-iv-volumes`: none placed. Wanted later: a drawn nested-volumes diagram (GTV, CTV, ITV, PTV, PRV, treated and irradiated volume); to draw ourselves (the book's Fig 10.3 is not to be reproduced).
- `h-iv-margins`: none. The active lesson carries it. Wanted later: a drawn diagram contrasting a systematic shift with random blurring of a dose profile.
- `h-iv-report`: none; tables carry it. Wanted later: a drawn cumulative DVH marking D98, D50 and D2.
- `h-iv-evaluate`: none placed; tol-dvh-ntcp already has a CC BY DVH picture. Wanted later: two crossing OAR DVHs (to draw).

Picture search: one Europe PMC search on gamma QA (results were niche detector studies); no picture placed in this chapter within the 20-minute cap.

## Drafting notes (builder, 22 Dec 2026)

- Source: licensed Perez 8e ch 10 read once from Drive (body; references skipped); Drive copy deleted from /tmp/claude-tool-results. Own words, own tables and layouts; Tables 10.2 to 10.4 not reproduced.
- Topic count: chapter about 30k tokens of body text, so 3 topics. The one active lesson for the chapter is here (margin recipe).

## Verify

1. van Herk 2.5Σ + 0.7σ aim (90% of patients, CTV minimum dose 95%) and Stroom 2Σ + 0.7σ (99% of CTV at 95%); McKenzie PRV 1.3Σ ± 0.5σ.
2. ICRU 50 hot spot 15 mm; ICRU 29 hot spot 2 cm²; +7%/−5% homogeneity (all from the chapter).
3. ICRU 83: PTV not to be altered for overlap; RVR definition; three reporting levels; D2% near-max for serial OARs.
4. RTOG radiosurgery CI 1 to 2 per protocol (Shaw 1993); Paddick CI 2000 and GI 2006 definitions.
5. R50% tables by PTV size in RTOG 0813/0915.
6. AAPM TG-76 threshold of about 5 mm motion for active management.
7. PTV_eval crop 3 to 5 mm under skin (chapter); "5 mm cord PRV common" (chapter: 0.5 cm rind).
8. Lesson numbers are illustrative department data, not from a publication.
9. ASTRO IMRT documentation: Holmes T et al. IJROBP 2009;74:1311 (four summaries as described in the chapter).
10. India block: RCR On Target 2 (2021) title; AERB code number as used in qa-tg142-fmea-checks.

## Review (independent reviewer, 22 Dec 2026)

Web search was not available in this pass (the session's search budget was used up), so no item below was checked against a primary publication on the web. Items are marked **unchecked** unless the licensed chapter (read once from Drive; copy deleted) or arithmetic confirms them.

- Margin lesson recalculated. Bony match: Σ = √14.25 = 3.78 mm, σ = √8.5 = 2.92 mm, M = 9.44 + 2.04 = 11.5 mm (correct). Fixed: the step wrote "2.5 × 3.8 = 9.4" (now uses the unrounded totals); the "16 mm, linear sum" distractor was wrong arithmetic (a linear sum gives 2.5 × 6.5 + 0.7 × 4.0 = 19 mm; option now 19 mm, id op-m-19); fiducial match Σ 2.24, σ 1.80, M = 6.9 mm, a fall of about 40% (was "a third"); "3 mm" distractor replaced by 4 mm, which is what leaving out delineation Σ gives (id op-ig-4). Fallback rewritten to match.
- q-iv-vanherk distractor C explanation did not match its option (14 mm); now 2Σ + 2σ = 14. q-iv-hi option C changed to 0.86 (D98/D2), which the explanation can now name.
- Verify 1: van Herk 2.5Σ + 0.7σ: confirmed in the chapter (its ref 62, van Herk Semin Radiat Oncol 2004;14:52-64). Stroom 2Σ + 0.7σ and **McKenzie PRV 1.3Σ ± 0.5σ: unchecked** (not in the chapter; matches the reviewer's recall of McKenzie, Radiother Oncol 2002). Added that the sign of the random term depends on where the organ lies relative to the high dose, without stating which way. **Web check 22 Dec:** McKenzie now checked: Radiother Oncol 2002;62:299-307 (abstract) gives 1.3Σ for systematic error and about 0.5σ for random blurring that can add or subtract, with 1.3Σ + 0.5σ when the dose pattern is unknown. The note agrees; no change.
- Verify 2: ICRU 29 hot spot 2 cm² in a section, ICRU 50 15 mm minimum diameter, +7%/−5%: confirmed in the chapter. Added the ICRU 29 2 cm² rule to b-iv-ptv.
- Verify 3: ICRU 83 D98/D50/D2, D2% for serial organs, model and parameters to be stated: confirmed in the chapter. "PTV not altered for overlap", RVR definition and the three reporting levels: unchecked (the chapter says overlapping voxels should count in both structures, which agrees).
- Verify 4, 5 (RTOG CI 1 to 2, Paddick CI and GI, R50% tables in RTOG 0813/0915): unchecked.
- Verify 6: TG-76 about 5 mm: unchecked against TG-76 itself (the chapter gives motion "of the order of 5 mm" and cites TG-76 and the TG-324 survey: most centres passive ITV, under 15% gating).
- Verify 7: PTV_eval 3 to 5 mm below skin and the 0.5 cm cord rind: confirmed in the chapter.
- Verify 9: Holmes, IJROBP 2009;74(5):1311-1318, four summaries: confirmed in the chapter's reference list. Das 2017 (Pract Radiat Oncol 7:e145) is the ICRU 83 compliance survey. Al-Hallaq NRG-BR001, Pract Radiat Oncol 2016;6(6):e291-e298: confirmed in the chapter.
- Verify 10 (RCR On Target 2 title; AERB code): unchecked.
- Coverage map checked against the chapter: complete. The "plan implementation" row now true (ODI depth check, therapist new-start check and verification set-up added to imrt-psqa-adaptive b-qa-review and b-qa-rv). Originality: no copied sentences, tables or captions found; tables are our own.

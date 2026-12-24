# Media plan: cx-brachytherapy (topic 3 of 4, chapter 900 Uterine Cervix, Perez & Brady 8e, provisional)

One line per level-1 section. 1 picture placed. This topic holds the chapter's one active lesson (`b-cx-bt-lesson`, planning the first image-guided HDR fraction: applicator, workflow, volumes, bladder over limit, EQD2 sum; 5 steps, 7 minutes).

- `h-cx-bt-why`: none placed. Wanted later: an own schematic of a tandem and ovoids on AP and lateral films with point A, point B and the ICRU 38 bladder and rectal points.
- `h-cx-bt-applicators`: one picture. `b-cx-template-image`, after `b-cx-insertion`: four-panel workflow of template-guided interstitial brachytherapy for residual parametrial disease (MRI, planned needle paths, needles in place, post-implant isodose and DVH).
- `h-cx-igabt`: none placed. Wanted later: MRI with applicator and CTV-HR, CTV-IR contours (GEC-ESTRO style); no CC BY figure found in the cap.
- `h-cx-igabt-evidence`: none placed. A STIC or EMBRACE dose-response curve redrawn as our own chart is a later candidate.
- `h-cx-eqd2`: the active lesson is the media here; the EQD2 table carries the arithmetic.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| cx-igabt-template-workflow | https://pmc-oa-opendata.s3.amazonaws.com/PMC13465610.1/cancers-18-02399-g004.jpg | Template-guided image-guided adaptive brachytherapy workflow for residual parametrial disease (Figure 4) | Figure: Cancers (Basel) 2026;18(15):2399, CC BY 4.0, via PMC | ce242458602f229b34566933eede673882bc6d52e547d394a8a8ad367b5b75ec |

## Drafting notes (builder, 19 Dec 2026)

- Source: Perez & Brady 8e, chapter 900 (provisional). Own words. All EQD2 numbers are computed with the LQ formula shown in the note (α/β 10 tumour, 3 organs); the lesson's arithmetic was checked by hand.
- Coverage checked: rationale, Manchester points, ICRU 38 points and dose rates, applicators, insertion, Ir-192 and Co-60, GEC-ESTRO volumes, ICRU 89 reporting, EMBRACE II aims and limits, EMBRACE I results, CT pitfall, EQD2 and HDR schedules, Indian practice.

## Verify

1. EMBRACE II aims and limits as tabulated (CTV-HR D90 90 to 95, at least 85; D98 CTV-HR over 75, GTV-res over 95, CTV-IR over 60; point A over 65; bladder 80/90, rectum 65/75, sigmoid and bowel 70/75, recto-vaginal point 65/75).
2. CTV-IR margin "up to 5 mm" in EMBRACE II.
3. EMBRACE I (Pötter, Lancet Oncol 2021): 1,341 patients, 24 centres (check), 5-year local control 92%, OS 74%.
4. ICRU 38 rectal point definition (5 mm behind posterior vaginal wall at the level of the ovoids / lower end of the tandem).
5. Co-60 half-life 5.27 years; Ir-192 73.8 days; "comparable clinical results".
6. Indian schedule list (7 Gy × 3 or 4, 8 Gy × 3, 9 Gy × 2) and the ICMR consensus wording ("80 to 90 Gy EQD2 total").
7. Viswanathan 2007 CT vs MRI: CT contours wider.
8. "Uterine perforation not rare after chemoradiation" left without a number.
9. Coverage review against licensed Perez 8e ch. 76 (21 Dec 2026). b-cx-manchester and c-cx-abs-pointa: ABS 2012 point A definition from the ovoid line or ring lateral dwells (cylinder from flange).
10. Added b-cx-bt-timing and c-cx-same-day: start late in EBRT, avoid same-day EBRT/HDR (at least 6 h apart), RTOG 0116/0128 applicator geometry linked to local failure, perforation about 3% (MD Anderson series).
11. Added b-cx-3d-evidence, q-cx-stic, c-cx-stic: STIC (Charra-Brunaud 2012) 3D vs 2D; pooled 24-series analysis LC 92% vs 86%; Dimopoulos 2009 CTV-HR D90 about 87 Gy in poor responders.
12. b-cx-embrace-results and c-cx-embrace-tox: EMBRACE I 5-year G3+ organ morbidity (Vittrup, IJROBP 2023: about 18% any organ; GI 8.5%, GU 6.8%, vaginal 5.7%, fistula 3.2%; treatment deaths 1.2%). Underweighted before.
13. b-cx-eqd2 and c-cx-ldr-hdr: LDR to HDR factor 0.55 to 0.6 (four or five fractions), ABS point A totals 80 to 85 / 85 to 90 Gy EQD2. Row 5.5 Gy × 5 (35.5 Gy, about 80 Gy total) added to b-cx-hdr-table.

## Review (independent reviewer, 19 Dec 2026)

Picture checked: S3 download, sha256 matches, CC BY, 770×555; four panels (MRI with parametrial extension, 3D template plan, catheters through a patient-specific transvaginal template, post-implant isodose and DVH). No face or brand. Alt reworded for panel C.

1. Confirmed and fixed: EMBRACE II Table 4 (Pötter, CTRO 2018, PMC5862686): all aims as tabulated; added the GTV-res D98 hard limit (more than 90 Gy), which was missing.
2. Removed: CTV-IR "up to 5 mm" margin; the published protocol paper gives no number. Block and card now say a margin around the CTV-HR, wider toward the initial spread.
3. Confirmed: EMBRACE I 1,341 patients, 24 centres, 5-year local control 92%, OS 74% (ASCO Post 2021 summary of Pötter, Lancet Oncol 2021).
4. EQD2 arithmetic redone: table rows, lesson (bladder 92.6, D90 92.3, re-optimised bladder 79.5, rectum 63.9) all correct. Fixed: the 80 Gy bladder aim needs under about 5.4 Gy per fraction (5.5 Gy gives 80.6 Gy); text changed to 5.4.
5. Removed: the ICMR "80 to 90 Gy EQD2" wording (could not verify) and "local manufacture of afterloaders". Added that 7 Gy × 3 and 9 Gy × 2 after 45 Gy reach only about 73 to 74 Gy EQD2, below the 85 Gy minimum (consistent with the table).
6. Confirmed from knowledge: ICRU 38 points and dose-rate bands, Ir-192 73.8 d, Co-60 5.27 y, Viswanathan 2007 CT wider. Perforation left without a number.

## Review 2 (independent reviewer, 21 Dec 2026: the coverage additions)

1. Confirmed against ch 76 and the publications: STIC (Charra-Brunaud 2012, CRT arm: local relapse-free survival better, P = .003; severe toxicity 23% vs 2.6%; 2-year OS 74% vs 65%, P = .27, not significant); the 24-study pooled analysis (3-year LC 92% vs 86%, DFS 79% vs 67%, no difference in G3+ GI/GU); EMBRACE I morbidity (Vittrup 2023: 18.4% overall, organ figures as given, treatment-related death 1.2%); perforation 2.8%, more at age 60 or above; same-day EBRT/HDR 6-hour gap. HDR table row 5.5 Gy × 5 recomputed (35.5 Gy, total 79.8 Gy).
2. Fixed (originality): b-cx-bt-timing timing sentences followed the book's sentence order and wording; rewritten. Card c-cx-same-day reworded.
3. Removed (could not verify): ABS 2012 point A details for ring ("lateral dwell positions") and cylinder ("start at the flange"). The tandem-and-ovoid rule (ovoid midpoint, up by ovoid radius + 2 cm, 2 cm lateral) is confirmed (PMC3561607).

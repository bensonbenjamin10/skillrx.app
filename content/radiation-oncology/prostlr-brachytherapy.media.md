# Media plan: prostlr-brachytherapy (topic 2 of 3, chapter 72 Low-Risk Prostate Cancer, Perez & Brady 8e)

Coverage map for the whole chapter: see prostlr-surveillance.media.md. This topic holds the chapter's one active lesson (`b-plrb-lesson`, postimplant dosimetry review).

## Media per section

- `h-plrb-select`: none placed. Wanted later: a CT or TRUS image showing pubic arch interference.
- `h-plrb-ldr`: none placed (isotope table carries it). Wanted later: a template and stepper photo, no faces, no brand names.
- `h-plrb-dosim`: 1 picture, `b-plrb-plan-image` (intraoperative I-125 TRUS plan with isodoses and a dose table).
- `h-plrb-hdr`: none placed. Wanted later: HDR catheter implant ultrasound plan with dwell positions.
- `h-plrb-tox`: none. Text and trap carry it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| prostate-ldr-i125-trus-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC8200501.1/ACM2-22-172-g004.jpg | Intraoperative ultrasound plan for an iodine-125 prostate implant with isodoses and dose-volume metrics (Figure 4) | Plan: J Appl Clin Med Phys 2021;22(6):172-182, CC BY 4.0, via PMC | dd9a899b5842bf0365dd52379019a7662d411dcea8eeff0b8d3b066141a095d2 |

Licence checked in PMC8200501.1.json: CC BY. 709 x 967 px. No faces or brand names (planning software screen without a vendor logo).

## Verify

1. ABS 2012 (Davis) absolute and relative contraindications list, including IPSS threshold (often quoted as >20) and gland size (>60 cm³).
2. Isotope half-lives and energies: I-125 59.4 d / ~28 keV; Pd-103 17 d / ~21 keV; Cs-131 9.7 d / ~30 keV; boost doses 108-110 / 90-100 / ~85 Gy.
3. TG-137 planning and reporting metrics: V100 ≥95%, D90 >100%, V150 ≤50-60%; urethra D10 <150%, D30 <130%; rectum V100 <1 cm³, D2cc, D0.1cc. The chapter gives isotope-specific V150/V200 (I-125 V150 ≤65%, V200 ≤30%; Pd-103 ≤75%/≤45%; Cs-131 ≤55%/≤20%) and a urethra D5 <150%; the note gives the general ABS/TG-137 values and mentions the chapter's.
4. TG-137 postimplant timing by isotope (I-125 about day 30, Pd-103 about day 16, Cs-131 about day 10) and oedema half-life ~10 days.
5. Stock 1998: D90 ≥140 Gy, 4-year FFBF 92% vs 68%.
6. Chapter's acceptable postimplant floor (D90 ≥80%, V100 ≥85%), attributed to its reference 267 (ABS).
7. Randomised I-125 vs Pd-103 (3-year 89% vs 91%; D90 <100%: 82% vs 97%) and I-125 vs Cs-131 (140 men, 9-year 87.2% vs 84.0%).
8. Morton randomised phase II HDR monotherapy: 19 Gy x1 vs 13.5 Gy x2, 5-year bDFS 73.5% vs 95%, local failure 29% vs 3%.
9. HDR monotherapy constraints (urethra V125 <1 cm³, Dmax <150%; bladder and rectum V75 <1 cm³) from the chapter's Washington University protocol and RTOG 0321-style limits.
10. RTOG 9805 (Lawton 2011): 8-year BF 8%, metastasis 1.1%.
11. Zelefsky 2007 multi-institution 2,693 men, 8-year PSA RFS 82% low risk.
12. Crook 14,220 men: PSA ≤0.2 at 4 years → 98.7% disease-free beyond 10 years.
13. Acute retention range (chapter quotes 2-34%; note says roughly 2-10% in selected men).
14. Alpha-blocker trials: tamsulosin (118 men) and silodosin 8 mg (105 men).
15. ED after LDR 19-50%; HDR vs LDR potency 80% vs 70% (Martinez, non-randomised).
16. Radiation-safety advice wording (condom for early ejaculations; avoid prolonged close contact with children and pregnant women for about 2 months with I-125) against current local AERB patient-release guidance.

## Drafting notes (builder, 21 Dec 2026)

Same source handling as topic 1. Lesson numbers are a constructed case, not from the chapter.

## Reviewer check (independent reviewer, 21 Dec 2026)

- 3 and 4 confirmed against TG-137 (Nath, Med Phys 2009): postimplant CT at 1 month ±1 week for I-125, 16 ±4 days for Pd-103, 10 ±2 days for Cs-131; urethra primary metric D10 (secondary D30, D5, D0.1cc); rectum primary D2cc (secondary D0.1cc, V100, absolute volumes). The timing block now gives the three isotope-specific windows. The chapter itself only contrasts day 0 with day 30.
- 6 matches the chapter (D90 ≥80%, V100 ≥85%; rectal V100 <1 mL, <0.5 mL for Cs-131).
- 8 matches the chapter (Morton: 73.5%/29% vs 95%/3%).
- Lesson arithmetic redone: 118/145 = 81%. Consistent with ph-bt-sources (half-lives, energies, 145 Gy).
- Originality: scan found no copied sentences.
- Picture b-plrb-plan-image checked (709x967, sha256 matches, real ultrasound plan, no faces or brands); caption's unverified reason for the hot V150 (a 160 Gy intermediate-risk policy) removed. Picture b-plre-spacer-image checked (794x330, sha256 matches, gel and balloon spacers visible).

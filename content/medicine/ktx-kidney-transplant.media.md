# Media plan: kidney transplantation (chapter 313, topic 1 of 1)

One line per level-1 section (`docs/agents/content-media.md` §1). One picture placed, no video. This topic holds the
chapter's one active lesson, `b-ktx-lesson` (work up a rising creatinine at 4 months, biopsy, treat TCMR, then see BK
flip the treatment): 4 steps, 6 minutes.

- `h-ktx-who`: none. Candidate and donor rules are a list and an India block; a picture would be decorative.
- `h-ktx-immuno`: none. Drug table; a Decode-style schematic of the T-cell activation signals (signal 1 calcineurin,
  signal 2 costimulation, signal 3 IL-2/mTOR) with each drug's target would teach `b-ktx-drugs`; ours to draw later.
- `h-ktx-rejection`: none placed; the active lesson teaches it. Wanted (CC BY): a biopsy of acute TCMR with tubulitis,
  or C4d staining of peritubular capillaries, after `b-ktx-rejection-table`.
- `h-ktx-infection`: `b-ktx-bk-image`, BK nephropathy biopsy (H&E with viral inclusion, SV40 stain), after `b-ktx-bk`.
- `h-ktx-long`: none.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| ktx-bk-nephropathy-sv40 | https://pmc-oa-opendata.s3.amazonaws.com/PMC13382541.1/fmed-13-1799421-g0001.jpg | BK polyomavirus nephropathy on kidney allograft biopsy, H&E and SV40 stain (Figure 1) | Histology: Front Med (Lausanne) 2026;13:1799421, CC BY 4.0, via PMC | b915dbffdf395c190e41891072e521daff883011e469d4ab6cba7765772ac337 |

708 × 217 px (two panels side by side; small but legible). Licence checked in the PMC open-data JSON: `license_code`
"CC BY". Source caption: interstitial plasma cell-rich infiltrate with tubulitis (circled) and nuclear atypia consistent
with polyomavirus inclusions (arrow), H&E; SV40 large T antigen positivity of tubular nuclei confirming BKPyVAN.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e, chapter 313; `source.pages` is the whole chapter, 2325 to 2330. No block-level pages, figure
  numbers or quotations. Written from knowledge of the chapter and the named guidelines; no book PDF.
- Cross-refers to `ckd-complications` for when to prepare for kidney replacement.
- Tuning: 5 sections, 40 blocks, 9 questions (2, 2, 2, 2, 1), 18 cards (4, 5, 3, 3, 3), 1 lesson, 1 picture.

## Verify

1. Wolfe 1999 NEJM: long-term mortality 68% lower after transplant than on the waiting list ("about two-thirds").
2. KDIGO 2020 candidate guideline: refer at least 6 to 12 months before expected dialysis; age alone not a bar.
3. KDIGO 2009: basiliximab first-line induction, lymphocyte-depleting for high risk; tacrolimus first CNI, MMF first
   antiproliferative. Tacrolimus troughs "8 to 10 early" in the lesson are a typical centre target, not a guideline.
4. THOTA: near-relative list (2011 amendment added grandparents, grandchildren); Authorisation Committee for unrelated
   donors; penalty up to 10 years and fine up to one crore; swap legal; brain-stem death board of four. NOTTO 2023
   changes: domicile and age 65 limit removed for recipient registration.
5. "Most Indian kidney transplants are from living donors, most living donors are women": confirm with NOTTO data or an
   Indian study.
6. Rifampicin effect on tacrolimus "several-fold", dose increase "3 to 5 times": teaching figures; confirm.
7. Indian practice of adding diltiazem or ketoconazole to spare CNI dose: confirm with an Indian source.
8. CMV: valganciclovir about 6 months for D+/R-, about 3 months for R+ (2018 consensus); letermovir for D+/R-
   prophylaxis (FDA 2023).
9. BK: 2024 Second International Consensus screening schedule (monthly to month 9, then 3-monthly to month 24);
   "probable" nephropathy above 10,000 copies/mL.
10. Co-trimoxazole PJP prophylaxis 3 to 6 months (KDIGO 2009).
11. TB rates in Indian recipients "many times commoner"; isoniazid prophylaxis practice in Indian centres.
12. Pregnancy: MMF to azathioprine at least 6 weeks before conception; wait about 1 year of stable function.

### Reviewer check (15 Dec 2026)

- Confirmed: 1, 2 (KDIGO 2020: refer at least 6 to 12 months before expected dialysis), 3, 4 (THOTA 2011 amendment, swap,
  board of four; NOTTO Feb 2023 dropped domicile and age-65 limit), 8 (AST IDCOP 2019 and 2018 consensus; letermovir FDA
  June 2023), 9 (2024 Second International BK Consensus), 10 (KDIGO 2009), 12.
- Changed: lesson trough target "8 to 10" to "the centre's target at this stage is 6 to 8" (typical at 4 months; still a
  centre target, not a guideline).
- 5, 6, 7, 11 kept as general teaching statements; no precise figure asserted beyond "several-fold" and "3 to 5 times".

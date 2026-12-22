# Media plan: tbi-technique-tmi (topic 2 of 3, chapter 15, Perez & Brady 8e)

The chapter's Coverage map is in tbi-conditioning-trials.media.md.

## Media by section
- `h-tt-setup`: 1 picture (b-tt-setup-img): lateral extended-distance TBI set-up with lung shield, and the linac-couch-imager geometry. Drawing, no patient.
- `h-tt-dosim`: none. Wanted later: a drawn inverse-square dose-rate schematic.
- `h-tt-lung`: none placed. Wanted later: a CC BY portal film of partial-transmission lung blocks in AP/PA TBI.
- `h-tt-tmi`: 1 picture (b-tt-vmat-img): VMAT TBI dose washes, coronal and axial, lungs spared. Wanted later: a CC BY coronal TMLI dose wash (the leuk-tbi-tmli note already carries the City of Hope organ-dose bar chart; not repeated here).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| tbi-lateral-setup-geometry | https://pmc-oa-opendata.s3.amazonaws.com/PMC13577935.1/ACM2-27-e70790-g003.webp | Patient set-up and linac arrangement for extended-distance TBI (Figure 1) | Figure: J Appl Clin Med Phys 2026;27(9):e70790, CC BY 4.0, via PMC | d181b081a0aa10d19f5a452095fc765db91401128a8647126eabbcbe3ab96eee |
| vmat-tbi-dose-wash | https://pmc-oa-opendata.s3.amazonaws.com/PMC13401526.1/12094_2026_4245_Fig2_HTML.jpg | Coronal and axial dose distributions of a VMAT TBI plan (Figures 2 to 5) | Figure: Clin Transl Oncol 2026;28(8):3527-38, CC BY 4.0, via PMC | d1774de8a6c017a23e1fc66593e763168d045f36bc4b1f77f76ad757f22024c5 |

Licence checked from each PMC S3 .json (license_code "CC BY"), 22 Dec 2026. Sizes: 720 x 280 and 676 x 598 (long side over 640). Both looked at: line drawing with a phantom label (no person); CT dose washes with no face and no brand. The VMAT image's source caption says the left panels show the 8 Gy wash and the right panels the 95% (11.40 Gy) wash; our caption follows that (prescription taken as 12 Gy from 11.4 = 95%; confirm in the article text). Neither sha256 is used by another note (grep, 22 Dec 2026).

## Verify
1. ±10% uniformity (TG-29) and ±5% achievable; 5% lung dose change -> about 20% change in pneumonitis (Keane, Van Dyk 1981, as cited in the chapter).
2. Extended SSD 200-600 cm; max field ~40 x 40 cm.
3. Dose-rate caps 0.05-0.20 Gy/min in many protocols (chapter); 30-40 min per fraction.
4. Spoiler: skin over 90% of prescription; calibrate at 5 cm or deeper.
5. AP/PA chest dose 10%-24% over prescription without lung correction (TG-29 via chapter).
6. TG-29 example prescription: midplane at umbilicus, -5%/+10%, lung no more than 85%. Restated, not quoted.
7. Girinsky IJROBP 1994: 85 patients, 10 Gy single, lungs 6 vs 8 Gy, more relapse at 6 Gy.
8. Lung block transmission "about 50% to 85%": 50% from ILROG 2018 (as read for leuk-tbi-tmli), about 85% thin blocks from the chapter.
9. ILROG median lung 8-10 Gy; ESTRO-ACROP/SIOPE 2022 mean lung <8 Gy, kidney ≤10 Gy, lens <12 Gy (consider) — as verified in the leuk-tbi-tmli review.
10. CNS cumulative about 18 Gy; testicular boost 4 Gy in 1-2 fractions; cumulative testes "about 16 Gy" (chapter says 16 to 18 Gy).
11. TMI dose rates 70-200 cGy/min vs <20-30 cGy/min; dose-rate effects below ~30 cGy/min, negligible above ~50 cGy/min (chapter; written by City of Hope authors).
12. City of Hope numbers: phase II 20 Gy 2-year NRM 9%, OS 48%, RFS 33%; TMLI 12 Gy + Flu/Mel 5-year OS 42%, EFS 41% (median f/u 7.4 y); Al Malki 2022 haplo 2-year OS 64%; TMLI 20 Gy + PTCy in remission 2-year OS 86.7%, RFS 83.3%, GRFS 59.3%; Haraldsson 1-year GRFS 67.5%. Myeloma TMI RP2D 16 Gy (Somlo/Ladbury).
13. Shinde: pneumonitis 0.7%, nephropathy 0%, cataract 7%, hypothyroidism 6%, TMI/TMLI up to 19 Gy.
14. "Mean lung dose 8 Gy or less improved OS" with conventional TBI (chapter ref 106; author not named in text).
15. "No randomised trial of TMLI vs TBI has reported" as of the 8e text; check trial registries for any phase III result in 2025-2026.
16. India: Chilukuri 2020 figures as in leuk-tbi-tmli review.

## Review (independent reviewer, 22 Dec 2026)
- Verify 15: no randomised TMLI vs TBI result as of Dec 2026; NCT06564545 (randomised phase II) named in b-tt-tmi-tox.
- Verify 12: Stein 2017 relabelled as phase I; phase II 20 Gy figures (NRM 9%, OS 48%, RFS 33%) match the 8e table and leuk-tbi-tmli.
- New block b-tt-tmi-more (chapter coverage: larger-fraction TMI, TMI with Flu/Bu RP2D 6-9 Gy, TMI after prior allograft, radiolabelled antibody, Treg grafts; IMRT-TBI constraints from the chapter's Table 15.4 series, restated).

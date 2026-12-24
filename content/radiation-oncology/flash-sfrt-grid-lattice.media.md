# Media plan: flash-sfrt-grid-lattice (topic 1 of 1, chapter 18 High-Dose, Ultra-High Dose Rate (FLASH), and Spatially Fractionated Radiotherapy, Perez & Brady 8e, PDF pages 1430-1445)

## Coverage map (chapter sub-headings -> where taught)

The chapter is short (16 pages, about 20k tokens): one topic.

| Chapter sub-heading | Where in this note |
|---|---|
| Introduction (why FLASH and SFRT, therapeutic ratio, conventional RT after SFRT) | `h-fl-frame`: b-fl-why, b-fl-pearl-spare; `h-fl-sfrt-clinic`: b-fl-pearl-40 |
| Figure 18.1 (dosimetry of GRID, lattice, FLASH, micro/minibeam) | b-fl-family (own table, own content); picture b-fl-lattice-image |
| History and background: SFRT (Köhler, megavoltage revival, GRID vs lattice, consensus, low-dose/partial irradiation, micro and minibeam) | b-fl-history, b-fl-family, b-fl-evidence-level. Low-dose plus high-dose RT to metastases with immunotherapy (Patel 2021, Korpics 2023): left out, belongs with immunotherapy-RT notes |
| History and background: FLASH (early observations, Favaudon 2014, negative veterinary results, other parameters, oxygen) | b-fl-history, b-fl-conditions, b-fl-preclin, b-fl-trap-o2 |
| Open questions (fractionation, re-irradiation, LET, reporting) | b-fl-open, b-fl-dosim |
| Preclinical: Figures 18.2 and 18.3 (mechanism schemas) | b-fl-sfrt-mech, b-fl-mech (own tables) |
| Preclinical: SFRT (minibeam sweet spot, bystander vs abscopal, vascular repair, hypoxia, immune, valley dose 1-2 Gy, PVDR reporting, Rs still apply, PULSAR, 48-hour interval data, interval to cERT) | b-fl-pvdr, b-fl-sfrt-why, b-fl-sfrt-mech, b-fl-immune-zones, b-fl-timing, b-fl-trap-bystander |
| Preclinical: FLASH (three postulates, vascular, MRT at UHDR, immune, temporal fractionation, single-dose limitation) | b-fl-mech, b-fl-open, b-fl-family (MRT row) |
| Clinical: GRID (Mohiuddin 1990, later series, >15 Gy dose response, ≥40 Gy cERT, MLC vs block, survey, same-day planning, H&N, sarcoma; proton GRID) | b-fl-grid-tech, b-fl-grid-evid, b-fl-practice, b-fl-tox; proton pencil-beam GRID in b-fl-family (reviewer). Mohiuddin 2014 induction GRID with ifosfamide sarcoma abstract and Larrea 2021 lung abstract: left out (abstracts only) |
| Table 18.1 (clinical series to primary sites) | b-fl-grid-evid and b-fl-lattice-evid (own selection and wording; not reproduced) |
| Clinical: Lattice (half of SFRT, cervix 2020, lung, low toxicity, consensus) | b-fl-lattice-tech, b-fl-lattice-evid, b-fl-evidence-level |
| Clinical: FLASH (cat trial, veterinary trials, electron trials, FAST-01) | b-fl-preclin, b-fl-first, b-fl-trials, b-fl-fast-read, b-fl-pearl-cat |
| Future outlook; Table 18.2 (pros and cons) | b-fl-family "where it stands", b-fl-evidence-level, b-fl-india (cost and access). Table 18.2 not reproduced |
| Single high-dose (SBRT/SRS) radiobiology mentioned in the introduction | Left out here: taught in "Altered fractionation: hyperfractionation, hypofractionation and SBRT radiobiology" (rad-onco-radiobiology) |

Newer than the 8e text (stated in the note): FAST-02 (Radiother Oncol 2026), first fractionated FLASH data framed as open, LITE SABR M1 phase I, registered randomised lattice trials (2025-2026), Li 2024 trial recommendations.

## Media per level-1 section

One picture placed. No active lesson (nothing step-by-step fits; no other topic in this chapter).

- `h-fl-frame`: none placed; b-fl-family table carries it. Wanted later: own diagram of a GRID dose profile (peaks, valleys, PVDR) against a uniform SBRT profile.
- `h-fl-effect`: none placed. Wanted later: own drawing of the beam parameter set (mean dose rate, pulse, total time) and a timeline of a FLASH pulse train.
- `h-fl-human`: none; a trials table. No CC BY FAST-01 figure checked (JAMA Oncol, not CC BY).
- `h-fl-sfrt-bio`: none; mechanisms table carries it.
- `h-fl-sfrt-clinic`: one picture. `b-fl-lattice-image`, after `b-fl-lattice-evid`: lattice plan for a bulky abdominal sarcoma with high-dose spheres inside the GTV, plus mean DVHs (VMAT vs tomotherapy). Kind diagram, with longDescription.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| lattice-sarcoma-plan-dvh | https://pmc-oa-opendata.s3.amazonaws.com/PMC13747859.1/fonc-16-1986573-g006.webp | Lattice radiotherapy dose distribution and mean DVHs for bulky tumours, VMAT and helical tomotherapy (Figure 6) | Figure: Front Oncol 2026;16:1986573, CC BY 4.0, via PMC | a2198f3559f0ec706d80ca9c1ee863b871e35151b71d6f952fe74e4f6e512530 |

Picture checks (builder): licence_code "CC BY" in the S3 .json (PMC13747859.1.json); 1600 × 1100 px; looked at: CT planes with colour wash and DVH panels, no face, no brand name. Caption from the article: 21 Gy prescription, cohort n = 22, VTV green circles. Not used elsewhere (grep of sha256 in content/: none).

## Drafting notes (builder, 22 Dec 2026)

- Source: Perez & Brady 8e chapter 18, read once from Drive and deleted. Own words, own tables; Table 18.1 and 18.2 not reproduced.
- Book discrepancy: Snider 2020 pCR in high-grade STS is "32%" in the chapter text and "35.3%" in Table 18.1 (6 of 17 = 35.3%). Note says "6 of 17 (about one third)".
- Book discrepancy: Amendola 2019 lung LRT toxicity "no higher than grade 1" in text vs "no grade >2" in table. Note says "no serious toxicity".
- Cross-refs by exact title: "Palliative radiation for painful bone metastases: 8 Gy versus multiple fractions, pain flare and retreatment"; "Soft tissue sarcoma: preoperative versus postoperative radiation, dose, hypofractionation and myxoid liposarcoma".

## Verify

1. FAST-01 (Mascia, JAMA Oncol 2023;9:62-69): 10 patients, 12 extremity bone metastases, 8 Gy, ≥40 Gy/s, transmission protons; pain relief 8/12 (6 complete, 2 partial); mean 15.8 min on table; mild AEs. Checked against physicsworld.com report (Oct 2022).
2. FAST-02: published Radiother Oncol online 24 Jun 2026; 10 patients, thoracic bone metastases (ribs, sternum, scapula, clavicle), 8 Gy >40 Gy/s; complete relief 6/8 at 3 months; no serious, cardiac or pulmonary toxicity. Checked against Cincinnati Children's Research Horizons and UC news (July 2026). Primary paper not read.
3. Bourhis 2019 (Radiother Oncol 139:18-22): 75-year-old, CD30+ cutaneous T-cell lymphoma, 3.5 cm, 15 Gy in 90 ms, 5.6 MeV electrons; complete response, grade 1 epithelitis. From memory; PubMed page failed to load.
4. FLASH conditions: mean ≥40 Gy/s (brain and gut higher), single dose about ≥10 Gy, instantaneous 10^5-10^6 Gy/s; checked against review PMC12052903. "Total time a few hundred ms or less" is a common summary (Vozenin 2020), not a fixed threshold.
5. Favaudon 2014: 15-17 Gy, ≥40 Gy/s vs ≤0.03 Gy/s, no fibrosis to 36 weeks. Montay-Gruel 2017 (10 Gy whole brain, ≥100 Gy/s) and 2019 (PNAS, ROS). From memory.
6. Rohrer Bley 2022: cats nasal planum SCC randomised, about 30 Gy single fraction, late osteonecrosis; mini-pig late skin necrosis. Exact dose and numbers not checked; note keeps "about 30 Gy".
7. Iturri 2023: oxygen supplementation during anaesthesia blocks FLASH effect (from the chapter's reference list).
8. Dewey and Boag 1959 (bacteria): from memory; the chapter cites Hornsey and Alper 1966 and Epp 1972 instead.
9. GRID beamlet ~1 cm; lattice vertex 1-1.5 cm, spacing 2-5 cm (Wu 2020); Majercakova 2025 used 1.5 cm spheres ≥3 cm apart. RSS D10/D90 as peak/valley surrogates (Zhang 2020 white paper): confirm wording.
10. Microbeam width (tens of µm, spacing a few hundred µm) and minibeam 0.5-1 mm: standard figures, from memory.
11. Mohiuddin 1990: 22 patients, 10-15 Gy, 21/22 palliation (chapter). Later series 61 and 71 patients, response 91% and 76%, >15 Gy 100% vs 79%, ≥40 Gy cERT (chapter).
12. Penagaricano 2010: 20 Gy GRID, pCR 80% (8/10), LC 79%; one grade 5 carotid blowout after neck dissection (chapter Table 18.1). Edwards 2015 LC 81% (table).
13. Snider 2020: 15 Gy GRID, 45-50.4 Gy, pCR 6/17 high-grade STS, 4/8 extremity; LC 85%, OS 86%; major wound complications 34.6% (table).
14. Amendola 2020 cervix: 24 Gy/3, periphery 9 Gy/3, weekly cisplatin, 45-50.4 Gy, no brachytherapy; LC 100% at median 16 mo; 2-year DSS 53.3%; 3/5 pCR. Amendola 2019 lung: 18 Gy single LRT (table), peripheral GTV ≤3 Gy, mean 52% volume reduction.
15. LITE SABR M1 (Duriseti, Radiother Oncol 2022): 66.7 Gy/5 to 1.5 cm vertices, 20 Gy/5 to tumour (PubMed 34896459, planning paper). "Feasible" outcome wording not checked against the results paper.
16. Practice survey (Mayr 2023): 15 or 18 Gy single fraction commonest; MLC and collimator about equal; about half lattice (chapter).
17. Registered randomised lattice trials: NCT07444775 (lattice vs conventional palliation of large tumours), NCT07594431, ISRCTN73938525. Status and design not checked in detail.
18. India: Tata Memorial proton facility at ACTREC and Apollo Proton Cancer Centre Chennai treat at conventional dose rates; AERB code number AERB/RF-MED/SC-1 (confirm current edition). No clinical FLASH in India: believed true in Dec 2026, not confirmed by a source.
19. PULSAR (UT Southwestern, Timmerman/Moore): pulses spaced weeks apart (often about 10 days to a month); note says "weeks apart".
20. Lattice dose examples in b-fl-practice: 8 Gy × 3 (cervix), 18 Gy × 1 (lung), 13.3 Gy × 5 (LITE SABR, 66.7/5) and Majercakova 20 Gy × 1; "about 8 to 20 Gy per fraction" spans these.

## Reviewer pass (independent reviewer, 22 Dec 2026)

Chapter 18 read once from Drive and deleted. Coverage map checked against the chapter: added proton GRID (family table) and the 48-hour preclinical interval (b-fl-timing). Originality: no copied sentences or tables found; the "Rs still apply" line in b-fl-immune-zones was close to the book's wording and was rewritten. Picture re-downloaded: sha256 matches, CC BY, 1600 × 1100, real figure matching the caption (article: STRYKE trial, 21 Gy in 3 fractions; caption now says so).

Checked against primary sources (PubMed abstracts via NCBI E-utilities, 22 Dec 2026):
- FAST-01 (Mascia, JAMA Oncol 2023;9:62-69, PMID 36273324): 11 consented, 1 excluded, **10 patients treated**, 12 sites; 8 patients completed the 3-month review (2 died first). Pain relief 8/12 sites, complete 6/12; pain flare 4/12; 15.8 min per site. The "eight" figure is the 3-month evaluable count, not enrolment. Note now says both; "mostly transient skin change" replaced by the abstract's wording.
- FAST-02 (Daugherty, Radiother Oncol 2026;222:111671, PMID 42342043; read the paper's abstract, not the press releases): **12 enrolled, 10 treated**, one non-vertebral thoracic site each, **rib or scapula only** (the builder's "sternum, clavicle" came from press material and was removed); 8 Gy ≥40 Gy/s; 14.6 min on table; median follow-up 189 days; no ≥ grade 2 related AEs; 3-month pain available in 8 (1-month in 2); complete response 6, partial 3, stable 1; pain flare 3. The builder's "complete relief 6 of 8 at 3 months" was wrong (the 6 CRs are out of 10 with last available assessment). Fixed in b-fl-trials, b-fl-fast02-new and c-fl-fast02.
- Bourhis 2019 (Radiother Oncol 139:18-22, PMID 31303340): 75 years, CD30+ cutaneous T-cell lymphoma, 3.5 cm, 15 Gy in 90 ms, 5.6 MeV; grade 1 epithelitis and transient grade 1 oedema at 3 weeks; rapid complete durable response at 5 months; >110 prior conventional treatments often poorly tolerated. The builder's "comparable to or milder than earlier treatments" was not in the paper; replaced.
- Rohrer Bley 2022 (Clin Cancer Res 28:3814-3823, PMID 35421221): randomised phase III in cats with T1-T2N0 nasal planum SCC: **1 × 30 Gy FLASH vs 10 × 4.8 Gy conventional** (electrons); maxillary bone necrosis 3/7 FLASH vs 0/9 at 9-15 months, trial stopped early; all cats tumour-free at 1 year. Mini pigs 31 Gy FLASH, volume-dependent late skin necrosis at 7-9 months that resolved. Note now gives these numbers. Book discrepancy: the chapter's clinical section calls the cats "oral" SCC; the paper (and the chapter's own reference title) says nasal planum.
- Vozenin 2019 (Clin Cancer Res 25:35-42, PMID 29875213): 6 cats, single-dose escalation 25-41 Gy, PFS 84% at 16 months; pig skin ≥20% dose-equivalent sparing. Added.
- Børresen 2023 (Front Oncol 13:1256760, PMID 37766866): 11 dogs, ≥30 Gy single electron FLASH, 8/11 CR, osteoradionecrosis 4/6 with bone in field. Added.
- Favaudon 2014 (Sci Transl Med 6:245ra93, PMID 25031268): CONV 15 Gy gave fibrosis; FLASH below 20 Gy none >36 weeks; pulses ≤500 ms at ≥40 Gy/s vs ≤0.03 Gy/s. The note's "15 to 17 Gy" was not from the paper; replaced.
- Montay-Gruel 2017 (Radiother Oncol 124:365-369, PMID 28545957): 10 Gy whole brain, memory spared above 100 Gy/s. Confirmed.
- Lattice vertex spacing: Wu 2020 (Radiat Res 194:737-746) recommends **2-5 cm centre-to-centre**, vertex diameters 0.5-3 cm (as cited in PMC13686585); 1-1.5 cm is common practice. LITE SABR used 1.5 cm spheres in face-centred cubic packing 3√2 cm (about 4.2 cm) apart (PMC13686585; Kavanaugh 2022, PMID 34896459). The builder's "at least about 1 cm inside the GTV edge" was not found in a source and was removed.
- LITE SABR M1 (Duriseti, Radiother Oncol 2022;167:317-322, PMID 34875286): 20 patients (22 tumours), tumours >4.5 cm (median 11.1 cm); no likely treatment-related grade 3+ toxicity in 90 days, one possibly related grade 4. Replaced "feasible".
- Amendola 2020 cervix (Radiat Res 194:724-736, PMID 32853384): conventional EBRT after lattice was **44.28 Gy median (39.6-45 Gy)**, not 45-50.4 Gy as the chapter text says (the chapter's Table 18.1 gives 40-45). Note now follows the paper. No grade ≥3 toxicity.
- Mayr 2021 consensus (Adv Radiat Oncol 7:100866, PMID 35198833), Amendola 2022 gynaecological consensus (Cancers 14:4267), Li 2024 NRG/AAPM recommendations (IJROBP 119:737-749): confirmed.
- Registered randomised lattice trials: NCT07444775 (phase 3, lattice vs conventional palliation of large tumours, recruiting from Nov 2025) and NCT07594431 (phase 2, lattice vs moderately dose-escalated palliative RT, recruiting from Aug 2026) confirmed on ClinicalTrials.gov. ISRCTN73938525 not opened.
- India: Apollo Proton Cancer Centre Chennai (2019) and TMC ACTREC proton centre (first patients August 2023) confirmed, consistent with particle-evidence-india. AERB code is AERB/RF-MED/SC-1 (Rev. 1). No report of clinical FLASH in India was found; the note now says "No clinical FLASH service has been reported in India (December 2026)" instead of stating it as fact.

Still uncertain: Snider 2020 pCR 6/17 and 4/8 and wound complications 34.6% (from the chapter and its table; the paper abstract gives only n = 26); Amendola 2019 lung details (Cureus, chapter only); Hornsey and Alper 1966 and Dewey and Boag 1959 wording; the Lausanne electron trials' status.

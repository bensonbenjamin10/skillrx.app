# Media plan: biobasic-tissue-fractionation (topic 3 of 3, chapter 3 Biologic Basics of Radiation Oncology, Perez & Brady 8e)

One line per level-1 section. No picture placed. This topic holds the chapter's one active lesson (`b-bb3-lesson`: designing a five-fraction whole-breast schedule isoeffective with 50 Gy in 25 for late tissue, checking the tumour at α/β 10 and 3.5, and finding the FAST trial; 5 steps, 8 minutes).

- `h-bb3-normal`: none; the latency table carries it. Wanted later: own diagram of hierarchical versus flexible tissue organisation; a CC BY clinical photo of moist desquamation or telangiectasia (no faces) could be added.
- `h-bb3-rs`: none. Wanted later: own redrawing of clonogen regrowth during tumour regression (after Hermens and Barendsen), and survival curves at falling dose rates.
- `h-bb3-worked`: the active lesson is the media here.

Coverage map for the whole chapter: see biobasic-survival-tcp.media.md.

## Drafting notes (builder, 22 Dec 2026)

- Worked numbers computed by script: BID late-isoeffective d = 1.1926 Gy, tumour 2.670 vs 2.40 Gy10/day (+11.2%); book's 1.2/1.05 (14%) not used. 50/25 BED3 83.33; 5-fraction d 5.728 Gy, total 28.64 Gy; EQD2 at α/β 10 = 37.5 Gy, at 3.5 = 48.06 Gy. Concomitant boost: 53.1 + 17.25 = 70.35 (α/β 10), 51.84 + 16.2 = 68.04 (α/β 3). Time: 79.2 - 15.3 = 63.9; 79.2 - 9.0 = 70.2; difference 6.3 Gy10 = 5.25 Gy EQD2. Overall times: 33 fractions Mon-Fri = day 45; Mon-Sat = day 38. Co-60: ln2/(5.27 × 12) = 1.10% per month.
- BED/EQD2 formulas, gap correction and re-irradiation sums live in rb-bed-eqd2 and reirr-principles-tolerance; not repeated.

## Verify

1. Lymphopenia during RT linked with poorer survival (Grossman 2011 glioblastoma; lung series): stated generally.
2. Red cell lifespan about 120 days (the chapter quotes about 115).
3. Spinal cord recovery: substantial but incomplete over 1 to 2 years (Ang 2001 rhesus; Mason 1993 guinea pig); kidney essentially none (Stewart and van der Kogel 1994).
4. Safwat A et al. IJROBP 2002;52:198-204: deterministic patient factors explain most telangiectasia variation.
5. Darby SC et al. NEJM 2013;368:987-98: 7.4% per Gy mean heart dose.
6. REQUITE (Jandu 2023) and Barnett 2022 (polygenic cancer risk not associated with toxicity).
7. Robinson CG et al. Circulation 2019 (ENCORE-VT phase I/II).
8. Michalowski 1981 (H-type and F-type tissues); Dörr and Hendry 2001 (consequential late effects).
9. Inverse dose-rate effect band (cycling cells held in G2) stated without numbers.
10. Horiot 1997 (EORTC 22851): 72 Gy in 5 weeks, more severe late damage.
11. FAST trial: Brunt AM et al. JCO 2020;38:3261-72: 28.5 Gy in 5 weekly fractions comparable with 50 Gy in 25 for late effects; 30 Gy worse.
12. RTOG 9003 concomitant boost: 54 Gy/30 + 18 Gy/12 boost (1.5 Gy) in the last 12 treatment days = 72 Gy/42 over 6 weeks.
13. RCR 2019 working values (kick-off day 28, 0.9 Gy10/day) as recorded in rb-bed-eqd2's reviewer check; DAHANCA 6 and 7 5-year LRC 70% vs 60%.
14. AERB Safety Code AERB/RF-MED/SC-1 (Rev. 1), 2011: title and Co-60 source replacement practice ("usually around one half-life" is practice, check wording).

## Reviewer check (22 Dec 2026, separate agent)

- Every BED/EQD2 problem recalculated by script: BID d = 1.1926 Gy, tumour 2.670 vs 2.400 Gy10/day (+11.2%); 50/25 BED3 83.33, d 5.728 Gy, 28.64 Gy, EQD2 37.54 (α/β 10) and 48.05 (α/β 3.5); distractors 22/5 = 32.6, 33/5 = 63.4, 40/5 = 88.0 Gy EQD2 (α/β 3); 1.5 Gy BID 4.5 Gy3/day; concomitant boost 53.10 + 17.25 = 70.35 Gy (α/β 10), 51.84 + 16.20 = 68.04 Gy (α/β 3); time 79.2 - 15.3 = 63.9 and 79.2 - 9.0 = 70.2, difference 6.3 Gy10 = 5.25 Gy EQD2; Co-60 1.09% a month. All correct. RCR values (day 28, 0.9 Gy10/day) match rb-bed-eqd2.
- Fixed: the lesson said 26 Gy in 5 "matches" 40 Gy in 15. At α/β 3, 26/5 is 42.6 Gy EQD2 and 40/15 is 45.3 Gy (27 Gy in 5 was FAST-Forward's isoeffective arm). The lesson now says 26 Gy in 5 was non-inferior to 40 Gy in 15, as rb-altered-fractionation does.
- Item 14 (AERB): the "under AERB rules, usually around one half-life" wording implied a regulatory replacement interval. Now: no fixed AERB rule sets when; departments usually replace after about one half-life; exchange, transport and return of the old source need AERB authorisation.
- Item 2: chapter gives about 115 days for red cells; 120 kept (standard teaching).

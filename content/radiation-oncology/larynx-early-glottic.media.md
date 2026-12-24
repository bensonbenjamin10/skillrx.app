# Media plan: larynx-early-glottic (topic 2 of 3, chapter 53 Laryngeal Cancer, Perez & Brady 8e)

One line per level-1 section. 2 pictures placed.

## Coverage map

The chapter-wide Coverage map is in larynx-anatomy-staging.media.md (one map for all three topics).

## Media by section

- `h-lx2-choice`: none. Comparison table carries it.
- `h-lx2-fx`: none. Schedules table carries it.
- `h-lx2-technique`: two pictures. `b-lx2-svci-image` after `b-lx2-svci`: single vocal cord IMRT plan (VoiceS protocol). `b-lx2-vco-image` after `b-lx2-vco`: GTV and CTV for vocal cord-only RT. Wanted later: our own diagram of the classic opposed-lateral field borders (notch, cricoid, flash, posterior border).
- `h-lx2-results`: none.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| larynx-svci-imrt-plan | https://pmc-oa-opendata.s3.amazonaws.com/PMC9615245.1/13063_2022_6841_Fig4_HTML.jpg | Example treatment plan with IMRT (five static fields) for single vocal cord irradiation (Figure 4) | Figure: Trials 2022;23:906, CC BY 4.0, via PMC | 411770ad696e9111ea93b921ad529f08f7f5ae7f8520b05427fdfc069e0a506f |
| larynx-vocal-cord-only-ctv | https://pmc-oa-opendata.s3.amazonaws.com/PMC10220095.1/405_2023_7904_Fig1_HTML.jpg | Target volume definition for vocal cord-only radiotherapy of early glottic cancer: GTV and CTV on sagittal, coronal and axial CT (Figure 1) | Figure: Eur Arch Otorhinolaryngol 2023;280(7):3345-52, CC BY 4.0, via PMC | 92781797d24f4de05927fe3a38de4f7cea556c11c0fd4ef88f4afff7d2169e67 |

Both licences checked in the S3 .json (license_code "CC BY"). Sizes 777 x 735 and 708 x 211 (long side over 640). Looked at: no faces, no brands.

## Drafting notes (builder, 21 Dec 2026)

- Source: licensed Perez & Brady 8e chapter 53, read once; own words. The book's Yamazaki sentence lost the "2.25" in extraction; the number is from the trial report.
- Newer than the book: JCOG0701, Moon 2014, RTOG 9512 final, SVCI and vocal cord-only series, VoiceS design, low-dose CT lung screening (the book advises annual chest radiographs; block says so).

## Verify

1. Yamazaki 2006: 180 patients; arms 60/66 Gy at 2 Gy vs 56.25/63 Gy at 2.25 Gy (by cord extent); 5-year LC 77% vs 92%, p = 0.004.
2. Moon SH et al. Radiother Oncol 2014 (Korean RCT, 2.25 vs 2 Gy, closed early, non-significant).
3. JCOG0701 (Kodaira, Radiother Oncol 2018): 2.4 Gy arms (60 Gy/25 T1a; 64.8 Gy/27 T1b-T2); non-inferiority met.
4. RTOG 9512 (Trotti, IJROBP 2014): 79.2 Gy/66 bid vs 70 Gy/35; 5-year LC about 78% vs 70%, p about 0.14.
5. UK schedules 50-52.5 Gy/16 and 55 Gy/20 (RCR fractionation guidance 2019; Gowda 2003 5-year LC 93%).
6. NCCN wording on 2.25 Gy schedules (63-65.25 Gy) for T1-T2 glottic.
7. SVCI: 58.08 Gy/16 x 3.63 Gy; PTV 3 mm and 5 mm cranio-caudal (VoiceS protocol); 5-year LC about 97% (Al-Mamgani long-term). VoiceS results: check whether published; block gives design only.
8. Vocal cord-only series (Eur Arch ORL 2023): 93 patients, 60 Gy/25, LC 100/97/77%, smoking HR 9.2.
9. Chera 2010 (585 patients) LC T1a 95, T1b 94, T2a 81, T2b 74; Florida Table values (94/93/80/72) shown as ranges; ultimate LC 96-98%.
10. Stroke/carotid risk after RT for early glottic cancer (Swisher-McClure, IJROBP 2014, SEER) named only generally.
11. NCCN follow-up intervals; USPSTF 2021 lung screening criteria.
12. Pradhan 2003 TMC laser: T1a LC 90% (chapter table).
13. Florida weekly cisplatin 30 mg/m² for T2b (chapter misprints "ng/M2"): block says "weekly low-dose cisplatin", no dose given.
14. Mendenhall 2020 CIS radiation: 5-year LC 91%.

## Review (independent reviewer, 21 Dec 2026)

- Item 7 corrected: SVCI margins could not be confirmed (Rotterdam reports give CTV = whole involved cord; Frontiers 2020 series used PTV 3 mm), so the block now says "a few millimetres"; the unverified "8 to 10 times smaller" target removed. Long-term Rotterdam series (111 patients): 5-year LC 97.1%, ultimate 99% (Erasmus repository). Card c-lx2-svci-margins updated.
- Item 8 confirmed (Eur Arch ORL 2023: 93 patients, 60 Gy/25, LC 100/97/77%, smoking HR 9.2).
- Results table caption now credits both Florida reports (Mendenhall 2001 and Chera 2010), since the ranges blend them.
- SVCI image looked at: caption corrected (the high-dose region wraps the front of the larynx weighted to one side; it does not spare the opposite cord as cleanly as the old caption said). Both pictures re-downloaded; sha256 match; no faces or brands.
- Yamazaki, JCOG0701, RTOG 9512, NCCN 2.25 Gy schedules and follow-up intervals agree with the trial reports and guideline as written.
- Originality: b-lx2-acute, b-lx2-open and the field-size row rewritten (too close to the chapter's wording).

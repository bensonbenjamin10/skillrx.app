# Media plan: pancrt-lapc-sbrt-palliation (topic 3 of 3, chapter 65 Pancreatic Cancer, Perez & Brady 8e)

One line per level-1 section. 1 picture placed. The chapter's coverage map is in pancrt-staging-resectability.media.md.

- `h-pl-history`: none. Trial table carries it.
- `h-pl-induction`: none. Text and trial blocks carry it.
- `h-pl-escalation`: none. BED table carries it.
- `h-pl-sbrt`: 1 picture, b-pl-sbrt-img: SBRT contours with expiration and inspiration GTVs, ITV, PTV and duodenum (Curr Oncol 2026, Figure 4). Wanted later: an MR-linac adaptive plan before and after re-optimisation (CC BY).
- `h-pl-palliation`: none. Wanted later: a CC BY EUS coeliac plexus neurolysis image or a coeliac plexus radiosurgery target diagram.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| pancrt-sbrt-itv-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13605244.1/curroncol-33-00519-g004.webp | Pancreatic SBRT contours: expiration and inspiration GTVs, ITV, PTV and duodenum (Figure 4) | CT: Curr Oncol 2026;33(9):519, CC BY 4.0, via PMC | ee6ed6cd265674848151b48aca6d368d4e707fbd595b57c9e31a882a19e7538b |

Licence checked in the PMC S3 .json (license_code "CC BY") and the article XML (CC BY 4.0, MDPI). 1600 x 2420 px. Looked at before choosing: no faces, no brand names.

## Drafting notes (builder, 21 Dec 2026)

- Source: Perez & Brady 8e chapter 65 (read in context, not saved); own words. BED table is our own calculation.
- Added beyond the book: Krishnan 2016, Herman 2015 SBRT constraints, MR-guided adaptive workflow, coeliac plexus neurolysis (Wong 2004, Wyse 2011), coeliac plexus radiosurgery (Hammer 2022), Iacobuzio-Donahue context, MPACT, NALIRIFOX, POLO.
- The book refers to Chuong, Radiother Oncol 2024 for the SMART trial; the primary report is Parikh, IJROBP 2023. Both cited.

## Verify

1. Mayo 1969 (10.4 vs 6.3 months), GITSG 1981 (1-year about 40% vs 11%), ECOG E8282, GITSG doxorubicin (chapter).
2. GITSG 1988 SMF (1-year 41% vs 19%), ECOG 1985 (8.3 vs 8.2), FFCD/SFRO (8.6 vs 13), E4201 (11.1 vs 9.2; 71 eligible) (chapter).
3. SCALOP: 74 randomised; 15.2 vs 13.4 months (chapter).
4. LAP07: 442 and 269; 15.2 vs 16.5; local progression 32% vs 46%; treatment-free 6.1 vs 3.7 (chapter); RT 54 Gy/30 with capecitabine 1,600 mg/m²/day (from knowledge; check).
5. CONKO-007: 525 enrolled; about 335 randomised (chapter says 190 excluded); higher R0 and pCR, no PFS or OS difference (chapter, ASCO 2022 abstract); check for full publication and exact R0 rates.
6. Jefferson 63-70 Gy local failure 78% (chapter); Mayo 72% (chapter); GITSG 58% (chapter).
7. MGH IORT 150 patients (chapter); IORT dose 15 to 20 Gy (from knowledge).
8. Yovino 2011 IMRT less acute GI toxicity (chapter); Ben-Josef MTD 55 Gy, median 14.8 months, 12 of 50 resected (chapter).
9. Krishnan IJROBP 2016: BED10 over 70 Gy, median about 17.8 vs 15.0 months (from knowledge; note says "about 18 vs 15"; check).
10. Reyngold JAMA Oncol 2021: 119 patients, 75 Gy/25 or 67.5 Gy/15, median 18.4 months, 2-year OS 38%, LRF 18% (chapter); BED about 98 Gy (chapter).
11. Stanford: 77 patients, FFLP 84% at 12 months, late grade 3+ 9% (chapter). Herman 2015: 49 patients, late G2+ 11%, FFLP 78% (chapter). Petrelli 2017: 19 studies, 1-year LC 72% (chapter).
12. Herman 2015 constraints: duodenum/stomach/bowel V15 under 9 cm³, V20 under 3 cm³, V33 under 1 cm³; kidneys 25% at 12 Gy; liver 50% at 12 Gy; cord V8 under 1 cm³ (from knowledge; check against the protocol).
13. SMART (Parikh IJROBP 2023;117:799): 136 patients, 50 Gy/5, 2-year OS about 41% from diagnosis (chapter); "serious GI toxicity uncommon" (check exact grade 3+ rates); re-contouring within about 2 cm of PTV (practice description).
14. Pain relief 35 to 65% with EBRT (chapter); Rao PRO 2016 PROs (chapter).
15. Wong JAMA 2004 (neurolytic coeliac plexus block: pain better, no survival or overall QoL difference); Wyse JCO 2011 (early EUS-CPN lowered pain at 3 months) (from knowledge; check).
16. Coeliac plexus radiosurgery: 25 Gy single fraction; Hammer IJROBP 2022 phase 2 (from knowledge; check citation, numbers and any randomised report).
17. FOLFIRINOX 11.1 vs 6.8 months; MPACT 8.5 vs 6.7; NALIRIFOX NAPOLI-3 (11.1 vs 9.2, not quoted); erlotinib about 10 days (5.9 to 6.2 months; chapter); S0205 and CALGB 80303 negative (chapter); POLO PFS gain, no OS (from knowledge).
18. dMMR about 1% of PDAC.
19. India block: practice statements only; "handful of MR-linacs in India" (check current number).

## Reviewer check (independent reviewer, 21 Dec 2026)

Chapter 65 read once (not saved). Picture downloaded from S3, looked at: real axial and sagittal planning CT, matches the caption, no faces or brands; sha256 matches; licence "CC BY" in the PMC .json; Figure 4 caption in the article XML confirms abdominal compression, red/orange GTVs, violet ITV, 3 mm PTV (cyan), duodenum (pink).
Major corrections:
- SMART (item 13): the 41% 2-year OS is from SMART, not from diagnosis (from diagnosis 53.6%) (Chuong, Radiother Oncol 2024;191:110064). Toxicity now given exactly: no acute grade 3+ GI toxicity definitely attributed (Parikh, IJROBP 2023;117:799); 8.8% possibly or probably, including 2 postoperative deaths; late grade 3+ 0% definitely, 4.6% probably, 11.5% possibly; eligibility CA19-9 500 U/mL or less; caution with surgery after SMART. Block and card fixed.
- CONKO-007 (item 5): full report Fietkau, J Clin Oncol 2025;43:3266 (PMID 40802908). 525 enrolled, 495 induction (402 FOLFIRINOX), 336 randomised (169 CRT, 167 chemo); primary end point changed to overall R0: 25% vs 18% (NS); R0 among resected 69.4% vs 50.0% (P = .04); OS HR 0.94. pCR claim removed (not in the full abstract). Block, question, card, summary fixed.
- Coeliac plexus radiosurgery (item 16): Hammer, IJROBP 2022;113:588 is a single-arm proof-of-concept study with 18 evaluable patients (84% less pain at 3 weeks, grade 1-2 toxicity only); "Israeli" removed; later international phase 2 (EClinicalMedicine 2026 QoL analysis) and a 2025 meta-analysis of 4 small RCTs noted.
- India block (item 19): unverified "handful of MR-linacs" removed; rewritten with Lewis, Indian J Cancer 2021;58:532 (TMC survey: 37% practised pancreatic SBRT); Thakur, J Gastrointest Cancer 2025;56:208 (PGIMER 20-patient randomised pilot, SBRT vs CRT); Alam, J Cancer Res Ther 2025;21:1000 (TMC Varanasi, 29 patients).
- Herman 2015 (item 11): 49 patients, late grade 2+ 11%, 1-year FFLP 78%, 4 R0 resections confirmed (Cancer 2015;121:1128). Constraint values (item 12) not in the abstract; still from knowledge.
- b-pl-support last sentence reworded (was close to the chapter's QoL sentence).
BED table recalculated: all eight values correct.
Confirmed against the chapter: Mayo, GITSG 1981/1985/1988, E8282, ECOG 1985, FFCD/SFRO, E4201, SCALOP, LAP07, Jefferson, Mayo 72%, MGH IORT, Yovino, Ben-Josef, Stanford, Petrelli, Reyngold, Rao PRO, erlotinib, S0205, CALGB 80303, RTOG 0411.

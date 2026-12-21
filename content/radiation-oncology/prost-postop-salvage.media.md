# Media plan: prost-postop-salvage (topic 3 of 3, chapter 73, Perez & Brady 8e)

The coverage map for the whole chapter is in prost-risk-definitive.media.md.

## Media per section

- `h-ps-risk`: none. Trial table.
- `h-ps-artsrt`: none. Trial table and algorithm.
- `h-ps-salvage`: 1 picture, `b-ps-node-image` (salvage pelvic IMRT with PSMA-positive node boost).
- `h-ps-tech`: none placed. Wanted later: a CC BY prostate-bed CTV atlas figure (axial CT at the anastomosis and at the SV remnant level).

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| prostate-salvage-pelvic-node-boost | https://pmc-oa-opendata.s3.amazonaws.com/PMC13604606.1/cancers-18-02919-g007.webp | Pelvic radiotherapy with dose escalation to a PSMA-positive lymph node (Figure 7) | Plan: Cancers (Basel) 2026;18(18):2919, CC BY 4.0, via PMC | a1b5f85e3a9ead34d3d062604e9447cf1b9cdf988493e1a1ae019a8e1ed024c6 |

## Book vs newer sources

1. Adjuvant vs salvage: the 8e authors favour adjuvant RT with ADT for the highest-risk men and criticise RADICALS, RAVES and GETUG-AFU 17. Current guidelines (AUA/ASTRO/SUO, EAU, NCCN) make early salvage the default and keep adjuvant RT for pN1 or Gleason 8-10 with pT3-4 (Tilki 2021). The note teaches the guideline position and gives the book's critique.
2. RADICALS-HD (Lancet 2024) and full SPPORT results (Lancet 2022) are newer than the chapter's discussion.
3. The 8e calls the nomogram "Stephenson"; the update cited is Tendulkar JCO 2016, named as such.

## Verify

1. SWOG 8794: 425 men; 10-year MFS 71% vs 61%, OS 74% vs 66% (8e).
2. EORTC 22911: 1,005 men; 10-year bPFS 60.6% vs 41.1% (8e).
3. ARO 96-02: 388 men; 10-year PFS 56% vs 35% (8e).
4. RADICALS-RT: 1,396 men; 5-year bPFS 85% vs 88%; urethral stricture and incontinence worse with ART.
5. RAVES: 333 men; FFBP about 86% vs 87%; grade 2+ GU 70% vs 54%.
6. GETUG-AFU 17: 424 men; 5-year EFS 92% vs 90%; late grade 2+ GU 39% vs 22%.
7. ARTISTIC: 2,153 men; EFS HR about 0.95.
8. Tilki Lancet Oncol 2021: ART lower all-cause mortality in pN1 or GG4-5 with pT3/4.
9. Tendulkar 2016: 2,460 men; 71/63/54/43/37% by PSA band; 10-year DM 9% to 37% (8e).
10. EMPIRE-1: 3-year EFS about 75.5% vs 63.0%.
11. RTOG 9601: 760 men; 12-year OS 76.3% vs 71.3%; PCSM 5.8% vs 13.4%; Dess secondary analysis (PSA ≤0.6 no OS gain, more other-cause deaths).
12. GETUG-AFU 16: 743 men; 5-year PFS 80% vs 62% (8e); 10-year MFS update (Carrie 2019).
13. SPPORT: 1,716 men; 5-year FFP 70.9%, 81.3%, 87.4%.
14. RADICALS-HD: about 2,800 men; none vs 6 months no MFS gain; 24 vs 6 months HR about 0.77.
15. SAKK 09/10: 350 men; 64 vs 70 Gy (Ghadjar JAMA Oncol 2021).
16. NRG-GU003: 62.5 Gy/25 vs 66.6 Gy/37 (Buyyounouski JCO 2024).
17. King dose-response about 2% per Gy (8e).
18. Prostate-bed CTV borders (NRG 2021 update); inferior 8-12 mm below VUA.
19. Salvage after primary RT: 5-year RFS 50-60% by modality (8e Table 73.1 meta-analysis).

## Reviewer check (21 Dec 2026)

- Verify 15 SAKK 09/10: clinical outcome paper is Ghadjar, Eur Urol 2021;80:306-315 (the 8e reference); block and question reference corrected from "JAMA Oncol".
- Verify 16 NRG-GU003: Buyyounouski, JAMA Oncol 2024;10(5):584-591 (8e reference); corrected from "JCO".
- Verify 1-14, 17-19 rechecked against the 8e text and the trial reports; numbers stand (SWOG 8794 74% vs 66%; EORTC 22911 60.6% vs 41.1%; ARO 96-02 56% vs 35%; RADICALS-RT 85% vs 88%; RAVES grade 2+ GU 70% vs 54%; GETUG-AFU 17 EFS 92% vs 90%; ARTISTIC HR 0.95; Tendulkar 71/63/54/43/37%; RTOG 9601 76.3% vs 71.3%; SPPORT 70.9/81.3/87.4%; RADICALS-HD 24 vs 6 months HR 0.77).
- Picture `prostate-salvage-pelvic-node-boost`: downloaded, sha256 matches, CC BY, 1599 x 789, matches caption (patient's right node on image left), no faces or brands.

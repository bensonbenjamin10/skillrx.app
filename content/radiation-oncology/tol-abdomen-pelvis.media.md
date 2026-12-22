# Media plan: tol-abdomen-pelvis (topic 4 of 4, chapter 12 Late Effects, QUANTEC, and HyTEC, Perez & Brady 8e)

Coverage map for the whole chapter: see tol-dvh-ntcp.media.md.

## Media per section

- `h-tol4-liver`: none placed. Wanted later: CC BY CT of focal liver reaction after SBRT, or a liver SBRT DVH showing the 700 cm³ rule.
- `h-tol4-bowel`: none placed. Wanted later: bowel-bag versus individual-loop contours on axial CT (CC BY atlas).
- `h-tol4-kidney`: none; table carries it.
- `h-tol4-pelvis`: none placed. Wanted later: prostate IMRT rectal DVH or spacer gel MRI (CC BY).

## Drafting notes (builder, 22 Dec 2026)

Numbers checked against existing notes: liver mean 30-32/28 Gy (adrenal-acc-adjuvant-rt, renal-mets-utuc, pancrt-adjuvant-neoadjuvant); 700 cm³ rules (adrenal-pheo-mets-sbrt TG-101 19.2/21 Gy; hepbil-hcc-sbrt-protons RTOG 1112 15 Gy); kidneys mean 15-18 Gy and V12/V20/V23/V28 (adrenal, renal-mets-utuc, gastric, rps); TG-101 cortex 16/17.5 Gy (adrenal-pheo); bowel loops 120 and bag 195 cm³ (cx, rectal, vulva, bladrt, pancrt, prost); whole stomach 45 Gy (renal-mets-utuc); rectum V50-V75 and bladder RTOG 0415 (prost-risk-definitive, prostlr-ebrt-sbrt); penile bulb mean-to-95% 50 Gy (prost-risk-definitive, prostlr-ebrt-sbrt); PARCER (cx notes).

## Verify

1. Book misprint: the 8e prose gives the bowel-bag limit as V45 < 165 mL; its own Table 12.11 and QUANTEC (Kavanagh 2010) give 195 cm³. 195 used.
2. Book inconsistency: the 8e "Recommended limits" sentence gives whole-liver 28 Gy for metastases and 30 Gy for primary liver cancer, the reverse of its partial-liver sentence and of the logic that cirrhotic livers tolerate less. Written as about 28 Gy (primary) to 30 Gy (metastases); check against Pan 2010.
3. QUANTEC liver means <30-32/<42 (healthy) and <28/<36 (CP-A/HCC); SBRT mean <13/18 (primary, 3/6 fx), <15/20 (metastases); 700 cm³ ≤15-17 Gy <13%; HyTEC 5% G3 enzymes at mean about 12 Gy (chapter). Whole liver 21 Gy in 3 Gy fractions; 10% at 33 Gy in 1.5 Gy fractions (chapter).
4. TG-101 liver 700 cm³ 9.1/19.2/21 Gy (19.2/21 match adrenal note; 9.1 from memory).
5. ASTRO HCC 2022 caution above Child-Pugh B7 (as in hepbil-hcc-sbrt-protons table: "not recommended" for 3 fractions in B7).
6. PENTEC SOS 2%/6.1%/14.5% at 0/10/20 Gy (chapter).
7. Stomach whole-organ <45 Gy <7% ulcer; EORTC Hodgkin 3% vs 12% after surgery (chapter).
8. TG-101 GI table: stomach and duodenum 12.4/22.2/32 Gy max, jejunum 15.4/25.2/35, colon and rectum 18.4/28.2/38 with volume limits: from memory, check against Benedict 2010 Table III.
9. QUANTEC kidney mean <15-18/<28 Gy, V12 55%, V20 32%, V23 30%, V28 20% (chapter). PENTEC kidney 8.5/10.2/14.5 Gy, WAI 4%/1%, TBI 8%/<3%, cisplatin and ifosfamide volumes (chapter). TBI dose rate ≤6 vs ≥10 cGy/min (chapter). TG-101 cortex 8.4 Gy single fraction from memory.
10. QUANTEC rectum V50-V75; HyTEC rectum max 35-38 Gy (chapter); RTOG 94-06 cardiovascular disease (chapter).
11. Bladder: RTOG 0415 V65-V80; whole-bladder Dmax <65 Gy <6% (chapter table); HyTEC bladder V(Rx) <5-10 cm³, urethra Dmax <38-42 Gy <20% (chapter table). The 8e says RTOG 0415 advised an empty bladder; left out because many centres simulate with a comfortably full bladder, and the note instead asks for consistent filling.
12. Penile bulb: mean to 95% <50 Gy and D90 <50 Gy <35%; D60-70 <70 Gy <55% (chapter Table 12.11; prose links D60-70 to <35%: table used). 117-man randomised trial (author not named in the chapter; not added).

## Review (22 Dec 2026, independent reviewer)

- 1: confirmed: chapter prose 165 mL, its Table 12.11 195 mL; QUANTEC (Kavanagh 2010) 195 cm³. Kept.
- 2: the chapter states whole liver 28 Gy for metastases and 30 Gy for primary cancer. Unable to check Pan 2010 directly, so the split was removed: the row now reads 28 to 30 Gy in 2 Gy fractions (lower end in a diseased liver), 21 Gy in 3 Gy fractions. "Twice daily" removed from the 33 Gy row (chapter says 1.5 Gy fractions only).
- 4, 9: TG-101 critical volumes: 2023 correction gives liver 700 cm³ 9.1/17.4/21 Gy and renal cortex 200 cm³ 8.4/14.4/17.5 Gy; the 2010 table printed 19.2 and 16 Gy for 3 fractions. Fixed in b-tol4-liver-sbrt, b-tol4-kidney-limits, q-tol-liver-sbrt, c-tol4-700, c-tol4-cortex and the summary, each naming the corrected and 2010 values. Mean-dose SBRT rule now credited to QUANTEC (Pan 2010), as in the chapter table.
- 8: TG-101 GI table verified against the full TG-101 table: stomach 10 cm³ 11.2/16.5/18, max 12.4/22.2/32; duodenum 5 cm³ 11.2/16.5/18, max 12.4/22.2/32 (10 cm³ 9/11.4/12.5, not shown); jejunum-ileum 5 cm³ 11.9/17.7/19.5, max 15.4/25.2/35; colon and rectum 20 cm³ 14.3/24/25, max 18.4/28.2/38. 5-fraction volume limits also match a published 5-fraction table (Radiat Oncol 2016, s13014-016-0760-1). No change needed.
- 3, 5-7, 10-12 match the chapter.

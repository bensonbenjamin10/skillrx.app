# Media plan: kidney stones, types, renal colic, work-up and prevention (ch. 318, topic 1 of 1)

One line per level-1 section: the media it wants, or none and why. 1 picture placed. One active lesson
(`b-stn-lesson`, renal colic to prevention), the only one in chapter 318.

- `h-stn-types`: wanted, not placed: urine microscopy of cystine (hexagonal) or struvite (coffin-lid) crystals
  (kind: micrograph). Europe PMC search failed (503/500) on 15 Dec; search again.
- `h-stn-colic`: one picture placed after `b-stn-imaging`: coronal non-contrast CT with bilateral renal pelvic stones
  and hydronephrosis (`b-stn-ct-image`). Teaches that stones are bone-bright on NCCT and what obstruction looks like.
  A ureteric stone at the VUJ would teach better if found later.
- `h-stn-workup`: none. A 24-hour urine is a table; a picture would be decorative.
- `h-stn-prevent`: none. Advice and drugs; the table carries it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| stones-bilateral-ct-kub | https://pmc-oa-opendata.s3.amazonaws.com/PMC13685014.1/cureus-0018-00000116630-i02.webp | Coronal CT KUB: bilateral large kidney stones with hydronephrosis (Figure 2) | CT: Cureus 2026;18(9):e116630, CC BY 4.0, via PMC | a38b967d9276c84c0b2c3db484a70736e873fcf3bbef84a507b416ec1b258276 |

Licence checked from PMC13685014.1.json: `license_code` "CC BY". 1600 x 2113 px. No faces or brand names.

## Drafting notes (builder, 15 Dec 2026)

- Source: Harrison's 21e ch. 318; `source.pages` is the whole chapter, 2368 to 2372. No block-level pages.
- Tuning: 4 sections, 41 blocks, 8 questions (2, 3, 1, 2 per section), 18 cards (5, 5, 4, 4), 1 picture, 1 lesson.
- Guidelines: EAU Urolithiasis 2025; AUA Medical Management of Kidney Stones (2014, amended 2019); AUA/Endourological
  Society Surgical Management of Stones 2016. The brief mentioned an AUA 2025 medical management update: not cited
  because I could not confirm its content; reviewer to check and add if it exists.

## Verify

1. Prevalence "roughly 1 in 10" and recurrence "30 to 50% within 5 to 10 years".
2. Stone type shares (CaOx 70 to 80, CaP 10 to 15, uric acid 5 to 10, struvite 1 to 5, cystine about 1%).
3. EAU 2025 imaging wording: ultrasound first where available, low-dose NCCT to confirm; pregnancy ultrasound, then
   MRI, then low-dose CT.
4. MET thresholds: EAU distal stones over 5 mm; AUA distal stones 10 mm or less; observation 4 to 6 weeks.
5. Spontaneous passage wording (4 mm or less mostly pass; above 10 mm few).
6. Kidney stone treatment by size (SWL/RIRS under 10 mm, 10 to 20 mm either, PCNL over 20 mm).
7. 24-hour urine cut-offs (calcium 250/300 mg or 4 mg/kg; oxalate 40 to 45; citrate 320; uric acid 750 to 800).
8. Fluid: urine 2.5 L/day (AUA); "high fluid roughly halved recurrence" (Borghi 1996 trial).
9. Borghi NEJM 2002;346:77-84 diet trial ("about half").
10. NOSTONE (Dhayat, NEJM 2023): no significant benefit of hydrochlorothiazide; AUA thiazide wording.
11. Uric acid alkalinisation target pH 6.0 to 6.5; cystine pH about 7.0 or higher and urine 3 L or more.
12. India stone belt states and the Ganesamoni and Singh 2012 chapter citation (title, book, publisher).
13. Lumasiran and nedosiran approval for primary hyperoxaluria.

## Verified (reviewer, 15 Dec 2026)

- AUA guidelines updated: Medical Management of Kidney Stones: AUA Guideline (2026), J Urol, released 30 Jul 2026
  (urine 2.5 L/day and thiazide for recurrent calcium stones with high urine calcium unchanged; allopurinol for
  recurrent CaOx with high urine uric acid). Surgical Management of Kidney and Ureteral Stones: AUA Guideline (2026),
  released Nov 2025: MET with alpha-blockers for distal ureteric stones 10 mm or less (about 30 days), drain an
  obstructed infected kidney by stent or nephrostomy, ultrasound first in pregnancy. FIXED: all citations of the
  2014/2019 and 2016 AUA guidelines now cite the 2026 versions; "The AUA advises" 24-h urine wording generalised.
- 3, 4, 6: EAU 2025 pocket guideline confirmed (US primary, NCCT to confirm; pregnancy US, MRI, low-dose CT; MET for
  distal stones over 5 mm; kidney stones under 10 mm SWL/RIRS, 10–20 mm SWL or endourology, over 20 mm PCNL).
- 11: FIXED. EAU: uric acid prevention pH 6.2–6.8, dissolution 7.0–7.2; cystine pH 7.5–8.5 and at least 3 L.
  Table, highlight and card now give 6.2–6.8 (prevent) and 7.0–7.2 (dissolve); cystine "above 7.0 (EAU 7.5 or higher)".
- Indinavir CT-invisible claim narrowed to indinavir only.
- 8–10: Borghi 2002 NEJM 346:77-84 (20% vs 38% at 5 years); NOSTONE Dhayat NEJM 2023: no benefit of HCTZ. Kept.
- 1, 2, 5, 7, 12, 13: standard figures; kept (AUA 2026 cites recurrence 20–67% at 5–10 years, compatible).

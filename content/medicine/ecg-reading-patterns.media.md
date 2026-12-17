# Media plan: ecg-reading-patterns (chapter 240, one topic: the ECG reading routine, axis, hypertrophy and patterns)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 2 pictures placed
(open licence, CC BY), no video. This topic holds chapter 240's one active lesson (`b-ecg-lesson`, reading one ECG in a
dialysis patient through the routine, then acting on hyperkalaemia), closing the last section.

- `h-ecg-routine`: none. The paper table and the numbered routine teach the method; a generic normal ECG would be
  decorative. A labelled normal complex (P, PR, QRS, ST, T, QT) drawn as our own schematic would help MBBS readers;
  not drawn in this run.
- `h-ecg-axis`: none placed. An LVH-with-strain ECG and an RBBB/LBBB pair would teach; the open-licence LVH tracing
  found (PMC13662395, Fig 1) mixed LVH with Q waves, ST-T change and a long QTc, so it would confuse. Candidate for a
  later run.
- `h-ecg-ischaemia`: one picture. `b-ecg-peri-image`, after `b-ecg-mimics`: acute pericarditis with ST elevation
  across inferior and lateral leads (arrows) and low precordial voltage. Why: "more than one territory, no reciprocal
  change" is a visual call. Territories and STEMI ECGs are pictured in the STEMI note, so none repeated here.
- `h-ecg-metabolic`: one picture (reused). `b-ecg-k-image`, after `b-ecg-lytes`: peaked T waves with bradycardia.
  Why: the tent-shaped T is the first hyperkalaemic sign and is learnt by sight. Same file as `lytes-potassium`
  (`b-k-peaked-image`); title and credit copied exactly per the reused-picture rule.

## Pictures to import

| Library id | S3 file URL | Title | Credit | sha256 |
|---|---|---|---|---|
| ecg-pericarditis-diffuse-ste | https://pmc-oa-opendata.s3.amazonaws.com/PMC13090043.1/cureus-0018-00000105459-i01.jpg | ECG of acute pericarditis: diffuse ST elevation with low precordial voltage (Figure 1) | ECG: Cureus 2026;18(3):e105459, CC BY 4.0, via PMC | c3ad54d64ef6ecafdb04ece67aa8469bbc9799cf45a3e50e740e9f987696e6d8 |
| lytes-hyperkalaemia-peaked-t-ecg (already in the library from lytes-potassium; reuse, do not re-import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13708270.1/cureus-0018-00000116978-i01.webp | Hyperkalaemia ECG with bradycardia and peaked T waves (Figure 1) | ECG: Cureus 2026;18(9):e116978, CC BY 4.0, via PMC | 172f065e0cda93a925462eafbc70645e1bf6ba1ef166e9b500be4648bad92172 |

Licences checked on the PMC open-data JSON: both `license_code` "CC BY". Sizes 750 x 368 and 1600 x 898. No names,
brands or faces. The pericarditis tracing is modest in resolution and the ST elevation is mild: the reviewer should
confirm on the contact sheet that it reads well on a phone, and drop it if not.

## Drafting notes (author, 15 Dec 2026)

- Source: Harrison's 21e, chapter 240 (pages 1824 to 1831, the whole chapter range). Own words; no block-level pages,
  figures or quotations. One topic because the chapter is 8 pages.
- Overlap kept small: STEMI thresholds, territories, equivalents and Sgarbossa stay in `stemi` (named in
  `b-ecg-evolution`); hyperkalaemia treatment in `lytes-potassium`; long QT syndromes in `arrest-scd-causes`.
- Tuning: 4 sections, 39 blocks, 8 questions (2, 2, 1, 3), 17 cards, one lesson of 5 steps and 6 minutes.
  Warm-up: `q-ecg-axis`, `q-ecg-hyperk`, each asked after its last teaching block.

## Verify

1. QTc upper limits "about 450 ms men, 460 ms women" (AHA/ACCF/HRS 2009 standardisation) and normal axis minus 30 to
   plus 90 (some texts use plus 100).
2. Cornell thresholds (over 28 mm men, over 20 mm women) and Sokolow-Lyon over 35 mm.
3. Fourth Universal Definition Q-wave criteria as summarised (40 ms or QS; 20 ms or more in V2 and V3; exact
   lead-specific thresholds in the document).
4. Low voltage definition (under 5 mm all limb leads, under 10 mm all chest leads).
5. Brugada type 1: coved ST elevation of 2 mm or more in V1 or V2.
6. Torsades risk: QTc over 500 ms or an increase over 60 ms.
7. NTEP 2021 DR-TB: ECG monitoring with bedaquiline/delamanid; stopping rule "QTcF over 500 ms" as written in the
   India block (check the exact action: hold the QT drugs vs stop bedaquiline only).
8. Calcium dosing in the lesson: calcium gluconate 10% 30 mL or calcium chloride 10% 10 mL (UK Kidney Association 2023).
9. Amiodarone: QT prolongation common but torsades rare.

## Review (reviewer agent, 17 Dec 2026)

Pictures looked at (downloaded from S3; sha256 and sizes match the table). `b-ecg-peri-image`: arrows on II, III, aVF
and V3 to V6, small chest-lead QRS; the source figure says sinus rhythm, low precordial voltage, ST elevation in those
leads, and the case CT shows a moderate effusion, so the caption holds. The ST elevation is mild but visible: kept.
`b-ecg-k-image`: circled peaked T waves are in V4 and V3, rate slow; source is a BRASH case (AKI on CKD, digoxin), so
the caption holds. Title and credit match `lytes-potassium` exactly.

Verify list:
1. Confirmed: AHA/ACCF/HRS 2009 QTc prolonged at 450 ms or more (men) and 460 ms or more (women); normal axis minus 30
   to plus 90.
2. Confirmed as written (Sokolow-Lyon 35 mm; Cornell over 28 mm men, over 20 mm women). Some sources write
   Sokolow-Lyon as "35 mm or more"; left as is.
3. **Fixed.** Fourth Universal Definition (Thygesen, Circulation 2018): Q wave 30 ms or more and 0.1 mV deep, or QS,
   in two contiguous leads of a group (I, aVL; II, III, aVF; V4 to V6); in V2 and V3 any Q over 20 ms or a QS. The
   note said 40 ms (the older textbook figure). Block `b-ecg-qwave` and card `c-ecg-qwave` corrected.
4. Confirmed (standard definition).
5. Confirmed (Brugada type 1: coved ST elevation of 2 mm or more in one or more right precordial leads).
6. Confirmed (AHA 2010 scientific statement on drug-induced torsades: QTc over 500 ms or a rise over 60 ms).
7. Confirmed against NTEP "Management of ADR" (tbcindia.mohfw.gov.in): QTcF over 500 ms on two ECGs, hold all
   QT-prolonging drugs (bedaquiline, fluoroquinolone, clofazimine, delamanid), correct K, Mg and Ca, repeat ECG,
   reintroduce one by one. "Held" is right.
8. Confirmed: UK Kidney Association 2023 and consistent with `lytes-potassium` (30 mL 10% gluconate or 10 mL 10%
   chloride).
9. Confirmed (amiodarone prolongs QT; torsades uncommon).

Other fixes: `q-ecg-rate` option B's why-it-felt-right was garbled ("per 100 seconds of thinking"); rewritten. Lesson
step `st-rate` option 36's why was arithmetically wrong (1500/6 is 250); rewritten. STEMI thresholds, territories
and Sgarbossa are not taught here; `stemi` holds them (J-point 1 mm; V2-V3 2 mm men 40 or over, 2.5 mm under 40,
1.5 mm women, per 4th UDMI and ESC 2023 ACS), and nothing in this note contradicts them. Consistent with
`lytes-potassium` (calcium dose, insulin duration 4 to 6 h) and `af-mechanisms-rhythm`. Bazett direction (over-
corrects at fast rates) confirmed.

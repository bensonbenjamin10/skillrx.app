# Media plan: as-treatment (topic 2 of 2: Aortic stenosis, when to replace the valve, and how)

Harrison's 21e ch. 261, pages 1978-1985. 1 picture placed. This topic holds the chapter's one active lesson
(`b-ast-lesson`, "From breathlessness to a new valve": need for a valve, route, planning CT, heart block after TAVI,
follow-up; 5 steps, 6 minutes).

- `h-ast-when`: none. Indications are a decision list; a table carries them.
- `h-ast-asymptomatic`: none. A trial table teaches it; a Kaplan-Meier figure from EARLY TAVR would need its
  journal's permission (NEJM is not open licence).
- `h-ast-how`: one picture. `b-ast-tavi-ct-image`, after `b-ast-workup`: pre-TAVI CT showing the calcified valve,
  annulus sizing, the aorta and the iliofemoral route. Why: shows what the planning scan measures. A TAVI
  deployment fluoroscopy image was considered; the candidates found showed device brand names or were not open
  licence.
- `h-ast-medical`: none. Treatment advice is prose; no picture teaches it.

## Pictures to import

| Library id | S3 file | Title | Credit | sha256 |
|---|---|---|---|---|
| as-tavi-planning-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13608134.1/life-16-01527-g004.webp | Pre-TAVI CT: calcified tricuspid valve, annulus sizing, and the aortic and iliofemoral route (Figure 4) | CT: Life (Basel) 2026;16(9):1527, CC BY 4.0, via PMC | d34301a758ae03921b8c07da436e156c1b0744f634fe9f0eb237b33c3a6fffd6 |

Licence checked in the article's S3 .json (`license_code` "CC BY"). Size 1600x1120.

## Drafting notes (builder, 14 Dec 2026)

- Own words, from knowledge of the chapter and the named guidelines; no block-level pages.
- Tuning: 8 questions (1, 2, 3, 2 per section), 17 cards (4, 4, 5, 4), 1 picture, 1 lesson of 5 steps and 6 minutes.
  Warm-up `q-ast-indication`, `q-ast-choice`.

## Verify

1. ESC/EACTS 2025: early intervention in asymptomatic severe high-gradient AS with normal LVEF and low procedural
   risk as an alternative to surveillance (class IIa?), and TAVI favoured from age 70 (lowered from 75 in 2021).
2. Very severe AS threshold for early intervention: written "around 5 m/s or more"; ESC 2021 used 5.5 m/s, ACC/AHA
   2020 5 m/s; confirm ESC 2025.
3. LVEF thresholds in asymptomatic AS (ESC under 55%; ACC/AHA progressive fall below 60% on serial studies) and BNP
   "more than three times normal".
4. Trials: RECOVERY (Kang, NEJM 2020; n=145), AVATAR (Banovic, Circulation 2022; n=157), EARLY TAVR (Généreux, NEJM
   2024; n=901; 26.8% vs 45.3%; about 87% of surveillance arm converted), EVOLVED (Loganath, Lancet; n=224;
   primary outcome not significant, fewer unplanned AS admissions; check publication year, written 2024).
5. ACC/AHA 2020 age bands (SAVR under 65, either 65 to 80, TAVI over 80) and mechanical valve under 50.
   ESC mechanical valve "under about 60".
6. Complication comparison TAVI vs SAVR (pacemaker, paravalvular leak more with TAVI; AF, bleeding, AKI more with
   SAVR; stroke similar) per PARTNER 3 and Evolut Low Risk.
7. Antithrombotic after TAVI: lifelong single antiplatelet if no indication for anticoagulation; anticoagulant alone
   with AF (POPular TAVI).
8. India block: LANDMARK trial (Baumbach, Lancet 2024) non-inferiority of the Indian-made balloon-expandable valve;
   PM-JAY coverage of valve replacement stated generally (not checked against the current package list); "TAVI has
   little evidence in rheumatic valves".
9. Pregnancy advice (treat before conception if symptomatic, low LVEF or abnormal exercise test) per ESC 2025 VHD
   and ESC 2018 pregnancy guidelines.

## Reviewer verification (14 Dec 2026, separate reviewer agent)

- 1: Confirmed. ESC/EACTS 2025: intervention should be considered (IIa, A) in asymptomatic severe high-gradient AS
  with LVEF 50% or more as an alternative to close surveillance if procedural risk is low; TAVI recommended (I, A) from
  age 70 with tricuspid valve and suitable transfemoral anatomy (was 75); SAVR under 70 at low risk. Sources: PCR
  online ESC 2025 summary; Rev Esp Cardiol 2025 editorial; EMJ congress feature. "(class IIa)" added to the text.
- 2: FIXED wording. ESC very severe: Vmax over 5.0 m/s or mean gradient 60 mmHg or more (IIa); ACC/AHA 2020 5 m/s
  or more. Signals list now names both.
- 3: Confirmed (ESC LVEF under 50% class I, under 55% IIa; BNP over 3 times age- and sex-corrected normal; progression
  0.3 m/s a year or more).
- 4: Confirmed RECOVERY 145, AVATAR 157, EARLY TAVR 901 (26.8% vs 45.3%). EVOLVED is JAMA 2025;333(3):213-21
  (Loganath K; online Oct 2024), not Lancet: 224 patients, primary HR 0.79 (P = .44); unplanned AS admissions 6% vs
  17%. No journal named in the note, so no JSON change.
- 7: Confirmed. ESC 2025: lifelong SAPT after TAVI without an OAC indication (I, A); DAPT not recommended.
- 5, 6, 8, 9: consistent with ACC/AHA 2020 and the PARTNER 3/Evolut Low Risk results; LANDMARK (Baumbach, Lancet
  2024) non-inferiority confirmed. Still uncertain: ESC 2025 exact mechanical-valve age (written "about 60", ESC 2021
  value); PM-JAY package list not checked line by line (stated generally).
- Cross-topic check: thresholds, LFLG pathway and exercise-test wording agree with `as-diagnosis`.

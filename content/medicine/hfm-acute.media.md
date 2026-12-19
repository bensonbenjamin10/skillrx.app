# Media plan: hfm-acute (topic 1 of 2, Harrison's 21e ch. 258, Heart Failure: Management)

One line per level-1 section: what media it has, or none and why (`docs/agents/content-media.md` §1). 0 pictures
placed. This topic holds the chapter's one active lesson (`b-hfma-lesson`, a warm and wet patient from the emergency
room to discharge: profile, dose, 2-hour urine sodium, creatinine bump, discharge order).

- `h-hfma-profile`: none placed. The four profiles are a 2 x 2 grid that a Decode-style schematic would show well
  (own drawing, origin `own`: x axis congestion, y axis perfusion, signs and first move in each box); no open-licence
  picture teaches it better than the table. Diagnosis images (CXR of pulmonary oedema, B-lines) belong to ch. 257.
- `h-hfma-decongest`: none. The diuretic escalation is an algorithm block; a picture would repeat it.
- `h-hfma-cold`: none. Drug actions are a table; a device photo of mechanical support would be decorative.
- `h-hfma-discharge`: none; the active lesson is the interactive element here.

## Drafting notes (builder, 14 Dec 2026)

- Source: Harrison's 21e ch. 258, `source.pages` 1940 to 1953 (whole chapter). No block-level pages, figures or
  quotations. Diagnosis and EF categories are left to ch. 257 (`hf-pathophysiology`, `hf-diagnosis`); `b-hfma-intro`
  points there.
- Tuning: 4 sections, 39 blocks, 9 questions (2, 3, 2, 2), 18 cards (5, 5, 4, 4), 1 lesson of 5 steps, 6 minutes,
  closing its section. Warm-up `q-hfma-profile`, `q-hfma-urine-na`.

## Verify

1. ESC 2021 diuretic thresholds: spot urine Na 50 to 70 mmol/L at 2 h, urine output 100 to 150 mL/h over 6 h; naive
   dose 20 to 40 mg IV; 1 to 2 times the oral dose; maximum "about 400 to 600 mg a day" in the algorithm node.
2. ESC 2021 IV vasodilator when SBP above 110 mmHg (class IIb); avoid below 90.
3. Inotrope and vasopressor dose ranges in `b-hfma-inotropes` (dobutamine 2 to 20, milrinone 0.375 to 0.75,
   levosimendan 0.05 to 0.2, noradrenaline 0.05 to 0.5 mcg/kg/min); levosimendan metabolite about a week.
4. STRONG-HF figures 23.3% to 15.2% at 180 days; visits at 1, 2, 3, 6 weeks; ESC 2023 class I.
5. DanGer Shock (2024) result and complications; ECLS-SHOCK and IABP-SHOCK II neutral.
6. ADVOR acetazolamide 500 mg IV daily; CLOROTIC hydrochlorothiazide; SODIUM-HF as the salt-restriction trial.
7. Morphine "linked to more ventilation and deaths in registries" (ADHERE, ESC 2021 wording: not routine).
8. India block: "about a decade younger" (THFR, NHFR) and "high death rates in months after discharge, low GDMT use
   linked to worse survival" kept qualitative; the three drugs named as on NLEM 2022 (check dobutamine and GTN).
9. Discharge weight rule "2 kg in 3 days" (common teaching; ESC patient advice).

## Reviewer check (14 Dec 2026, separate agent)

Confirmed against ESC 2021 HF guidelines, ESC 2023 focused update, ACC/AHA/HFSA 2022 and the trial reports:
items 1 (urine Na 50 to 70 mmol/L at 2 h, 100 to 150 mL/h over 6 h, naive 20 to 40 mg, 1 to 2 times oral dose,
maximum about 400 to 600 mg/day), 2 (SBP above 110, class IIb), 3 (dobutamine, milrinone, levosimendan ranges as in
the ESC 2021 inotrope table), 4 (STRONG-HF, Lancet 2022: 15.2% vs 23.3% at 180 days, visits at 1, 2, 3, 6 weeks; ESC
2023 class I), 5 (DanGer Shock NEJM 2024, 180-day mortality; ECLS-SHOCK NEJM 2023 and IABP-SHOCK II neutral), 6 (ADVOR
500 mg IV daily; CLOROTIC hydrochlorothiazide), 7 (ESC 2021: morphine not routine), 8 (NLEM 2022 lists furosemide,
glyceryl trinitrate, dobutamine, noradrenaline: checked in the NLEM 2022 PDF), 9 kept as patient advice.

Fixed: noradrenaline dose range removed (ESC 2021 table gives 0.2 to 1.0 mcg/kg/min, practice lower; now "titrated
to blood pressure and perfusion"); card `c-hfma-second-site` wrongly tied metolazone to CLOROTIC (it tested
hydrochlorothiazide); `q-hfma-shock` references now cite ECLS-SHOCK instead of the 2023 ESC update (which does not
address shock).

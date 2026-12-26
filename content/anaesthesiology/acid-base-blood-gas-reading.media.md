# Media plan: Reading a blood gas (Morgan & Mikhail 7e, chapter 50)

- `h-ab-basic`: none. Sampling and the six steps are lists.
- `h-ab-comp`: none. The rules are a table, with one gas worked in full.
- `h-ab-met`: `b-ab-gapfig` (Gamblegram: normal plasma and high-gap acidosis).
- `h-ab-rest`: none. The decision is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| anion-gap-gamblegram-ketoacidosis | https://pmc-oa-opendata.s3.amazonaws.com/PMC12087673.1/cureus-0017-00000082585-i01.jpg | Gamblegram: normal plasma and high-gap acidosis | Chart: Cureus 2025;17(4):e82585, CC BY 4.0, via PMC | 087007d975b6c650d74d91555121093256cc9ab3ef0b021b3a70ae691bc14b7a |

## Drawings wanted

- Compensation map: pH against PaCO2 with bands for the six simple disorders. After `b-ab-rule`.

## Coverage map

- Normal values, six steps, false gas, base excess, oxygen gap -> `h-ab-basic`
- Compensation, mixed disorders, a worked gas, the ventilator in ketoacidosis -> `h-ab-comp`
- Anion gap, albumin, osmolar gap, delta ratio, strong ion difference, urine gap, lactate, bicarbonate -> `h-ab-met`
- Metabolic alkalosis, respiratory disorders, old carbon dioxide retainer, India -> `h-ab-rest`
- Temperature correction of gases on bypass -> the cardiac surgery note; ketoacidosis treatment -> the endocrine note
- Active lesson -> left out: the algorithm carries the decision
- Added 26 Dec 2026: one idea, taking the sample -> `h-ab-basic`; new or old respiratory acidosis -> `h-ab-comp`; what the gap is, treating the cause -> `h-ab-met`; using the gas to set the ventilator -> `h-ab-rest`

## Verify

- Review, 26 Dec 2026 (second agent, not the writer), of the text before it was deepened.
- Confirmed: BICARICU-2, JAMA 2025;334:2000 (PubMed 41159812, read): pH 7.20 or less with kidney injury, 62.1% against 61.7% dead at 90 days, dialysis 35% against 50%; dose 4.2%, 125 to 250 mL over 30 minutes, up to 1 L a day (Bottom Line summary). Surviving Sepsis 2026 (SCCM page, read): suggests bicarbonate at pH 7.2 or less with stage 2 or 3 injury, suggests against it for lactate or to lower vasopressors.
- Confirmed: compensation rules, gap, albumin and delta ratio agree with content/medicine/acidbase-gaps-winters-calcium.json. Oxygen gap agrees with the respiratory physiology note.
- Checked by arithmetic (Henderson equation): every gas in the note fits its own pH, PaCO2 and bicarbonate.
- Corrected: the saline case had a pH that did not fit; "lung acidosis" is now respiratory acidosis; references that did not match the question; a day's wage for a gas (no source) removed.
- Confirmed 26 Dec 2026: venous carbon dioxide about 5 mmHg higher (PMC12151744; one series of peripheral samples 7, PMC10663424); analyse within 30 minutes (PMC7295962); ketoacidosis: UK advice against bicarbonate (JBDS adult guideline, copy on mkuh.nhs.uk, an earlier edition than 2023), 2024 consensus under pH 7.0 (PMC11343900).

## Deepened and illustrated, 26 Dec 2026 (writer)

- Radial puncture at about 45 degrees with a 22 gauge needle: PMC13123114. Pressing for 5 minutes: compression of 5 minutes or more is the standard in PMC13625380 (arterial access).
- New or old (PaCO2 60: bicarbonate 26 against 31 to 32) and the minute volume example (6 × 60 ÷ 45 = 8 L): arithmetic from the rules in the note.

## Second review, 26 Dec 2026 (claude-opus-5-6, not the writer)

- Pictures: every file downloaded again, checksum, size and CC BY licence match, looked at beside its legend: kept.
- Every gas checked with the Henderson equation, with Winters, gap and delta ratio: all fit.
- Clarified: the worked gas now explains the delta ratio where it is used; the sampling line now says ulnar pulse.
- Confirmed again in the full text: 22 gauge at 45 degrees, PMC13123114; compression for 5 minutes, PMC13625380 (after a radial cannula).

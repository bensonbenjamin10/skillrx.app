# Media plan: Reading a blood gas (Morgan & Mikhail 7e, chapter 50)

- `h-ab-basic`: none.
- `h-ab-comp`: none. The rules are a table, with one gas worked in full.
- `h-ab-met`: none.
- `h-ab-rest`: none. The decision is an algorithm.

No picture was placed.

## Coverage map

- Normal values, six steps, false gas, base excess, oxygen gap -> `h-ab-basic`
- Compensation, mixed disorders, a worked gas, the ventilator in ketoacidosis -> `h-ab-comp`
- Anion gap, albumin, osmolar gap, delta ratio, strong ion difference, urine gap, lactate, bicarbonate -> `h-ab-met`
- Metabolic alkalosis, respiratory disorders, old carbon dioxide retainer, India -> `h-ab-rest`
- Temperature correction of gases on bypass -> the cardiac surgery note; ketoacidosis treatment -> the endocrine note
- Active lesson -> left out: the algorithm carries the decision

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: BICARICU-2, JAMA 2025;334:2000 (PubMed 41159812, read): pH 7.20 or less with kidney injury, 62.1% against 61.7% dead at 90 days, dialysis 35% against 50%; dose 4.2%, 125 to 250 mL over 30 minutes, up to 1 L a day (Bottom Line summary). Surviving Sepsis 2026 (SCCM page, read): suggests bicarbonate at pH 7.2 or less with stage 2 or 3 injury, suggests against it for lactate or to lower vasopressors.
- Confirmed: compensation rules, gap, albumin and delta ratio agree with content/medicine/acidbase-gaps-winters-calcium.json. Oxygen gap agrees with the respiratory physiology note.
- Checked by arithmetic (Henderson equation): every gas in the note fits its own pH, PaCO2 and bicarbonate.
- Corrected: the saline case had a pH that did not fit; "lung acidosis" is now respiratory acidosis; references that did not match the question; a day's wage for a gas (no source) removed.
- Confirmed 26 Dec 2026: venous carbon dioxide about 5 mmHg higher (PMC12151744; one series of peripheral samples 7, PMC10663424); analyse within 30 minutes (PMC7295962); ketoacidosis: UK advice against bicarbonate (JBDS adult guideline, copy on mkuh.nhs.uk, an earlier edition than 2023), 2024 consensus under pH 7.0 (PMC11343900).

# Media plan: Brain blood flow, skull pressure and what our drugs do to them (Morgan & Mikhail 7e, chapter 26)

- `h-nb-flow`: three pictures. The Monro-Kellie columns with the pressure curve, a CT of a growing extradural haematoma, and the autoregulation curve for normal and hypertensive people.
- `h-nb-drugs`: none. Drug effects and evoked potentials are tables.
- `h-nb-treat`: none. The steps are a list and an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| monro-kellie-pressure-curve | https://pmc-oa-opendata.s3.amazonaws.com/PMC8946972.1/diagnostics-12-00767-g001.jpg | Monro-Kellie doctrine with the pressure curve (Figure 1) | Diagram: Diagnostics (Basel) 2022;12(3):767, CC BY 4.0, via PMC | 7e2f9aa6ef8e1c7fac7f3c75747c6827ea7c7ab6f27beff66fc105c2375fe460 |
| extradural-haematoma-enlarging-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC11064596.1/gr1.jpg | CT of a large acute extradural haematoma that enlarges (Figure 1) | Scan: Int J Surg Case Rep 2024;118:109704, CC BY 4.0, via PMC | 35fca7c2d461a8c0469f1b85f10872aafa9e78a607827578bb91e035849130ed |
| cerebral-autoregulation-hypertension-curve | https://pmc-oa-opendata.s3.amazonaws.com/PMC13863311.1/cureus-0018-00000119547-i01.webp | Autoregulation in normal and hypertensive brains (Figure 1) | Diagram: Cureus 2026;18:e119547, CC BY 4.0, via PMC | ffecaa68235001c09d48b914bcb6eaff809a69f2634a911d8c33599c7d58fef5 |

## Drawings wanted

- After `nb-evd`: skull pressure wave, normal (P1 above P2 above P3) beside low compliance (P2 above P1). Labels: P1, P2, P3, time, mmHg.

## Coverage map

- Flow, oxygen use, perfusion pressure, carbon dioxide, temperature, autoregulation, Monro-Kellie, spinal fluid, monitoring -> `h-nb-flow`
- Drugs, coupling, steal, induction with a tight skull, evoked potentials -> `h-nb-drugs`
- Stepwise treatment, osmotic drugs, steroid, coning, brain protection, no monitor -> `h-nb-treat`
- Craniotomy, head injury on arrival -> the brain and spine surgery note
- Brain oxygen and microdialysis monitoring -> left out: too special for this note
- Active lesson -> left out: the algorithm carries the decision
- Added 26 Dec 2026: introduction, reasons for each cut-off, worked perfusion pressure and mannitol volume, early and late signs, ventricular drain in transport, skull pressure wave, question on lost reserve -> `h-nb-flow`, `h-nb-treat`

## Verify

- Second writing pass, 26 Dec 2026 (depth and pictures; reviewed, see below):
  - Confirmed: P2 above P1 means lost compliance (PMC11604689, 2024; PMC11341783, 2024).
  - Confirmed: mannitol crystals in the cold, inspect before use (US label, Osmitrol). The 150 mL example is arithmetic: 0.5 g/kg, 60 kg, 20%.
  - Standard teaching, no open source read: closing the ventricular drain before the patient is moved, zero at the ear canal afterwards.
  - Figure 1 of PMC8342764 was rejected as an autoregulation curve: it labels the upper limit "max vasodilation", which is wrong.
  - No dose, limit or answer key was changed.
- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed: skull pressure over 22, perfusion 60 to 70, pressure limits by age (Brain Trauma Foundation fourth edition, quoted in PMC13860413 and PMC13763588; the 2026 Foundation guideline is for penetrating injury only); SIBICC 22 and 60, drain in tier one, not recommended: furosemide, routine steroid, mannitol drip, cooling below 35 (PMC6863785); sodium 155 and osmolality 320 for both agents (PMC13763588); carbon dioxide 35 to 38, then 32 to 35 (PMC13562141); mannitol 0.25 to 1 g/kg over 15 minutes, 3% saline, propofol first (SNACC cognitive aids 2018).
- Corrected: sodium limit was "155 to 160"; bridge carbon dioxide "30 to 35".
- Sources for the open facts, 26 Dec 2026:
  - Confirmed: 3% saline 2 to 5 mL/kg over 10 to 20 min. EXTRACCT guideline 2026, PMC12831528 (children); PMC13110111, 2026.
  - Confirmed: Optic nerve sheath 5 to 6 mm. PMC13173558, 2026 (6.1 mm); PMC13884549, 2026 (published cut-offs 4.1 to 7.2 mm, no single one).
  - Confirmed: Flow thresholds 20, 15 and 10. PMC13720517, 2026 (EEG abnormal near 20, lost at 15 to 17); PMC10517431, 2023 (dead tissue under 10).
  - Confirmed: Lignocaine 1 to 1.5 mg/kg before the laryngoscope. PMC12888679, 2026 (1.5 mg/kg IV held skull pressure during suction); PMC13179069, 2026 (1.5 mg/kg at induction). Direct proof for laryngoscopy in head injury not seen.
  - Confirmed: CRASH, SAFE and BEST-TRIP results (craniectomy is not in the note). Abstracts read: Lancet 2005 (PMID 15936423), NEJM 2007 (17761591), NEJM 2012 (23234472).
- Review of the second writing pass, 26 Dec 2026 (another agent than the writer):
  - Confirmed: ventricular drain is levelled and zeroed again after every change of position, bed height or transport, and the number is not true while fluid drains (PMC13840713, 2026); close it for a change of position, open or closed for a journey is decided for each patient (PMC12866605, 2026); wrong height drains too much or too little (PMC13277701, 2026).
  - Added: hang the chamber at the ordered height and open the drain again; watch the patient while it is closed; what to do if pressure climbs.
  - Removed: "extra oxygen does not harm flow" (high oxygen narrows brain vessels a little).
  - All three pictures looked at, sha256 and licence checked.

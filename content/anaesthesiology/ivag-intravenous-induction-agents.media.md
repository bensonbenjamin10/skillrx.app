# Media plan: Intravenous anaesthetics (Morgan & Mikhail 7e, chapter 9, note 1)

Deepened and illustrated 26 Dec 2026.

- `h-iv-how`: 1 picture: context-sensitive half-times of five sedatives (after `b-iv-context`), LEGAL-PENDING.
- `h-iv-agents`: none. Doses are a table, giving propofol a list.
- `h-iv-one`: none. One paragraph for each drug.
- `h-iv-match`: none. The choice is a table and an algorithm.
- `h-iv-tiva`: none found; a drawing is wanted.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| sedatives-context-half-time-graph | https://pmc-oa-opendata.s3.amazonaws.com/PMC9675580.1/DDDT-16-3957-g0004.jpg | Context-sensitive half-times of five sedatives | Graph: Drug Des Devel Ther 2022;16:3957-74, CC BY-NC, via PMC (licence agreement, LEGAL-PENDING) | 11740ae2aeb1f7e64cba79124c81e319d1d99c29b9a2288e009ce981a8e13517 |

## Drawings wanted

- A TIVA line set-up. Labels: two syringe pumps, anti-syphon valve on each drug line, one-way valve on the fluid line, short common limb, cannula in sight, forehead EEG sensor. After `b-iv-tivasafe`.

## Coverage map

- Redistribution, context-sensitive half-time, receptors, pain relief -> `h-iv-how`
- Propofol, ketamine, etomidate, thiopentone, children, arterial injection -> `h-iv-agents`
- Shock, asthma, brain, porphyria, allergy, sedation drugs, flumazenil -> `h-iv-match`
- TIVA safety, TCI, infusion syndrome, India -> `h-iv-tiva`
- Methohexital, droperidol -> left out: hardly used for induction in India
- Airway side of rapid sequence induction -> chapter 19 notes

## Verify

- Review of the deepened note, 26 Dec 2026 (second agent).
  - Picture checked (sha256, size, CC BY-NC) and looked at. It plots data from several studies, as the caption says.
  - No fact corrected. Read as sound: the propofol steps, midazolam titration, 60 kg at 6 mg/kg/h is 36 mL/h of 1%.
  - Confirmed and added: thiopentone 2.5% solution, test dose 25 to 75 mg (1 to 3 mL), and pain with it means a needle outside the vein or in an artery (UK product information, emc 665).
- Deepening pass, 26 Dec 2026 (writer). No dose, limit or answer key was changed.
  - Section `h-iv-one` is new: it splits the old drug section so that no section makes more than 5 cards.
  - US labels, 26 Dec 2026: ketamine slowly over 60 s, works within 30 s, lasts 5 to 10 min IV and 12 to 25 min IM after 3 to 4 min; etomidate myoclonus, pain on injection, fewer movements after fentanyl; propofol with at most 20 mg lignocaine to 200 mg, just before use; midazolam over at least 2 min, then 2 min more.
  - Lignocaine 0.5 mg/kg with a forearm tourniquet for 30 to 120 s before propofol: PMC10519458 (quoting Picard); PMC9014613 and PMC9363235 agree it is the most effective way.
  - Anti-syphon valve, one-way valve, lines joined close to the patient: PMC10034929.
  - Infusion syndrome and fatty acid oxidation: PMC13751070, PMC13114626.
  - Propofol level halves in 14 min after 3 h: PMC12998346, Fig 2.
- Review, 25 Dec 2026 (second agent). Confirmed: propofol child 2.5 to 3.5 mg/kg, 12-hour discard, contraindicated after anaphylaxis to egg or soya, infusion syndrome signs; ketamine IV and IM doses and pressure warning; etomidate 0.3 mg/kg and cortisol 6 to 8 hours; flumazenil; remimazolam 5 mg, 2.5 mg, 2 minutes apart (US labels); thiopentone adult 4 to 6 mg/kg (emc 665) and about 200 to 300 mg for 70 kg (HPRA PA2288/005/001), so 3 to 5 stands; child 5 to 6; arterial injection: needle in, papaverine or lignocaine, block, anticoagulant (same two documents); no link between egg or soya allergy and propofol (PMID 26675952, 36617591); RSI trial, 2,365 adults, deaths 28.1 v 29.1%, collapse 22.1 v 17.0% (PMID 41369227); ketamine and pressure in the skull (PMID 36825892, 35637760); ketamine, propofol, thiopentone at primary level, no etomidate among anaesthetics (NLEM India 2022, read).
- Corrected: "most teams avoid etomidate in sepsis" removed, and its question rewritten after the RSI trial; egg and soya advice now gives the label.
- Added: patient table, algorithm, ketamine cautions, doses for children, two questions, two cards.
- Sources for the open facts, 26 Dec 2026:
  - Confirmed: Heparin after arterial thiopentone. WFSA Tutorial of the Week 498, accidental intra-arterial injection (considered in high-risk cases); PMC7476694, 2020 (early heparin); both say no set protocol exists.
  - Confirmed: Which TCI model suits which target. NHS Scotland Right Decisions TIVA guide (Marsh plasma, Schnider effect site); BJA Education 2016;16:276 (a modified Marsh also targets the effect site).
  - Confirmed: NAP5: TIVA outside theatre with a relaxant. NAP5 report, TIVA chapter, rcoa.ac.uk/media/32831 (moving paralysed patients outside theatre is high risk; depth monitor advised), read through a page summary.
  - Confirmed: Hydrocortisone in shock that resists vasopressors after etomidate. Surviving Sepsis 2026, as recorded in DOSES.md (hydrocortisone in vasopressor-dependent shock); not specific to etomidate.

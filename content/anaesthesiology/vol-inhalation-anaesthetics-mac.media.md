# Media plan: Inhalation anaesthetics (Morgan & Mikhail 7e, chapter 8, note 1)

Deepened and illustrated 26 Dec 2026.

- `h-vl-uptake`: 1 picture: vapour in brain, muscle and fat over 20 hours (after `b-vl-tissue`).
- `h-vl-mac`: none. Levels and shifts are tables; how to run a vapour is a list.
- `h-vl-body`: none found. Mask induction is taught in steps.
- `h-vl-choice`: none. The choice is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| volatile-tissue-uptake-simulation | https://pmc-oa-opendata.s3.amazonaws.com/PMC7943506.1/10877_2020_477_Fig2_HTML.jpg | Volatile agents in brain, muscle and fat over 20 hours (simulation) | Graph: J Clin Monit Comput 2021;35(2):343-54, CC BY 4.0, via PMC | ad96e72361ba25ed4e8148503a922974d245f903b130e72973932ff2f4255b22 |

## Drawings wanted

- The classic FA/FI curves side by side. Upright axis FA/FI 0 to 1, flat axis 0 to 30 min; labels nitrous oxide, desflurane, sevoflurane, isoflurane, halothane from top to bottom, with each blood/gas number. No open figure with all five was found. After `b-vl-props`. A second small panel: the fall after the vapour is stopped.

## Coverage map

- FA/FI, solubility, output, ventilation, children, second gas, diffusion hypoxia, mechanism -> `h-vl-uptake`
- MAC, fractions, what shifts it, movement is not awareness -> `h-vl-mac`
- Organ effects, brain and one-lung, each agent, nitrous oxide, agitation, halothane liver, compound A, carbon monoxide, vaporiser mismatch -> `h-vl-body`
- Agent choice, low flow, climate and EU law, halothane rules in India -> `h-vl-choice`
- Malignant hyperthermia treatment -> chapter 52 note
- Vaporiser design, absorbents in detail -> chapters 3 and 4
- Xenon -> one line only: not in use in India

## Verify

- Review of the deepened note, 26 Dec 2026 (second agent).
  - Removed: the wash-in and elimination graph (PMC8136676, Fig 2). The FA/FI values in the text of the paper do not match the graph (0.65 against about 0.47 at 3 min, some above 1), and its slow elimination curve would teach the wrong speed of waking. The shape of the curve is now in words in `b-vl-fafi`; the drawing is under Drawings wanted.
  - Corrected: falling end-tidal vapour with the dial untouched: look for a fresh gas flow turned DOWN or an oxygen flush. The note said "raised".
  - The mask question no longer sits straight under the steps that name the agent. Tissue graph checked (sha256, size, CC BY), its labels VRG and MUS now explained.
- Deepening pass, 26 Dec 2026 (writer). No dose, limit or answer key was changed.
  - Read in open papers, 26 Dec 2026: mask induction with 8% sevoflurane in 6 L/min oxygen, level lowered once the eyelash reflex is lost (PMC13097571, PMC13535155).
  - From the sevoflurane US label: suitable for mask induction, not pungent.
  - Standard teaching, no single source looked up: oxygen need about 250 mL/min; fresh gas flow at or above minute ventilation to fill the circuit fast; the search order when end-tidal vapour falls.
- Review, 25 Dec 2026 (second agent). Confirmed: sevoflurane MAC by age (2.1% at 40, 1.4% at 80), blood/gas 0.63 to 0.69, compound A limit and vapour pressure 157 mmHg; isoflurane 1.15% at 31 to 55 years and 238 mmHg; desflurane 0.424, 669 mmHg, boiling point 22.8 °C, potassium rise in Duchenne, dry absorbent (US labels); nitrous oxide 0.47 and halothane 2.4 (PMC11860141, PMC10624564); halothane with adrenaline, half with ectopics at 2.1 micrograms/kg against 6.7 with isoflurane (PMID 987729); none under 7 micrograms/kg with desflurane (PMID 7694528) or under 5 with sevoflurane (PMID 7511357); halothane not within 3 months, nor after unexplained jaundice or fever (product information, medex.com.bd); pneumothorax doubled in 10 minutes, dogs (Eger 1965, via BestBETs); eye gas and blindness (PMID 18327188, 24064175); propofol 0.5 mg/kg for agitation (PMID 42688410); desflurane 2,540 (PMC13399268); Regulation (EU) 2024/573 text read; NLEM India 2022 list read.
- Corrected: EU desflurane wording; compound A (label also advises against under 1 L/min); 75%, not 70%, for the pneumothorax figure, and in animals; halothane repeat rule now absolute after jaundice or fever.
- Added: mechanism, brain and one-lung effects, agitation, vaporiser mismatch, Duchenne, eye gas, two questions, three cards.
- Checked in sources, 26 Dec 2026:
  - MAC of nitrous oxide 104%, halothane 0.75%: confirmed. PMC4066238 (2014): 104%; WFSA tutorial 80 (2007): 0.75.
  - Share metabolised: confirmed. University of Cape Town course notes, Inhalational agents: nitrous oxide 0.004, halothane 20, isoflurane 0.2, sevoflurane 3 to 5, desflurane 0.02%.
  - MAC-BAR 1.5 to 2: corrected. Roizen 1981, PMID 7224208: halothane 1.45, enflurane 1.60; sevoflurane 2.2 (PMC2653203). Change: now 1.5 to 2.2.
  - European departments run low flows: corrected. ASA statement on low gas flows for sevoflurane: European Union countries never introduced a minimum flow. Change: now "European Union countries set no such limit".
- STILL OPEN: Halothane and adrenaline, 1.5 micrograms/kg (No source seen for the limit itself; the product text only says to restrict the dose; safe because it is below the measured 2.1 micrograms/kg (PMID 987729)).

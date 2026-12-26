# Media plan: Opioids, NSAIDs and paracetamol (Morgan & Mikhail 7e, chapter 10, note 1)

Deepened and illustrated 26 Dec 2026.

- `h-op-act`: 1 picture: breathing and saturation traces in opioid respiratory depression (after `b-op-co2`), LEGAL-PENDING because panel A is reprinted.
- `h-op-drugs`: none placed; a drawing is wanted.
- `h-op-using`: none. Doses are a table, titration a list.
- `h-op-rescue`: 1 picture: carbon dioxide response with an opioid, a benzodiazepine, or both (after `b-op-risk`), LEGAL-PENDING.
- `h-op-non`: none. The plan is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| opioid-resp-depression-capnography | https://pmc-oa-opendata.s3.amazonaws.com/PMC11734825.1/bb-2024-11123f1.jpg | Breathing and saturation in opioid respiratory depression | Traces: Biomol Biomed 2024;25(2):327-37, CC BY 4.0 (panel A reprinted), via PMC (licence agreement, LEGAL-PENDING) | a2883abf7b71c27f5a0789c93b8fc0ce634971e6abaa7b2ecd16ab5fb3e50f5d |
| opioid-midazolam-co2-response | https://pmc-oa-opendata.s3.amazonaws.com/PMC11947576.1/gr3.jpg | Carbon dioxide response with an opioid, a benzodiazepine, or both | Graphs: Br J Anaesth 2025;134(4):1170-80, CC BY-NC-ND, via PMC (licence agreement, LEGAL-PENDING) | eed75c574cc99b095120d5faa3ff21557ef16ab19d3267f0ea1da19e65b97f11 |

## Drawings wanted

- Context-sensitive half-times of fentanyl, alfentanil, sufentanil and remifentanil, 0 to 600 min. The right figure exists (PMC2391266, Fig 1, licence not stated) but is only 600 px wide, under our 640. The other one found (PMC12898730, Fig 1) shows a brand name. After `b-op-table`.

## Coverage map

- Receptor, effects, tolerance, carbon dioxide before saturation -> `h-op-act`
- Equal doses, starting doses, remifentanil, kidney failure, spinal opioids, partial agonists, children -> `h-op-drugs`
- Naloxone, who needs watching -> `h-op-rescue`
- Paracetamol, NSAIDs, add-ons, serotonin syndrome, narcotics law -> `h-op-non`
- Spinal and epidural opioid doses -> chapter 45 note
- Chronic and cancer pain -> chapter 47

## Verify

- Review of the deepened note, 26 Dec 2026 (second agent).
  - Both pictures checked (sha256, size, licence) and looked at.
  - Corrected: the traces have a panel D (normal breathing, low saturation: a lung problem), which the caption had left out (PMC11734825, Fig 1). The sedation table now comes before the carbon dioxide text, because the sedation question sat straight under its answer.
  - Added: smaller morphine steps in the old or frail (habit, no number; in line with "halve in the old").
- Deepening pass, 26 Dec 2026 (writer). No dose, limit or answer key was changed.
  - Section `h-op-using` is new: it splits the old drug section so that no section makes more than 5 cards.
  - `b-op-co2` was a pearl and is now a text block, same id.
  - Oxygen hides slow breathing on the oximeter: PMC11734825 (caption and text), PMC13760335.
  - Opioid with midazolam lowers breathing at a given carbon dioxide: PMC11947576.
  - Naloxone 400 micrograms in 10 mL is 40 micrograms/mL: arithmetic.
  - COX-1, platelets and stomach: PMC13831179, PMC13532673.
  - UNCHECKED: going home with an opioid (smallest amount, a stop date, laxative) is standard advice, in line with the Faculty of Pain Medicine guide named in the note.
- Review, 25 Dec 2026 (second agent). Confirmed: 100 micrograms fentanyl and 100 mg tramadol against 10 mg IV morphine (PMC13860488, PMC3552607); pump 1 mg, lockout 6 minutes; remifentanil rates and glycine; pethidine and MAO inhibitors, 14 days; tramadol 400 mg a day, kidney dose, under 12 and under 18 after tonsillectomy; ketorolac 5 days, 120 and 60 mg, contraindications; NSAIDs at 20 and 30 weeks (US labels); naloxone 100 to 200 micrograms every 2 to 3 minutes (US label, emc 6589), 30 to 90 minutes (PMC13499954), repeat within 1 to 2 hours; morphine 3 mg every 5 minutes (PMID 24199906); paracetamol 15 mg/kg, 60 mg/kg, 3 g (HPRA PA1968/021/001); gabapentinoids not routine (PMID 32667154); buprenorphine continued (PMC13461782; French 2026 guidance still stops it in some cases, PMC13369120); six essential narcotic drugs (S.O. 1181(E), 2015) and the rules on recognition (G.S.R. 359(E), 2015), both read.
- Corrected: narcotics law wording (recognition, deemed government hospitals, 60 days, 3 years); paracetamol and ketorolac daily limits; NSAID stop at 30 weeks.
- Added: starting doses, children, spinal opioids, two questions, three cards.
- Sources read on 26 Dec 2026 for facts that were open:
  - Confirmed: Naloxone steps of 40 micrograms. South Eastern Sydney health district guideline 142: 100 to 200 micrograms every 2 to 3 min; 40 microgram steps in the old, the frail, and kidney or liver disease.
  - Confirmed: Sufentanil 10 micrograms equals morphine 10 mg. PMC5756700, table 1: 800 to 1,000 times morphine. Another table (BMC Emerg Med 2022, 22:592) gives 20 micrograms.
  - Corrected: Pethidine 75 to 100 mg equals morphine 10 mg. Toronto equianalgesic chart 2014: 75 mg; US label: 60 to 80 mg. Change: now 75 mg.
  - Confirmed: Opioid saving of a third with NSAIDs. Marret, Anesthesiology 2005 (PMID 15915040, abstract): 30 to 50%.
  - Confirmed: Peak times: morphine, fentanyl, remifentanil, sufentanil. LITFL Part One, Opioids: morphine 10 to 30, fentanyl 5, remifentanil 1 to 3 min; PMC5756700: sufentanil 2.5 to 5, remifentanil 1.5, fentanyl 4.5 to 8 min.
  - Corrected: Ketamine 0.25 to 0.5 mg/kg. ASRA, AAPM and ASA consensus 2018 (ASRA News summary): bolus up to 0.35 mg/kg; PMC13362980 (2026): 0.3 to 0.5 is common in practice. Change: now 0.25 to 0.35 mg/kg, up to 0.5 under anaesthesia.
- STILL OPEN: Peak time of pethidine, 5 to 15 min: no source found. Safe to keep: no dose or limit rests on it, and the note advises against the drug on the ward.

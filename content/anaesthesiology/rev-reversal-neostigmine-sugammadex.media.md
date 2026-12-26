# Media plan: Reversing muscle relaxants (Morgan & Mikhail 7e, chapter 12, note 1)

Deepened and illustrated 26 Dec 2026.

- `h-rv-why`: 1 picture: airway behind the tongue with and without residual block (after `b-rv-prob`).
- `h-rv-neo`: 1 picture: recovery after neostigmine at two twitches (after `b-rv-when`), LEGAL-PENDING.
- `h-rv-sug`: 2 pictures: sugammadex around rocuronium (after `b-rv-sugm`); recovery after sugammadex at two twitches (after `b-rv-sugd`), LEGAL-PENDING.
- `h-rv-practice`: none. The choice is an algorithm, the finish and the weak patient are lists.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| residual-block-retroglossal-airway | https://pmc-oa-opendata.s3.amazonaws.com/PMC12194582.1/jcm-14-04374-g002.jpg | Airway behind the tongue with and without residual block | Endoscopy: J Clin Med 2025;14(12):4374, CC BY 4.0, via PMC | ee68ed6223ed2c980cde0002f4ce7da0a1e699788801c2394cd08d2ebf237f5e |
| neostigmine-recovery-two-twitches | https://pmc-oa-opendata.s3.amazonaws.com/PMC4891535.1/kjae-69-239-g002.jpg | Recovery after neostigmine given at the second twitch | Graph: Korean J Anesthesiol 2016;69(3):239-43, CC BY-NC, via PMC (licence agreement, LEGAL-PENDING) | 5513b84cf784d8c0b9828757c75e938f06ca9ba8fec99ca3fb8bba28d25cb260 |
| sugammadex-rocuronium-ring | https://pmc-oa-opendata.s3.amazonaws.com/PMC13620224.1/fphar-17-1881882-g002.webp | Sugammadex enclosing a rocuronium molecule | Drawing: Front Pharmacol 2026;17:1881882, CC BY 4.0, via PMC | 584ec867a73e80a5c46dcfaea92ad0ecd28f45c5ae12d6e69a4e996226831371 |
| sugammadex-recovery-two-twitches | https://pmc-oa-opendata.s3.amazonaws.com/PMC4891535.1/kjae-69-239-g003.jpg | Recovery after sugammadex given at the second twitch | Graph: Korean J Anesthesiol 2016;69(3):239-43, CC BY-NC, via PMC (licence agreement, LEGAL-PENDING) | da1087497711f0182fbef78b9decc722b98bf70e0243f7ae4b6db53bdb44b3cb |

## Coverage map

- Residual block, signs, time is no proof -> `h-rv-why`
- Neostigmine mechanism, ceiling, dose, timing, partners, no monitor -> `h-rv-neo`
- Sugammadex mechanism, doses, harms, repeat paralysis, special patients, choice -> `h-rv-sug`
- Finishing a case, supply in India, recurarisation, anaphylaxis -> `h-rv-practice`
- Monitoring technique -> chapter 11 note
- Physostigmine -> left out: anticholinergic drugs chapter
- Extubation technique -> second airway note

## Verify

- Review of the deepened note, 26 Dec 2026 (second agent).
  - All 4 pictures checked (sha256, size, licence) and looked at.
  - Corrected: neostigmine graph, spread of the ratio at 10 minutes is about 70 to over 95%, not 65 to 100% (the 58% bar belongs to the first twitch). Study doses: neostigmine 50 micrograms/kg, sugammadex 2 mg/kg (PMC4891535).
  - The question on 0.7 no longer sits straight under the line that gives its dose.
  - Neostigmine DOUBT settled: the US label allows 0.07 mg/kg or 5 mg; the note keeps the lower ASA 2023 ceiling of 0.05 mg/kg.
- Deepening pass, 26 Dec 2026 (writer). No dose, limit or answer key was changed.
  - US labels, 26 Dec 2026: neostigmine over at least 1 min; sugammadex 100 mg/mL, single bolus over about 10 s.
  - Recovery figures in the captions are read off the graphs (PMC4891535).
  - The reversal algorithm moved from the sugammadex section to the last one, same id.
  - Head lift possible at a ratio of 0.45: as already confirmed for the relaxants note (ASA 2023).
  - Causes of a ratio that will not reach 0.9 follow `b-nm-potent` in the relaxants note.
  - DOUBT for the reviewer: the US neostigmine label gives 0.03 to 0.07 mg/kg, up to 5 mg. The note keeps the ceiling of 0.05 mg/kg from DOSES.md (ASA 2023), which is the lower one.
- Review, 25 Dec 2026 (second agent). Confirmed: residual block 33% with no monitor, 31% with a simple stimulator, 11.5% quantitative (meta-analysis, PMID 32680607); 37% more than 2 h after a single dose (Debaene, in PMC11776315); ASA 2023 text read: sugammadex at deep, moderate and shallow block, neostigmine a reasonable alternative at minimal block, no more than 40 micrograms/kg there, 15 to 30 above 0.6, total 50, 10 minutes without a quantitative monitor; sugammadex 2, 4 and 16 mg/kg by actual weight, 7 days of non-hormonal cover, severe kidney disease, bradycardia, waiting times (US label); pyridostigmine 0.1 to 0.25 mg/kg (US label); edrophonium 0.5 to 1 mg/kg (PMC7120580); myasthenia (PMC3789633).
- Corrected: neostigmine now 0.04 mg/kg at minimal block and less above 0.6 (was 0.04 to 0.05 for all); repeat paralysis after sugammadex; a single twitch now has a dose; pyridostigmine dose and time.
- Removed: Indian makers and price trend.
- Added: advice with no quantitative monitor, special patients, adrenaline for anaphylaxis, two questions, one card.
- Checked in sources, 26 Dec 2026:
  - Slower sugammadex in old age and poor output: confirmed. Sugammadex SmPC (medicines.org.uk 15254): 2.2 min at 18 to 64, 3.6 min from 75; longer with cardiovascular disease and oedema.
  - Edrophonium 1 to 2 min: confirmed. Textbook extract, Cholinesterase inhibitors: edrophonium (brainkart.com): onset 1 to 2 min, the most rapid of the group. It says onset, not peak.
  - Often kept for rescue in India: softened. Sugammadex versus neostigmine, 2026, PMC13222128: high cost is the main barrier in Indian setups; nothing seen on rescue use. Change: now "its high price limits its use".

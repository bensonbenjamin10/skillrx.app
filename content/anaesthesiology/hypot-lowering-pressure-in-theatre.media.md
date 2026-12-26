# Media plan: Lowering blood pressure in theatre, on purpose and in crisis (Morgan & Mikhail 7e, chapter 15, note 1)

- `h-hy-why`: anaesthetic chart of a phaeochromocytoma surge.
- `h-hy-drugs`: CT of a type A aortic dissection. Doses are a table, the choice an algorithm, the infusion a list.
- `h-hy-special`: none. Two short texts.
- `h-hy-delib`: autoregulation curve; beach-chair position.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| phaeo-anaesthetic-record (same file as in endo-diabetes-thyroid-phaeo-steroid; import once) | https://pmc-oa-opendata.s3.amazonaws.com/PMC13004649.1/cureus-0018-00000103864-i02.jpg | Intraoperative pressures and drugs during phaeochromocytoma surgery (Figure 2) | Chart: Cureus 2026;18(2):e103864, CC BY 4.0, via PMC | 274200d3d338b128ea53e4012b2771cfe034d270bf00fba4d545a38c7971c96f |
| aortic-dissection-type-a-ct (already in the library; reuse, do not re-import) | https://pmc-oa-opendata.s3.amazonaws.com/PMC7075513.1/cureus-0012-00000006986-i07.jpg | CT angiogram: Stanford type A aortic dissection extending from the ascending to the descending aorta (Figure 7) | CT: Cureus 2020;12(2):e6986, CC BY 4.0, via PMC | 746e36073f3bde481d4048ebf9d5e03642e8453b89e8311ede5627dd36b9d1ed |
| renal-autoregulation-lost-curve | https://pmc-oa-opendata.s3.amazonaws.com/PMC12331573.1/13613_2025_1535_Fig3_HTML.jpg | Renal blood flow, loss of autoregulation and risk of harm against pressure (Figure 3) | Diagram: Ann Intensive Care 2025;15:115, CC BY 4.0, via PMC | 081924869c8985b58a1bf46152efb193ad057dbdf28fc51d9a3a7e0fe0105d73 |
| beach-chair-position-drawing | https://pmc-oa-opendata.s3.amazonaws.com/PMC12487133.1/12871_2025_3299_Fig1_HTML.jpg | Beach-chair position without and with leg elevation (Figure 1) | Diagram: BMC Anesthesiol 2025;25:472, CC BY 4.0, via PMC | 6fa7e76dae9fda2449d2efd2252f3b35ce0f2ad95d24895381c24652f169583c |

## Drawings wanted

- Beach chair with the height between arm cuff and ear marked in cm and the pressure at each. After `b-hy-beach` (the placed drawing shows the position only).

## Coverage map

- First minute, causes, tourniquet, head injury, high pressure at waking -> `h-hy-why`
- Drugs, setting up nitroglycerine, reflexes, dissection, cyanide and thiocyanate -> `h-hy-drugs`
- Pre-eclampsia, aortic stenosis -> `h-hy-special`
- Deliberate hypotension: why, limits, autoregulation, contraindications, beach chair, monitoring, Indian supply -> `h-hy-delib`
- Phaeochromocytoma -> chart and algorithm here, question in the autonomic drugs note
- Fenoldopam -> left out: little used

## Verify

- Review of the deepened text, 26 Dec 2026 (second agent, not the writer). All pictures opened, sha256, size and licence checked; all four kept.
- Corrected: the phaeochromocytoma caption left out that 2 mg of ephedrine was given just before the surge (PMC13004649).
- Corrected: pump step said "long, empty tube"; it now says to fill the tubing with drug, so that no air is left.
- Confirmed: nitroglycerine 1 mg/mL for infusion, 50 mg in 50 mL (UK product information, emc 6296 and 100623). The US label dilutes to 400 micrograms/mL at most. Sums redone: 5 micrograms/min is 0.3 mg/h, 0.3 mL/h; 24 cm times 0.75 is 18 mmHg.
- Confirmed: esmolol around extubation after craniotomy (PMC4894164). Nicardipine did better than esmolol after craniotomy in one trial (PMID 25296247). Labetalol there stays UNCHECKED, standard teaching.
- Added: when tourniquet pain begins; type B dissection explained.
- New, 26 Dec 2026. Confirmed: surge at gas filling treated with phentolamine and nicardipine, later noradrenaline (PMC13004649, case report); renal flow follows pressure when autoregulation is lost (PMC12331573).
- Arithmetic, not a source: nitroglycerine 50 mg in 50 mL is 1 mg/mL, so 5 micrograms/min is 0.3 mL/h.
- Confirmed: autoregulation range moves right in chronic hypertension (PMC13898641); hydroxocobalamin turns urine red (US label).
- No dose or limit changed. New section `h-hy-special` holds blocks that were in `h-hy-drugs`.
- Review, 25 Dec 2026 (second agent). Confirmed: nitroprusside 0.3 start, 2 and 10 micrograms/kg/min limits, 10 minutes, thiocyanate in kidney failure; hydroxocobalamin 5 g over 15 minutes; sodium nitrite 10 mL (300 mg) and thiosulphate 12.5 g; nicardipine, clevidipine, labetalol steps, hydralazine peak 10 to 80 min (US labels); tourniquet hypertension 30 to 60 min (PMC3421924); 60 mmHg in at-risk patients (POQI 2024, PMID 38839472); 50 to 65 or 20 to 30% (OpenAnesthesia); 0.77 mmHg per cm, 10 to 30 cm, strokes (APSF 2007); drugs listed in India (NLEM 2022, read).
- Agrees with the pre-eclampsia note (labetalol 20, 40, 80; hydralazine 5 to 10 every 20 to 40 min, 20 mg; nifedipine 10 mg) and the aortic dissection note (pulse about 60).
- Corrected: nitroglycerine start to 5 micrograms/min (was 0.5 to 5 micrograms/kg/min); hydralazine interval; arm to brain height; lower limit now names POQI.
- Removed: claims about how hard drugs are to find in India.
- Added: algorithm, pre-eclampsia, aortic stenosis, thiocyanate, monitoring, two questions, three cards.
- Sources for the open facts, 26 Dec 2026:
- Confirmed: Hydroxocobalamin 70 mg/kg in a child. US label (used outside the US); PMC8177957, 2021 (5 g at most).
- Confirmed: Dissection: beta blocker first, systolic under 120, pulse 60 to 80. ACC and AHA 2022 guideline table, PMC9860464.

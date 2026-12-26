# Media plan: Seizures with fever, fits that will not stop, and events that are not seizures

- `h-fs-now`: none. A seizure is taught by time and dose. Videos of children would identify them.
- `h-fs-feb`: none. A seizure is taught by time and dose. Videos of children would identify them.
- `h-fs-mimic`: none. A seizure is taught by time and dose. Videos of children would identify them.
- `h-fs-after`: none. A seizure is taught by time and dose. Videos of children would identify them.

## Coverage map

- Status: time points, drugs, causes, silent status (chapter 633): `b-fs-time` to `b-fs-silent`
- Febrile seizures: `b-fs-def` to `b-fs-home`
- Mimics (chapter 634): `b-fs-mimics`, `b-fs-video`, `b-fs-ecg`
- First unprovoked seizure: `b-fs-first`
- Left out: epilepsy syndromes, long-term drugs, neonatal seizures (own notes in PLAN.md)

## Verify

Confirmed while building:
- IAP STG 2022 status epilepticus and febrile seizures read (doses, rates, midazolam infusion, clobazam, lumbar puncture list, rescue dose). ESETT doses and results checked in open-access papers.

Reviewer (25 Dec 2026)

Confirmed:
- Time points, lorazepam, IV diazepam, phenytoin and fosphenytoin rates, midazolam infusion, no valproate in metabolic disease: IAP STG 2022 status epilepticus.
- Midazolam nose 0.2 and IM 0.2 mg/kg (at most 10 mg), rectal diazepam 0.5 mg/kg (at most 20 mg): Canadian Paediatric Society table 2021; rectal limit also PMC13242445.
- Midazolam in the cheek 0.3 mg/kg: used in trials (PMC13885205). The Canadian table gives 0.5 mg/kg, at most 10 mg.
- Pyridoxine 100 mg IV with breathing support ready: PMC12567020.
- Lumbar puncture wording, 6 to 60 months, no routine EEG, bloods or scan: AAP 2011 as summarised by AAFP; IAP STG 2022 febrile seizures.
- Recurrence 32%, epilepsy 1%, clobazam, home midazolam at most 5 mg: IAP STG 2022 febrile seizures.
- First unprovoked seizure: 36% back at 2 years, 42% at 4 years (Shinnar cohort abstract).
- Breath-holding, iron and ECG: IAP STG 2022 breath-holding spell.

Corrected:
- Aciclovir for the 4-year-old: 10 mg/kg to IAP's 20 mg/kg every 8 hours, with 10 to 15 mg/kg named as the other common dose (IAP STG 2022 encephalitis). Vancomycin added for likely meningitis (IAP STG 2022 meningitis); ceftriaxone limit added.
- ESETT "46 to 49% overall, same in children" to 49 to 52% in children (PMC9491331) and 45 to 47% in the first report (PMC12981960).
- Rectal diazepam limit "10 to 20 mg by age" to 20 mg.
- Limits added: phenytoin 1,500 mg (Canadian table 1,000), phenobarbitone 1,000 mg (Canadian table). Phenobarbitone: avoid where you cannot ventilate (IAP).
- Daily anticonvulsants: "more harm than good" now applies to simple febrile seizures; IAP's exceptions added. IAP's upper age of 6 years added.
- The lumbar puncture list had no opening line: `b-fs-lplead` added, separating "do" from "consider".
- Beta-blockers "prevent the next event" to "make it much less likely".

Removed: nothing.

UNCHECKED (standard teaching, not opened):
- Phenytoin limit of 1,500 mg; ceftriaxone limit of 4 g a day; aciclovir 10 to 15 mg/kg at this age; valproate caution under 2 years; pyridoxine trial under 2 years of age; silent status after 30 to 60 minutes; ages and clues in the mimics table.

Settled after the review (26 Dec 2026), so no longer UNCHECKED: phenytoin limit of 1,500 mg (PMC12922249; another review allows 2,000 mg, PMC9491331, so 1,500 is the lower and safer figure); ceftriaxone limit of 4 g a day (IAP STG 2022, enteric fever).

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Aciclovir 10 mg/kg 8-hourly from 3 months, 20 mg/kg under 3 months: Kinderformularium (Dutch paediatric formulary). Perth Children's Hospital monograph gives 20 mg/kg to 12 years. So do IAP and the US label (3 months to 12 years). UCSF uses 15 mg/kg. The note now puts 20 mg/kg first.

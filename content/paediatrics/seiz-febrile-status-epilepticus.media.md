# Media plan: Seizures with fever, fits that will not stop, and events that are not seizures

- `h-fs-now`: "The child who is fitting now": EEG of silent status (`b-fs-ncse-img`) after `b-fs-silent`.
- `h-fs-feb`: "Seizures with fever": none. Videos of children would identify them.
- `h-fs-mimic`: "Not everything that shakes is a seizure": ECGs of long QT (`b-fs-longqt-img`) after `b-fs-ecg`.
- `h-fs-after`: "After a first seizure without fever": CT of neurocysticercosis (`b-fs-ncc-img`) after `b-fs-india`.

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

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ncse-eeg | https://pmc-oa-opendata.s3.amazonaws.com/PMC9364176.1/10.1177_2329048X221119575-fig1.jpg | EEG of nonconvulsive status epilepticus in a 16-year-old (Figure 1) | EEG: Child Neurol Open 2022;9:2329048X221119575, CC BY 4.0, via PMC | 4f962f92cd6fbb55e6e2e869a6e2bd1a01b67e58d2e70a691a608110437f6a51 | after `b-fs-silent`: What silent status looks like on EEG |
| paed-long-qt-types-ecg | https://pmc-oa-opendata.s3.amazonaws.com/PMC3864249.1/fped-01-00039-g002.jpg | ECGs of long QT syndrome types 1, 2 and 3 (Figure 2) | ECG: Front Pediatr 2013;1:39, CC BY 3.0, via PMC | 614ab3476fd54ef4e6dc027be6f18b1189aa1a6e2ee29c1b29e53308b30bb708 | after `b-fs-ecg`: The ECG that separates a heart rhythm problem from epilepsy |
| paed-neurocysticercosis-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13545700.1/cureus-0018-00000114048-i01.webp | CT of neurocysticercosis before and after albendazole, boy of 9 (Figure 1) | CT: Cureus 2026;18(8):e114048, CC BY 4.0, via PMC | be9e46611d6b1f44236f937168f8d6c1d117c7afdd482b011c9e164c5b7f75da | after `b-fs-india`: The commonest scan finding behind a focal fit in a well Indian child |

## Drawings wanted

- Midazolam in the nose with an atomiser, and in the cheek with a needleless syringe, child on the side; label "half in each nostril" and "between gum and cheek". After `b-fs-nose`.
- Recovery position in a small child. After `b-fs-home`.

## Deepened 26 Dec 2026

- Opening: `b-fs-intro`.
- Fitting now: why the clock matters (`b-fs-why5`), first five minutes step by step (`b-fs-first5`), how to give midazolam with a worked dose (`b-fs-nose`), why a second drug (`b-fs-secondlead`), causes with the examination (`b-fs-whylead`), normal waking against silent status.
- Fever: the ordinary case (`b-fs-walk`), tests and who goes home (`b-fs-tests`), when to delay the lumbar puncture (`b-fs-lpnot`, card `c-fs-14`), words for the parents (`b-fs-talk`, `b-fs-homelead`).
- Mimics: the shared mechanism (`b-fs-mimlead`), full sentences in the table, how to measure the QT.
- First seizure: what "unprovoked" means (`b-fs-afterlead`), why treatment waits.

New facts and sources:
- Midazolam 5 mg/mL, half in each nostril, at most 1 mL a nostril, needleless syringe or atomiser, IM into the outer thigh: Perth Children's Hospital midazolam monograph. Cheek technique, jaw not opened: Royal Children's Hospital Melbourne, "Midazolam for seizures".
- When to delay the lumbar puncture, bulging fontanelle alone no bar, normal CT no proof: Royal Children's Hospital Melbourne lumbar puncture guideline. Scan first after status or with a focal sign: IAP, as in the note `men-encephalitis-acute`.
- Urine under 18 months, calcium under 1 year, tests after a complex seizure: IAP STG 2022 febrile seizures. Calcium under 2 years, awake and sleep EEG, drug does not change the later course: IAP STG 2022 unprovoked seizures.
- Status includes a child who arrives convulsing, or repeated seizures with no waking: IAP STG 2022 status epilepticus. Breath-holding over within 1 minute: IAP STG 2022 breath-holding spell. Receptors pulled into the cell: PMC13510719.
- QT method, 440 and 460 ms: as in the note `arrhythmia-svt-syncope`.

Numbers that changed form: none lost. New arithmetic: 12 kg x 0.2 = 2.4 mg = 0.48 mL of 5 mg/mL; 12 kg x 60 = 720 mg.

Drawn from what the note already held: phenytoin not into muscle (`q-fs-first5`, option D); a home dose counts as one of the two (IAP: at most two doses).

UNCHECKED: none.

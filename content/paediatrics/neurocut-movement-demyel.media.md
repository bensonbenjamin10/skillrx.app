# Media plan: Skin marks and the brain, odd movements, and demyelination

- `h-ncm-skin`: none. An ash-leaf patch and a cafe-au-lait spot on the trunk would help later; no pictures in this set.
- `h-ncm-move`: none. Movements need video, which this set does not carry.
- `h-ncm-atx`: none. Causes are sorted by pace in a table.
- `h-ncm-demy`: none. ADEM and multiple sclerosis MRI side by side would help later.

## Coverage map

- 636 Neurocutaneous syndromes: `b-ncm-why` to `b-ncm-rare`; infantile spasms with tuberous sclerosis in `b-ncm-spasm`
- 637 Movement disorders: `b-ncm-names` to `b-ncm-drugs`, ataxia in `b-ncm-ataxia`, harmless movements in `b-ncm-normal`
- 640 Demyelinating disorders: `b-ncm-four` to `b-ncm-case`
- Left out: tic care in detail (`behav-tantrums-pica-enuresis-sleep`), cerebral palsy tone (`neuro-cp-motor-delay`), Wilson drug doses (`cholestasis-biliary-atresia-metabolic-liver`), Jones criteria (`rhd-arf-endocarditis`), neuroblastoma (`solid-wilms-neuroblastoma-rb`)

## Verify

Confirmed while building:
- NF1 2021 criteria (PMC13519158). Tuberous sclerosis 2021 criteria (PMC13812832, PMC12608714). Kidney MRI every 1 to 3 years, yearly BP and kidney function (PMC12731482). Everolimus 4.5 mg/m2/day, trough 5 to 15 ng/mL (PMC12237548).
- Selumetinib 25 mg/m2 twice a day (PMC13761952).
- Infantile spasms: prednisolone 4 mg/kg/day for 2 weeks then taper (Indian trial, PMC7877308), max 60 mg/day, vigabatrin 50 then 100 to 150 mg/kg/day (guideline review, PMC13592474).
- Sydenham chorea: valproate 7.5 to 10 mg/kg twice a day, prednisolone 1 to 2 mg/kg max 80 mg (PMC9427630); carbamazepine 3.5 to 10 mg/kg twice a day (PMC12092064).
- Diphenhydramine 1 mg/kg, max 50 mg (PMC13406743). Levodopa start 0.5 to 1 mg/kg/day (PMC12460123, PMC13725223).
- Infantile tremor syndrome: B12, and propranolol for the tremor (PMC10548075); 25 mcg start as in DOSES.md.
- Opsoclonus-myoclonus: about half have neuroblastoma (PMC13668544).
- ADEM definition, 3 month rule (PMC7121338). Methylprednisolone 30 mg/kg and immunoglobulin 2 g/kg (PMC13425353, PMC13692924). Fingolimod from 10 years, 82% fewer relapses than interferon (PMC11941142). Drugs that worsen NMOSD: as in content/medicine msclerosis-diagnosis.

Reviewer (26 Dec 2026):
- Confirmed: fingolimod 0.25 mg to 40 kg and 0.5 mg above, from 10 years (US label 2018). Selumetinib 50 mg a dose as the ceiling, from 1.9 m2 (US label 2020). Brain MRI every 1 to 3 years to age 25 (PMC13865646, PMC12927969). Promethazine contraindicated under 2 years (PMC6824803) and used for acute dystonia (Australian Prescriber; adult dose 25 to 50 mg).
- Corrected: MOG antibody in ADEM "about half" to "a third to a half" (PMC13832401 gives 30 to 40%). Valproate caution for girls who could become pregnant, as in rhd-arf-endocarditis. A new event after 3 months now includes NMOSD and a second ADEM.
- Added: `b-ncm-onm`, optic neuritis and myelitis (standard teaching). Tourette definition in one line.
- UNCHECKED: promethazine 0.5 mg/kg in a child (no open source gives the weight-based dose; the 25 mg limit is the low adult dose). NF1 yearly eye checks to 8 years. Steroid taper of 4 to 6 weeks at 1 to 2 mg/kg (max 60 mg). Availability of MOG and AQP4 cell-based tests in India.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Promethazine 0.5 mg/kg, at most 25 mg a dose, from 2 years: Kinderformularium (Dutch paediatric formulary) (as a sedative or antihistamine; no child dose is printed for dystonia).

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-ncm-nf1 | https://pmc-oa-opendata.s3.amazonaws.com/PMC13577860.1/gr1.webp | Cafe-au-lait macules, Lisch nodules and plexiform neurofibroma in NF1 (Figure 1) | Photographs: Radiol Case Rep 2026;21(12):5933-5937, CC BY 4.0, via PMC | cf7ae2ad4d53b114b03a6c7ff86e42cdc867da45b40858e1596e2c29cd5948c0 | after `b-ncm-main`: Recognise NF1 on brown skin |
| paed-ncm-hyps | https://pmc-oa-opendata.s3.amazonaws.com/PMC12821474.1/cureus-0017-00000099822-i01.jpg | EEG showing hypsarrhythmia in an infant with Aicardi syndrome (Figure 1) | EEG: Cureus 2025;17(12):e99822, CC BY 4.0, via PMC | 4f6c8dd7e70cbb61c0302c93dfea7bd15e7e4aba35cf5eb2e4cd8f0e4793db34 | after `b-ncm-spasm`: Recognise hypsarrhythmia |
| paed-ncm-mogad | https://pmc-oa-opendata.s3.amazonaws.com/PMC11893387.1/fimmu-16-1551379-g002.jpg | MRI of relapsing MOG antibody disease with ADEM and optic neuritis (Figure 2) | MRI: Front Immunol 2025;16:1551379, CC BY 4.0, via PMC | e8cc6cff973afb39cbd87482f558644f9eaf94aef3a6b09dd9a80e8cd4464ca9 | after `b-ncm-four`: Recognise ADEM and MOGAD on MRI |

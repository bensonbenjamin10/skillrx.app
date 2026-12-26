# Media plan: The weak child: floppy baby, SMA, Duchenne, myasthenia and Guillain-Barre

- `h-fdg-level`: none. The levels are a table and the first steps an algorithm.
- `h-fdg-sma`: none. Types and drugs are tables.
- `h-fdg-dmd`: none. A drawing of the Gower sign would help later; no pictures in this set.
- `h-fdg-nerve`: none. Doses and signs are tables.

## Coverage map

- 647 Evaluation of neuromuscular disorders: `b-fdg-start` to `b-fdg-steps`
- 648 Developmental disorders of muscle: `b-fdg-cong`
- 649 Muscular dystrophies: `b-fdg-dmdsee` to `b-fdg-anaes`, others in `b-fdg-other`, `b-fdg-case`
- 650 Endocrine and toxic myopathies, 651 Metabolic myopathies and channelopathies: `b-fdg-other`, `b-fdg-pp` (Pompe in full in `iem-storage-gsd-mps`)
- 652 Neuromuscular transmission and motor neurons: `b-fdg-smatype` to `b-fdg-smacare`, `b-fdg-junc`, `b-fdg-mgdrug`
- 653 Hereditary, 654 Toxic, 655 Autonomic neuropathies: `b-fdg-neurop`
- 656 Guillain-Barre syndrome: `b-fdg-gbs`, `b-fdg-gbsrx`. 657 Bell palsy: `b-fdg-bell`
- Left out: acute flaccid paralysis reporting in full (`polio-afp-rabies`), snakebite dosing (`envenom-bites`), brain causes of floppiness (`neuro-cp-motor-delay`)

## Verify

Confirmed while building:
- IAP STG 2022 Guillain-Barre syndrome read: who to treat, 0.4 g/kg/day for 5 days, plasma exchange 200 to 250 mL/kg, no steroid, timings, relapse under 10%. Agrees with polio-afp-rabies.
- Duchenne steroid doses and start age (PMC13029256); maximum 40, 36 and 300 mg (PMC13597954). Gene therapy limits and deaths, boxed warning November 2025, EMA refusal (PMC13638376, PMC13410084). Suxamethonium and volatile agents (PMC12187703).
- SMA: risdiplam doses by age and weight (PMC13840753); nusinersen 12 mg, higher-dose plan (PMC13570044); onasemnogene 1.1 x 10^14 vg/kg under 2 years, spinal form from 2 years (PMC13845727). Indian carrier rate 1 in 38 and risdiplam as the only approved drug (PMC13434913).
- Pyridostigmine 0.5 to 1 mg/kg start, 1 to 7 mg/kg/day, max 450 mg (PMC10752078). Infant botulism and aminoglycosides (PMC11677989).
- Periodic paralysis: potassium 0.2 to 0.4 mmol/kg every 30 minutes, acetazolamide 5 to 10 mg/kg/day (PMC5867231).
- BellPIC: 49% with prednisolone and 57% with placebo at 1 month (trial abstract, Europe PMC).
- National Policy for Rare Diseases 2021 (official PDF): SMA in Group 3a, Duchenne in Group 3b.

Reviewer (26 Dec 2026):
- Confirmed: nusinersen days 0, 14, 28 and 63, then every 4 months (UK product information). Onasemnogene: prednisolone from the day before, 30 days, then a taper over 28 days (PMC12166697, PMC13437912). ACE inhibitor by 10 years (2018 care considerations, part 2). Givinostat and low platelets (PMC13731368). Pyridostigmine max 450 mg/day (doi 10.3389/fneur.2020.00743). Hydrocortisone 50 mg as DOSES.md.
- Corrected: Duchenne heart check "yearly from 10 years or earlier" to "at diagnosis, then every year" (2018 care considerations). Exon skipping "1 in 12" to "between 1 in 7 and 1 in 12" (exon 51 about 14%, exons 53 and 45 about 8% each, PMC13499840). Infant botulism: "antitoxin" to human botulism immunoglobulin, as in dpt-diphtheria-pertussis-tetanus. Potassium in periodic paralysis now has a ceiling of 200 mmol a day (PMC8832865 gives 200 to 250).
- Added: `b-fdg-mgdx`, proving myasthenia: ice pack, antibodies, more than 10% decrement (Frontiers in Neurology 2020, doi 10.3389/fneur.2020.00743).
- UNCHECKED: vital capacity 20 mL/kg as the point to intubate (standard teaching). Acetazolamide limit of 1 g a day in periodic paralysis.

Dose check, later on 26 Dec 2026 (settles the lines above where they differ):
- Acetazolamide 1 g a day: Kinderformularium prints 1 to 1.5 g for epilepsy and eye pressure, and nothing for periodic paralysis, so this limit is still UNCHECKED.

## Pictures to import

Added 26 Dec 2026 (this replaces "none" in the section lines above).

| Library id | S3 file | Title | Credit | sha256 | Where and why |
|---|---|---|---|---|---|
| paed-fdg-smn | https://pmc-oa-opendata.s3.amazonaws.com/PMC11353366.1/genes-15-00999-g001.jpg | SMN1 and SMN2 genes in a healthy person and in spinal muscular atrophy (Figure 1) | Diagram: Genes (Basel) 2024;15(8):999, CC BY 4.0, via PMC | d50b276ced28b029db38e0e2afa6acfcd379e8bd58f54cca4248ba5960c2c4a2 | after `b-fdg-smatype`: Understand SMN1 loss and SMN2 copy number |
| paed-fdg-calves | in library | Bilateral calf pseudohypertrophy in Duchenne muscular dystrophy (Figure 1) | Photo: Cureus 2026;18(10):e117664, CC BY 4.0, via PMC | 4df9a43edc73a5fa5bdbecd0bba9f51f6da0913a74b001d16fcd33e67fa934ab | after `b-fdg-dmdsee`: Recognise calf pseudohypertrophy |
| paed-fdg-gowers | in library | Part of the Gowers sign in a boy with Duchenne muscular dystrophy (Figure 3) | Photo: Clin Case Rep 2020;8(12):2654-2660, CC BY 4.0, via PMC | 343df65f6f89fc51e5018e854a1d1893f24f8410310342102d6b53b7f98a3936 | after `b-fdg-alt`: Recognise the Gowers sign |
| paed-fdg-roots | in library | Spinal MRI showing enhancement of the cauda equina nerve roots in Guillain-Barré syndrome (Figure 1) | MRI: Cureus 2026;18(7):e113362, CC BY 4.0, via PMC | 379705484fa834673ad31637f722bc626ffbf923bffef11b6f0fb710e707991e | after `b-fdg-gbs`: Recognise root enhancement in GBS |

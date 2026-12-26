# Media plan: Drug movement and drug effect: the pharmacology you use daily (Morgan & Mikhail 7e, chapter 7, note 1)

Deepened and illustrated 26 Dec 2026.

- `h-pk-move`: none. The formulas are a table with a worked example.
- `h-pk-out`: none. Failing organs are a table.
- `h-pk-comp`: 3 pictures: compartment models (after `b-pk-three`); context-sensitive half-time of propofol (after `b-pk-csht`); blood level, brain level and effect of midazolam with and without ritonavir (after `b-pk-ke0`).
- `h-pk-effect`: none found; a drawing is wanted.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| compartment-models-one-two-three | https://pmc-oa-opendata.s3.amazonaws.com/PMC10947261.1/PAN-33-781-g001.jpg | One-, two- and three-compartment models | Diagram: Paediatr Anaesth 2023;33(10):781-92, CC BY 4.0, via PMC | 908c66ba8477b6dc4dd81ef03eab5bd299db61ed5660ba64b482188e48a9b9d6 |
| propofol-context-half-time | https://pmc-oa-opendata.s3.amazonaws.com/PMC12998346.1/40560_2026_858_Fig2_HTML.jpg | Context-sensitive half-time of propofol | Graph: J Intensive Care 2026;14:31, CC BY 4.0, via PMC | 888923a700f16aecb12b623c0090c9daafe42b81d79280200deebfc1b3f2bbc2 |
| midazolam-effect-site-ritonavir | https://pmc-oa-opendata.s3.amazonaws.com/PMC9181587.1/jcm-11-03009-g003.jpg | Blood level, brain level and effect of midazolam, with and without ritonavir | Graph: J Clin Med 2022;11(11):3009, CC BY 4.0, via PMC | 80a30e210e9be261a40814c2e867c328105e81027547ccfeba2467c312433ca9 |

## Drawings wanted

- Dose-response curves. Labels: potency (left or right), efficacy (height), ED50, full and partial agonist, competitive antagonist (shift right), non-competitive antagonist (lower). The open one found (PMC10947261, Fig 2) is 326 px. After `b-pk-curve`.

## Coverage map

- Volume, clearance, loading dose, ion trapping, binding, liver, first pass, order of elimination, receptor speed -> `h-pk-move`
- Compartments, context-sensitive half-time, effect site -> `h-pk-comp`
- Dose-response, interactions, enzyme inducers and inhibitors, special patients, isomers, tolerance, genes -> `h-pk-effect`
- Target-controlled infusion models -> the intravenous induction agents note
- Algorithm and active lesson -> left out: no single decision to walk

## Verify

- Review of the deepened note, 26 Dec 2026 (second agent).
  - All 3 pictures checked against the block (sha256, size, licence CC BY) and looked at.
  - Corrected: alt text of the midazolam graph (the levels are about three times higher, the effect is not); links of the lignocaine and buprenorphine questions to their teaching blocks. The lignocaine question no longer sits under the table that answers it.
  - Confirmed: the midazolam graph is a simulation in a child, 0.5 mg/kg by mouth (PMC9181587, Fig 3).
- Deepening pass, 26 Dec 2026 (writer). No dose, limit or answer key was changed.
  - Section `h-pk-out` (how the drug leaves) is new; blocks moved into it keep their ids.
  - Propofol half-times in the caption read off PMC12998346, Fig 2 (Marsh model): 14 min after 3 h, about 20 after 24 h. This also supports the table (under 25 after 2 h, under 40 after 8 h).
  - CYP3A4 block by ritonavir raises and lengthens midazolam: PMC9181587, Fig 3 (simulation).
  - The organ failure table repeats facts of the opioid and relaxant notes.
- Review, 25 Dec 2026 (second agent). Confirmed: oral morphine 20 to 40% (US label); codeine barred under 12, and under 18 after tonsil or adenoid surgery (US label); fentanyl half-time 200 minutes after 6 hours and 300 after 12 (PMC13693617); fentanyl peak 3.6 and remifentanil 1.5 minutes (Shafer, Stanford lecture notes); chiral drugs (PMC3249860); levobupivacaine (PMC13499711); midazolam and fentanyl with CYP3A4 drugs, ephedrine tachyphylaxis (US labels); vecuronium with phenytoin (PMC6939570).
- Corrected: remifentanil peak 1.5 minutes, was 1; fentanyl figure at 2 hours removed.
- Removed: the claim that the Indian regulator advises against codeine in children. No Indian order was found; the US label is named instead.
- Sources read on 26 Dec 2026 for facts that were open:
  - Confirmed: Propofol half-time under 40 min after 8 h. OpenAnesthesia, Propofol: less than 40 minutes for infusions up to 8 hours.
  - Confirmed: S-ketamine about twice as potent as the mix. Peltoniemi 2016 (PMID 27028535, abstract); PMC12955369 (2026).
  - Confirmed: Spare receptors 70 to 75% and over 90%. Textbook chapter 13 on relaxants (faculty.washington.edu/ramaiahr); PMC12955984 (2026).
- STILL OPEN: Propofol half-time under 25 min after 2 h: exact figure not seen. Safe to keep: Deranged Physiology, quoting a textbook, puts even the longest at about 20 min, and no dose rests on it.

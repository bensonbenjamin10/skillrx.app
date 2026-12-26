# Media plan: Anaesthesia for brain and spine surgery (Morgan & Mikhail 7e, chapter 27)

- `h-ns-gen`: CT of an extradural haematoma under a head-pin fracture.
- `h-ns-air`: anaesthesia record of an air embolism; half-sitting position with trapped air on CT.
- `h-ns-vasc`: CT of subarachnoid blood in the basal cisterns.
- `h-ns-other`: none. Head injury is an algorithm.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
| --- | --- | --- | --- | --- |
| head-pin-fracture-extradural-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC11259508.1/CCR3-12-e9210-g002.jpg | Extradural haematoma from a head pin fracture (Figure 2) | Scan: Clin Case Rep 2024;12(7):e9210, CC BY 4.0, via PMC | 23b287e45904820b9571638fe847a5df87b6e5456fd2d8cc63e775a35f57f22f |
| air-embolism-anaesthesia-record | https://pmc-oa-opendata.s3.amazonaws.com/PMC5373014.1/diagnostics-07-00005-g003.jpg | Anaesthesia record during intraoperative air embolism (Figure 3) | Chart: Diagnostics (Basel) 2017;7(1):5, CC BY 4.0, via PMC | 26e21912d6da4346d7c5a587db82307c8a3f20726a4a9eab30d0329054fb5a86 |
| semi-sitting-pneumocephalus-mount-fuji | https://pmc-oa-opendata.s3.amazonaws.com/PMC7550361.1/701_2020_4504_Fig1_HTML.jpg | Semi-sitting position and tension pneumocephalus (Figure 1) | Figure: Acta Neurochir (Wien) 2020;162(11):2629-36, CC BY 4.0, via PMC | 50f1b954d2eefeef1ff96f3275c5751863498154085cb3d239f8b80e8c3e7010 |
| sah-star-basal-cisterns-ct | https://pmc-oa-opendata.s3.amazonaws.com/PMC13020767.1/cureus-0018-00000104188-i01.jpg | CT: subarachnoid blood in the basal cisterns (Figure 1) | Scan: Cureus 2026;18(2):e104188, CC BY 4.0, via PMC | d1a6dd89a7dc70901508ccaec7bcdc24324393f030d70fa92725c736a6f89c5b |

## Drawings wanted

- After `ns-scalp`: side view of the head with the six scalp nerves and their injection points. Labels: supraorbital, supratrochlear, zygomaticotemporal, auriculotemporal (with the superficial temporal artery), lesser occipital, greater occipital.
- After `ns-pronedo`: patient prone on a frame. Labels: eyes free, head at heart level, belly hanging, arms at 90 degrees or less, padded elbows and knees.

## Coverage map

- Craniotomy, waking, pressure control -> `h-ns-gen`
- Sitting position, air embolism, posterior fossa, trapped air -> `h-ns-air`
- Subarachnoid haemorrhage, rupture, late ischaemia, thrombectomy -> `h-ns-vasc`
- Awake craniotomy, pituitary, sodium disorders, cord injury, dysreflexia, prone spine, head injury, tranexamic acid -> `h-ns-other`
- Evoked potentials and skull pressure -> the brain blood flow note
- Carotid surgery, deep brain stimulator placement, arteriovenous malformation -> left out: too long for this note
- Active lesson -> left out: the algorithm carries the decision
- Added 26 Dec 2026: introduction, Glasgow Coma Scale with question, scalp block nerves, waking steps, why carbon dioxide falls in air embolism, trapped air, turning prone, second injury -> all sections

## Verify

- Second writing pass, 26 Dec 2026 (depth and pictures; reviewed, see below):
  - Confirmed: six scalp nerves on each side (PMC13432998, 2026; PMC11603626, 2024).
  - Confirmed: pin insertion raises pressure, scalp block blunts it (PMC12941866, 2026).
  - Confirmed: cold saline first, then small boluses of propofol for a fit while mapping (PMC13893361, 2026).
  - Confirmed: late ischaemia 3 to 14 days (PMC11772537, 2024); the note keeps day 4 to 14.
  - Confirmed: trapped air after the semi-sitting position, twist-drill release, Mount Fuji sign (PMC7550361, 2020).
  - Standard teaching, no open source read: Glasgow Coma Scale items; steps of turning prone.
  - No dose, limit or answer key was changed.
- Review, 26 Dec 2026 (second agent, not the writer).
- Confirmed by reading the guideline: AHA and ASA 2023 (short-acting drugs, avoid severe low and high pressure and swings, no number; enteral nimodipine; adenosine may be considered); ESO, EANS and ESMINT 2026 (PMC13151661: very high pressure only, slowly; treat within 24 h); AHA and ASA stroke 2026 (at or under 180/105 during and for 24 h; under 140 harmful after successful opening).
- Confirmed: cord injury, mean 75 to 80 up to 90 to 95, 3 to 7 days (AO Spine and Praxis 2024, in PMC13705986 and PMC12913039); SNACC cognitive aids 2018 for air embolism, rupture (mean about 50, adenosine 0.3 to 0.6 mg/kg), dysreflexia, slow waking, nimodipine 60 mg every 4 h for 21 days.
- Corrected: suxamethonium limit after cord injury from "24 to 72 h" to 24 h (agrees with the muscle relaxant note); cord pressure "75 to 85 or more"; thrombectomy limits; Quick Reference Handbook cited for topics it does not hold.
- Sources for the open facts, 26 Dec 2026:
  - Confirmed: Systolic 140 to 180 before the vessel is open. OpenAnesthesia, Acute ischemic stroke (quotes the SNACC statement).
  - Confirmed: Waking pressure 140 to 160. Anesthesiology 2000 (PMID 10861145): 160/90 or more goes with bleeding after craniotomy. 140 as the lower figure not seen, and it is the cautious side.
  - Confirmed: Nimodipine 30 mg every 2 h if pressure falls. PMC13585643, 2026; PMC13769907, 2026.
  - Removed: Propofol 10 to 30 mg for a fit while mapping. OpenAnesthesia, Awake craniotomy (iced saline, then propofol, no dose); one study used 0.5 to 1 mg/kg (PMC13445182, 2026). Change: number taken out; now a small dose if it goes on, watch the airway.
  - Confirmed: A quarter of people have a hole between the atria. PMC13513322, 2026 (20 to 25%).
  - Confirmed: Protamine 1 mg for 100 units. US label, protamine sulfate.
  - Confirmed: CRASH-3 doses and window. Lancet 2019, PMC6853170 (1 g over 10 min, 1 g over 8 h, within 3 h).
- Review of the second writing pass, 26 Dec 2026 (another agent than the writer):
  - Corrected: the waking steps let the tube out before the patient obeyed. Now reversal to 0.9, awake and obeying first, as in "Your first general anaesthetic".
  - Corrected: turning prone. The surgeon leads when the neck is unstable; 100% oxygen before the circuit comes off; tube depth and both sides checked after the turn (PMC13077800, 2026 for the team log-roll with the neck in line). The number of people is standard teaching, UNCHECKED.
  - Added and confirmed: compressions on the back when the heart stops in the prone position (PMC9438830, 2022, quoting the American and British councils).
  - Corrected: "the patient was not sitting" in the air embolism caption; the source does not state the position (PMC5373014). Its five and three minutes were confirmed.
  - Trapped air: oxygen helps it to be absorbed (PMC13592138, 2026). Lying flat was a firm order; sources differ, so the surgeon is asked.
  - Confirmed: coma scale stimuli, nail, shoulder muscle, above the eye socket (PMC12714156, 2025).
  - Scalp block limits taken from DOSES.md. All four pictures looked at.

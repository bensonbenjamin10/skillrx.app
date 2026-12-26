# Media plan: Nerve blocks: safety first, then the arm (Morgan & Mikhail 7e, chapter 46, note 1)

- `h-bk-safe`: none. The routine is a list.
- `h-bk-hand`: drawing wanted (needle in the beam).
- `h-bk-arm`: `b-bk-img-plexus` (plexus), `b-bk-img-phren` (raised diaphragm), `b-bk-img-isb`, `b-bk-img-scb`, `b-bk-img-axb` (three ultrasound views).
- `h-bk-after`: none.

## Pictures to import

| Library id | File | Title | Credit | sha256 |
|---|---|---|---|---|
| brachial-plexus-roots-to-branches-drawing | https://pmc-oa-opendata.s3.amazonaws.com/PMC13053797.1/gr4.jpg | Brachial plexus from roots to branches | Image: Phys Imaging Radiat Oncol 2026;38:100952, CC BY 4.0, via PMC | 4e09a7909a27a22fb74e771c1193755e2ba2b545c9e07a6853f1cba604d59f45 |
| interscalene-block-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13111579.1/423_2026_3980_Fig6_HTML.jpg | Ultrasound: interscalene block with needle path | Image: Langenbecks Arch Surg 2026;411(1):119, CC BY 4.0, via PMC | 48bc2990d1ceec41c248c333cb925c585d8a5b405938a9aa5e288a137c19be7a |
| supraclavicular-block-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC13111579.1/423_2026_3980_Fig8_HTML.jpg | Ultrasound: supraclavicular block, first rib and lung | Image: Langenbecks Arch Surg 2026;411(1):119, CC BY 4.0, via PMC | 661e7768f89cb7c5a2bc714e368248ede9953a3c9e4cbc89e57022aa27a0b4d8 |
| axillary-brachial-plexus-ultrasound | https://pmc-oa-opendata.s3.amazonaws.com/PMC11951253.1/tzaf003f7.jpg | Ultrasound: nerves around the axillary artery | Image: BJR Open 2025;7(1):tzaf003, CC BY 4.0, via PMC | bacb57e07fa2debed7e4fb5c5c61201fc9f75678e5bd58179fe4f14d4b8c7b4c |
| phrenic-palsy-interscalene-chest-xray | https://pmc-oa-opendata.s3.amazonaws.com/PMC11151183.1/cureus-0016-00000059717-i02.jpg | Chest X-rays: raised diaphragm after interscalene block | Image: Cureus 2024;16(5):e59717, CC BY 4.0, via PMC | 39d3dac6940195d18f2e483a9bfd3d111f12e57d512f0ad6fdfbdeb4af4470f1 |

## Drawings wanted

- Probe and needle: in line with the beam (whole needle seen) against across the beam (one dot), with the tip lost and found. After `b-bk-inplane`.
- Infraclavicular ultrasound view with three cords, labelled. After `b-bk-sono`.

## Coverage map

- Consent, side check, needle guidance, drugs, additives, limits, blood thinners -> `h-bk-safe`
- Plexus anatomy, four approaches, volumes, phrenic nerve, rescue blocks, tourniquet, Bier block -> `h-bk-arm`
- Nerve injury, breathlessness, catheters, going home -> `h-bk-after`
- Toxicity treatment and full Bier steps -> the note on local anaesthetics
- Active lesson -> left out: the algorithm carries the decision
- Added in the deepening: why the phrenic nerve matters, the road of the plexus, the axillary block step by step -> `h-bk-arm`; ultrasound picture and the in-plane skill -> `h-bk-hand` (a new section, split from `h-bk-safe`)

## Verify

- Review, 26 Dec 2026 (second agent, not the writer).
- Agrees with the local anaesthetic, neuraxial complication and orthopaedic notes: lignocaine 3 and 7 mg/kg, bupivacaine 2, ropivacaine 3; Bier cuff 20 to 45 minutes, 300 mmHg at most.
- Confirmed: Prep, Stop, Block steps, 2021 (SALG page); IV dexamethasone 6.2 h, perineural 6.7 h against placebo (Cochrane 2017, PMC6486015); less rebound pain with IV dexamethasone (PMC13446866); dexmedetomidine about 257 minutes, slow pulse, low pressure (PMC5287954); 5 mL against 20 mL interscalene, 45 v 100% (Riazi, quoted in PMC13495384); supraclavicular phrenic loss 9 to 60% and over (PMC11834891); lasting nerve injury 2 to 4 in 10,000 (PMC11470254); infraclavicular graded between low and high bleeding risk by the European guideline (PMC9942461).
- Corrected: durations of lignocaine, ropivacaine and bupivacaine to agree with the reviewed local anaesthetic note; infraclavicular was listed as a deep block; Prep, Stop, Block stood as the reference for phrenic and rescue questions.
- Sources for the open facts, 26 Dec 2026:
  - Confirmed: Deep blocks as for a spinal; surface blocks by judgement. PMC13200797, 2026 (table of ASRA 2025, deep blocks); Acta Clinica Croatica 2022;61(Suppl 2):67 (surface blocks: can it be pressed, and what would a clot do).
  - Confirmed: Tingling in up to 1 in 10. Meta-analysis 2022, PMC10538904 (6 to 7% after arm blocks, 13% interscalene, 3% axillary).
  - Confirmed: 15 psi. PMC11011500, 2024; PMC12958398, 2026.
  - Confirmed: Stimulator 0.3 to 0.5 mA, 0.1 ms, 2 Hz; draw back under 0.2 mA. PMC13794666, 2026 (0.3 to 0.5 mA); PMC12427285, 2025 (0.2 mA or less suggests the tip is in the nerve). NYSORA is stricter: caution at any twitch at 0.5 mA.
  - Confirmed: Block volumes, arm. NYSORA block pages (interscalene 7 to 15, supraclavicular 20 to 25, infraclavicular 20 to 30, axillary 15 to 20 mL); 5 mL interscalene in the Riazi trial.
  - Confirmed: Catheter 4 to 8 mL/h of ropivacaine 0.2%. NYSORA (5 mL/h); PMC13777169, 2026 (5 to 10 mL/h).
- STILL OPEN: Exact ASRA 2025 wording on surface blocks (full text is behind a login; safe to keep: agrees with the review above).

## Deepened and illustrated, 26 Dec 2026 (writer; reviewed below)

- Loss of about a quarter of the breath after a phrenic block: vital capacity falls 20 to 30% (PMC13495384, PMC7136300; 28 to 62% of patients fell more than 25% in PMC13232923).
- Positions of the four nerves at the axilla: PMC11951253 (Figure 7), PMC3119420.
- UNCHECKED (technique, standard teaching): skin entry 1 to 2 cm from the probe; radial side first in the axillary block.
- No dose, volume or answer was changed. The question on the 50 kg woman no longer claims to teach the block on additives, because it now follows it.

### Review of the deepened text, 26 Dec 2026 (another agent)

- Confirmed: axillary block, needle in line from the anterior (upper) side towards the back of the artery, drug behind the artery first so that the deep nerve is not pushed away and hidden (NYSORA, ultrasound-guided axillary brachial plexus block). The reason in the note was corrected.
- Corrected: interscalene caption. The source passes the needle between C5 and C6 (PMC13111579, Fig 6); the note tells a beginner to stop beside the roots.
- Added: clean and numb the skin, small parts, in the axillary steps.
- All five pictures seen: hash, size and CC BY licence match. The X-ray strip is small (750 x 199) but its arrows can be read.
- UNCHECKED (standard teaching): skin entry 1 to 2 cm from the probe.
